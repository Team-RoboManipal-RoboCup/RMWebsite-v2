"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";

import type { AnnotatedText } from "@/lib/researchAnnotations";

import styles from "./Research.module.css";

const LEAVE_MS = 175;

interface OpenNote {
	readonly number: number;
	readonly pinned: boolean;
}

/**
 * The run-in abstract ("Abstract. ...") with its margin notes. A marked term shows its explanation while it is
 * hovered or focused; a click or tap keeps it open until it is clicked again, something else is clicked or
 * Escape is pressed. The note stands in the page margin on very wide screens and under the paragraph elsewhere.
 */
export default function AnnotatedParagraph({
	text,
	missing,
	className,
	initialNote,
	onPin,
}: {
	readonly text: AnnotatedText;
	/** The description has not been written yet; the placeholder is set in the muted colour. */
	readonly missing: boolean;
	readonly className?: string;
	/** A note to reopen when the reader returns to this entry. */
	readonly initialNote?: number;
	/** Told which note is pinned, so it can be remembered. */
	readonly onPin: (note: number | undefined) => void;
}): React.JSX.Element {
	const id = useId();
	const root = useRef<HTMLDivElement>(null);
	const timer = useRef<number | undefined>(undefined);
	const [open, setOpen] = useState<OpenNote | null>(
		initialNote && text.notes.some(({ number }) => number === initialNote)
			? { number: initialNote, pinned: true }
			: null
	);

	const change = useCallback(
		(next: OpenNote | null): void => {
			window.clearTimeout(timer.current);
			setOpen(next);
			onPin(next?.pinned ? next.number : undefined);
		},
		[onPin]
	);

	const reveal = (number: number): void => {
		window.clearTimeout(timer.current);
		if (!open?.pinned && open?.number !== number) change({ number, pinned: false });
	};
	const toggle = (number: number): void =>
		change(open?.number === number && open.pinned ? null : { number, pinned: true });
	const leave = (): void => {
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => setOpen((current) => (current?.pinned ? current : null)), LEAVE_MS);
	};

	useEffect(() => (): void => window.clearTimeout(timer.current), []);

	const isOpen = open !== null;
	useEffect(() => {
		if (!isOpen) return undefined;
		const onPointerDown = (event: PointerEvent): void => {
			const target = event.target as Element;
			if (root.current?.contains(target) || target.closest("button, a, dialog")) return;
			change(null);
		};
		const onKeyDown = (event: KeyboardEvent): void => {
			if (event.key === "Escape" && !document.querySelector("dialog[open]")) change(null);
		};
		document.addEventListener("pointerdown", onPointerDown);
		document.addEventListener("keydown", onKeyDown);
		return (): void => {
			document.removeEventListener("pointerdown", onPointerDown);
			document.removeEventListener("keydown", onKeyDown);
		};
	}, [change, isOpen]);

	return (
		<div ref={root} className={`${styles.annotation} ${className ?? ""}`}>
			<p className={styles.abstract}>
				<b>Abstract.</b>{" "}
				{text.parts.map((part, index) => {
					const { note } = part;
					if (note === undefined) {
						return (
							<span key={index} className={missing ? styles.missing : undefined}>
								{part.text}
							</span>
						);
					}
					return (
						<button
							key={index}
							type="button"
							className={styles.term}
							aria-expanded={open?.number === note}
							aria-controls={`${id}-note-${note}`}
							onPointerEnter={(event): void => {
								if (event.pointerType === "mouse") reveal(note);
							}}
							onPointerLeave={(event): void => {
								if (event.pointerType === "mouse") leave();
							}}
							onFocus={(event): void => {
								if (event.currentTarget.matches(":focus-visible")) reveal(note);
							}}
							onBlur={leave}
							onClick={(): void => toggle(note)}>
							{part.text}
							<sup>{note}</sup>
						</button>
					);
				})}
			</p>
			{text.notes.map((note) => (
				<aside
					key={note.number}
					id={`${id}-note-${note.number}`}
					className={styles.margin}
					aria-label={`Note ${note.number}: ${note.term}`}
					hidden={open?.number !== note.number}
					onPointerEnter={(): void => window.clearTimeout(timer.current)}
					onPointerLeave={(event): void => {
						if (event.pointerType === "mouse") leave();
					}}>
					<sup aria-hidden="true">{note.number}</sup> {note.explanation}
				</aside>
			))}
		</div>
	);
}
