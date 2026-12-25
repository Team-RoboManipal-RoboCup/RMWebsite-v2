"use client";

import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";

import type { ResearchFigure } from "@/lib/research";

import styles from "./ResearchPaper.module.css";

const MAX_SCALE = 4;
const ZOOM_STEP = 1.6;
const CLOSE_MS = 180;
const SWIPE_PX = 50;
const DOUBLE_TAP_MS = 300;

interface View {
	readonly scale: number;
	readonly x: number;
	readonly y: number;
}

interface Point {
	readonly x: number;
	readonly y: number;
}

interface GestureStart {
	readonly view: View;
	/** First pointer, in client coordinates. */
	readonly origin: Point;
	/** Two-finger gestures: distance between the fingers and their midpoint relative to the stage centre. */
	readonly distance?: number;
	readonly middle?: Point;
}

const FIT: View = { scale: 1, x: 0, y: 0 };

function clamp(value: number, min: number, max: number): number {
	return Math.min(max, Math.max(min, value));
}

function captionOf(figure: ResearchFigure): string {
	return `${figure.label}. ${figure.caption}.`;
}

/**
 * The figures of one entry, set like figures in a paper: each whole image, never cropped, with its numbered
 * caption ("Fig. 4(a). ..."). Images are only requested the first time the entry is opened.
 *
 * Selecting an image opens it enlarged in a modal dialog that fades in and out (instantly with reduced
 * motion). The viewer zooms with the wheel, a double click or tap, a pinch or its buttons, pans by dragging
 * when zoomed, moves between the entry's images with Previous and Next, the arrow keys or a swipe, and closes
 * with its Close button, a click outside the image or Escape. Focus returns to the image that opened it.
 */
export default function FigureGroup({
	figures,
	title,
}: {
	readonly figures: readonly ResearchFigure[];
	/** What the figures show, for the viewer's accessible name, e.g. "RMMD V2". */
	readonly title: string;
}): React.JSX.Element {
	const rootRef = useRef<HTMLDivElement>(null);
	const dialogRef = useRef<HTMLDialogElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const [requested, setRequested] = useState(false);
	const [index, setIndex] = useState<number | null>(null);
	const [visible, setVisible] = useState(false);
	const [view, setViewState] = useState<View>(FIT);
	const [gesturing, setGesturing] = useState(false);
	const viewRef = useRef<View>(FIT);
	const pointers = useRef(new Map<number, Point>());
	const gesture = useRef<GestureStart | null>(null);
	const moved = useRef(false);
	const lastTap = useRef(0);
	const closeTimer = useRef<number | undefined>(undefined);
	const count = figures.length;
	const current = index === null ? null : figures[index];

	useEffect(() => {
		const holder = rootRef.current?.closest<HTMLElement>("[data-expandable]");
		if (!holder || holder.dataset.open === "true") {
			setRequested(true);
			return undefined;
		}
		const observer = new MutationObserver(() => {
			if (holder.dataset.open !== "true") return;
			setRequested(true);
			observer.disconnect();
		});
		observer.observe(holder, { attributes: true, attributeFilter: ["data-open"] });
		return (): void => observer.disconnect();
	}, []);

	/** Keeps a zoomed image from being dragged out of view; at full fit it is always centred. */
	const fitted = useCallback((next: View): View => {
		const stage = stageRef.current;
		const image = stage?.querySelector("img");
		if (!stage || !image || next.scale <= 1) return FIT;
		const maxX = Math.max(0, (image.offsetWidth * next.scale - stage.clientWidth) / 2);
		const maxY = Math.max(0, (image.offsetHeight * next.scale - stage.clientHeight) / 2);
		return { scale: next.scale, x: clamp(next.x, -maxX, maxX), y: clamp(next.y, -maxY, maxY) };
	}, []);

	const setView = useCallback(
		(next: View): void => {
			const value = fitted(next);
			viewRef.current = value;
			setViewState(value);
		},
		[fitted]
	);

	/** Zooms about a point given relative to the stage centre, so that point stays under the pointer. */
	const zoomAbout = useCallback((from: View, scale: number, point: Point): View => {
		const next = clamp(scale, 1, MAX_SCALE);
		const ratio = next / from.scale;
		return { scale: next, x: point.x - (point.x - from.x) * ratio, y: point.y - (point.y - from.y) * ratio };
	}, []);

	const fromStageCentre = useCallback((clientX: number, clientY: number): Point => {
		const rect = stageRef.current?.getBoundingClientRect();
		if (!rect) return { x: 0, y: 0 };
		return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 };
	}, []);

	/** Whether a point is over the (possibly zoomed) image. Pointer capture retargets events, so test by position. */
	const isOnImage = useCallback((clientX: number, clientY: number): boolean => {
		const rect = stageRef.current?.querySelector("img")?.getBoundingClientRect();
		return !!rect && clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
	}, []);

	const open = useCallback(
		(position: number): void => {
			const dialog = dialogRef.current;
			if (!dialog) return;
			window.clearTimeout(closeTimer.current);
			setIndex(position);
			setView(FIT);
			if (!dialog.open) {
				dialog.showModal();
				document.documentElement.classList.add(styles.viewerOpen);
			}
			window.requestAnimationFrame(() => setVisible(true));
		},
		[setView]
	);

	const requestClose = useCallback((): void => {
		const dialog = dialogRef.current;
		if (!dialog?.open) return;
		setVisible(false);
		const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		window.clearTimeout(closeTimer.current);
		closeTimer.current = window.setTimeout(() => dialog.close(), reduce ? 0 : CLOSE_MS);
	}, []);

	// Fires for every way of closing, so the page can scroll again.
	const onClose = useCallback((): void => {
		document.documentElement.classList.remove(styles.viewerOpen);
		pointers.current.clear();
		gesture.current = null;
		setGesturing(false);
		setVisible(false);
		setIndex(null);
		viewRef.current = FIT;
		setViewState(FIT);
	}, []);

	const onCancel = useCallback(
		(event: React.SyntheticEvent<HTMLDialogElement>): void => {
			// Escape: fade out like the other ways of closing.
			event.preventDefault();
			requestClose();
		},
		[requestClose]
	);

	const go = useCallback(
		(delta: number): void => {
			if (count < 2) return;
			setIndex((position) => (position === null ? position : (position + delta + count) % count));
			setView(FIT);
		},
		[count, setView]
	);

	const zoomBy = useCallback(
		(factor: number): void => setView(zoomAbout(viewRef.current, viewRef.current.scale * factor, { x: 0, y: 0 })),
		[setView, zoomAbout]
	);

	useEffect(
		() => (): void => {
			window.clearTimeout(closeTimer.current);
			document.documentElement.classList.remove(styles.viewerOpen);
		},
		[]
	);

	// Wheel and trackpad zoom; registered natively because React's wheel listener cannot prevent scrolling.
	useEffect(() => {
		const stage = stageRef.current;
		if (!stage) return undefined;
		const onWheel = (event: WheelEvent): void => {
			event.preventDefault();
			const factor = Math.exp(-event.deltaY * (event.ctrlKey ? 0.01 : 0.0015));
			const point = fromStageCentre(event.clientX, event.clientY);
			setView(zoomAbout(viewRef.current, viewRef.current.scale * factor, point));
		};
		stage.addEventListener("wheel", onWheel, { passive: false });
		return (): void => stage.removeEventListener("wheel", onWheel);
	}, [fromStageCentre, setView, zoomAbout]);

	const onKeyDown = (event: React.KeyboardEvent<HTMLDialogElement>): void => {
		const actions: Partial<Record<string, () => void>> = {
			ArrowRight: () => go(1),
			ArrowLeft: () => go(-1),
			"+": () => zoomBy(ZOOM_STEP),
			"=": () => zoomBy(ZOOM_STEP),
			"-": () => zoomBy(1 / ZOOM_STEP),
			"0": () => setView(FIT),
		};
		const action = actions[event.key];
		if (!action || event.altKey || event.metaKey || event.ctrlKey) return;
		if (event.key.startsWith("Arrow") && count < 2) return;
		event.preventDefault();
		action();
	};

	const startGesture = (): void => {
		const points = [...pointers.current.values()];
		if (points.length === 0) {
			gesture.current = null;
			return;
		}
		const [a, b] = points as [Point, Point | undefined];
		gesture.current = b
			? {
					view: viewRef.current,
					origin: a,
					distance: Math.hypot(b.x - a.x, b.y - a.y) || 1,
					middle: fromStageCentre((a.x + b.x) / 2, (a.y + b.y) / 2),
			  }
			: { view: viewRef.current, origin: a };
	};

	const onPointerDown = (event: React.PointerEvent<HTMLDivElement>): void => {
		if (event.pointerType === "mouse" && event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
		if (pointers.current.size === 1) moved.current = false;
		setGesturing(true);
		startGesture();
	};

	const onPointerMove = (event: React.PointerEvent<HTMLDivElement>): void => {
		if (!pointers.current.has(event.pointerId)) return;
		pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
		const start = gesture.current;
		if (!start) return;
		const points = [...pointers.current.values()];
		if (points.length >= 2 && start.distance && start.middle) {
			const [a, b] = points;
			const middle = fromStageCentre((a.x + b.x) / 2, (a.y + b.y) / 2);
			const zoomed = zoomAbout(
				start.view,
				start.view.scale * (Math.hypot(b.x - a.x, b.y - a.y) / start.distance),
				start.middle
			);
			moved.current = true;
			setView({ ...zoomed, x: zoomed.x + middle.x - start.middle.x, y: zoomed.y + middle.y - start.middle.y });
			return;
		}
		const dx = event.clientX - start.origin.x;
		const dy = event.clientY - start.origin.y;
		if (Math.hypot(dx, dy) > 6) moved.current = true;
		if (start.view.scale > 1) setView({ scale: start.view.scale, x: start.view.x + dx, y: start.view.y + dy });
	};

	const onPointerUp = (event: React.PointerEvent<HTMLDivElement>): void => {
		const start = gesture.current;
		const single = pointers.current.size === 1;
		pointers.current.delete(event.pointerId);
		if (single && start && start.view.scale === 1 && !start.distance) {
			const dx = event.clientX - start.origin.x;
			const dy = event.clientY - start.origin.y;
			if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
		}
		if (single && !moved.current && event.type === "pointerup") {
			// Double tap or double click: zoom in on that point, or back to fit.
			const now = event.timeStamp;
			if (now - lastTap.current < DOUBLE_TAP_MS && isOnImage(event.clientX, event.clientY)) {
				lastTap.current = 0;
				const point = fromStageCentre(event.clientX, event.clientY);
				setView(viewRef.current.scale > 1 ? FIT : zoomAbout(viewRef.current, 2.5, point));
				moved.current = true;
			} else {
				lastTap.current = now;
			}
		}
		if (pointers.current.size === 0) setGesturing(false);
		startGesture();
	};

	const onStageClick = (event: React.MouseEvent<HTMLDivElement>): void => {
		// A click on the dark area around the image closes; drags, pinches and double taps do not.
		if (moved.current || isOnImage(event.clientX, event.clientY)) return;
		requestClose();
	};

	const onDialogClick = (event: React.MouseEvent<HTMLDialogElement>): void => {
		if (event.target === event.currentTarget) requestClose();
	};

	const zoomed = view.scale > 1;

	return (
		<div ref={rootRef} className={count > 1 ? styles.figureSet : undefined}>
			{figures.map((figure, position) => (
				<figure key={figure.key} className={styles.figure}>
					{requested && (
						<button
							type="button"
							className={styles.figureButton}
							onClick={(): void => open(position)}
							aria-haspopup="dialog"
							aria-label={`Enlarge ${figure.label}: ${figure.caption}`}>
							<Image
								className={styles.figureImage}
								src={figure.src}
								width={figure.width}
								height={figure.height}
								alt={figure.alt}
								loading="lazy"
								sizes="(max-width: 759px) 100vw, 520px"
							/>
						</button>
					)}
					<figcaption className={styles.caption}>{captionOf(figure)}</figcaption>
				</figure>
			))}

			<dialog
				ref={dialogRef}
				className={styles.viewer}
				data-visible={visible ? "true" : "false"}
				aria-label={current ? `${current.label}, ${title}, enlarged` : `${title}, enlarged`}
				onClose={onClose}
				onCancel={onCancel}
				onClick={onDialogClick}
				onKeyDown={onKeyDown}>
				<div className={styles.viewerTop}>
					<button type="button" className={styles.viewerButton} onClick={requestClose}>
						Close
					</button>
				</div>
				<div
					ref={stageRef}
					className={styles.viewerStage}
					data-zoomed={zoomed ? "true" : "false"}
					data-gesture={gesturing ? "true" : "false"}
					onPointerDown={onPointerDown}
					onPointerMove={onPointerMove}
					onPointerUp={onPointerUp}
					onPointerCancel={onPointerUp}
					onClick={onStageClick}>
					{current && (
						<Image
							key={current.key}
							className={styles.viewerImage}
							src={current.viewerSrc}
							width={current.width}
							height={current.height}
							alt={current.alt}
							sizes="100vw"
							draggable={false}
							style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
						/>
					)}
				</div>
				{current && (
					<div className={styles.viewerFoot}>
						<p className={styles.viewerCaption}>{captionOf(current)}</p>
						<div className={styles.viewerBar}>
							{count > 1 && (
								<>
									<button type="button" className={styles.viewerButton} onClick={(): void => go(-1)}>
										Previous
									</button>
									<span className={styles.viewerCount} aria-live="polite">
										{(index ?? 0) + 1} of {count}
									</span>
									<button type="button" className={styles.viewerButton} onClick={(): void => go(1)}>
										Next
									</button>
								</>
							)}
							<button
								type="button"
								className={styles.viewerButton}
								onClick={(): void => zoomBy(1 / ZOOM_STEP)}
								disabled={!zoomed}>
								Zoom out
							</button>
							<button
								type="button"
								className={styles.viewerButton}
								onClick={(): void => zoomBy(ZOOM_STEP)}
								disabled={view.scale >= MAX_SCALE}>
								Zoom in
							</button>
							{zoomed && (
								<button
									type="button"
									className={styles.viewerButton}
									onClick={(): void => setView(FIT)}>
									Fit
								</button>
							)}
						</div>
					</div>
				)}
			</dialog>
		</div>
	);
}
