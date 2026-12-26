"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

import type { ResearchEntry } from "@/lib/research";

import styles from "./Research.module.css";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

const LEAVE_MS = 180;
const PREVIEW_ID = "research-citation-preview";

interface Preview {
	readonly entry: ResearchEntry;
	readonly anchor: HTMLElement;
	readonly pinned: boolean;
}

interface PreviewActions {
	readonly anchor: HTMLElement | null;
	readonly show: (entry: ResearchEntry, anchor: HTMLElement) => void;
	readonly toggle: (entry: ResearchEntry, anchor: HTMLElement) => void;
	readonly leave: () => void;
	readonly close: () => void;
}

const PreviewContext = createContext<PreviewActions | null>(null);

/** The preview must not cover the fixed bars at the top of the screen. */
function topLimit(): number {
	const rule = document.querySelector("[data-journal-rule]")?.getBoundingClientRect();
	return rule && rule.bottom < 140 ? rule.bottom + 4 : 72;
}

/**
 * Citation previews: hovering or focusing [3] shows a small footnote about that reference. It stays while the
 * pointer moves onto it; a click or tap pins it until it is dismissed with a second click, a click elsewhere or
 * Escape. One preview is shared by every citation on the page.
 */
export function CitationPreviewProvider({
	view,
	children,
}: {
	/** Changes with every navigation and dialog, which closes the preview. */
	readonly view: string;
	readonly children: React.ReactNode;
}): React.JSX.Element {
	const [preview, setPreview] = useState<Preview | null>(null);
	const box = useRef<HTMLDivElement>(null);
	const timer = useRef<number | undefined>(undefined);

	const close = useCallback((): void => {
		window.clearTimeout(timer.current);
		setPreview(null);
	}, []);

	const show = useCallback((entry: ResearchEntry, anchor: HTMLElement): void => {
		window.clearTimeout(timer.current);
		setPreview((current) => (current?.anchor === anchor ? current : { entry, anchor, pinned: false }));
	}, []);

	const toggle = useCallback((entry: ResearchEntry, anchor: HTMLElement): void => {
		window.clearTimeout(timer.current);
		setPreview((current) =>
			current?.anchor === anchor && current.pinned ? null : { entry, anchor, pinned: true }
		);
	}, []);

	const leave = useCallback((): void => {
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setPreview((current) => (current?.pinned ? current : null)), LEAVE_MS);
	}, []);

	useEffect(() => close, [close, view]);

	const place = useCallback((): void => {
		const tip = box.current;
		if (!tip || !preview) return;
		const anchor = preview.anchor.getBoundingClientRect();
		if (anchor.bottom < 0 || anchor.top > window.innerHeight || !preview.anchor.isConnected) {
			close();
			return;
		}
		const { offsetWidth: width, offsetHeight: height } = tip;
		const limit = topLimit();
		const above = anchor.top - height - 6;
		const below = Math.min(anchor.bottom + 6, window.innerHeight - height - 8);
		tip.style.top = `${above >= limit ? above : Math.max(limit, below)}px`;
		tip.style.left = `${Math.max(12, Math.min(anchor.right - width + 8, window.innerWidth - width - 12))}px`;
	}, [close, preview]);

	useIsomorphicLayoutEffect(place, [place]);

	useEffect(() => {
		if (!preview) return undefined;
		const onPointerDown = (event: PointerEvent): void => {
			const target = event.target as Node;
			if (!box.current?.contains(target) && !preview.anchor.contains(target)) close();
		};
		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key === "Escape") close();
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		window.addEventListener("scroll", place, { passive: true });
		window.addEventListener("resize", place);
		return (): void => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
			window.removeEventListener("scroll", place);
			window.removeEventListener("resize", place);
		};
	}, [close, place, preview]);

	const actions = useMemo(
		() => ({ anchor: preview?.anchor ?? null, show, toggle, leave, close }),
		[preview, show, toggle, leave, close]
	);
	const entry = preview?.entry;
	return (
		<PreviewContext.Provider value={actions}>
			{children}
			{entry && (
				<div
					key={entry.id}
					ref={box}
					id={PREVIEW_ID}
					role="tooltip"
					className={styles.preview}
					onPointerEnter={(): void => window.clearTimeout(timer.current)}
					onPointerLeave={leave}>
					<span className={styles.previewStatus}>
						[{entry.number}] · {entry.status}
					</span>
					<strong className={styles.previewTitle}>{entry.title}</strong>
					<div>{entry.reference.contributors}</div>
					<div className={styles.previewDetails}>
						{entry.reference.details.filter((detail) => !detail.startsWith("Status:")).join(" · ")}
					</div>
				</div>
			)}
		</PreviewContext.Provider>
	);
}

/** A bracketed citation number, e.g. [3]. */
export function Citation({ entry }: { readonly entry: ResearchEntry }): React.JSX.Element {
	const preview = useContext(PreviewContext);
	const ref = useRef<HTMLButtonElement>(null);
	const open = !!preview?.anchor && preview.anchor === ref.current;
	return (
		<button
			ref={ref}
			type="button"
			className={styles.cite}
			aria-label={`Reference ${entry.number}: ${entry.title}`}
			aria-expanded={open}
			aria-describedby={open ? PREVIEW_ID : undefined}
			onPointerEnter={(event): void => {
				if (event.pointerType === "mouse") preview?.show(entry, event.currentTarget);
			}}
			onPointerLeave={(event): void => {
				if (event.pointerType === "mouse") preview?.leave();
			}}
			onFocus={(event): void => {
				if (event.currentTarget.matches(":focus-visible")) preview?.show(entry, event.currentTarget);
			}}
			onBlur={(): void => preview?.leave()}
			onClick={(event): void => preview?.toggle(entry, event.currentTarget)}>
			[{entry.number}]
		</button>
	);
}
