"use client";

import React, { useEffect, useRef, useState } from "react";

import styles from "./ResearchPaper.module.css";
import { REVEAL_EVENT } from "./reveal";

interface ExpandableEntryProps {
	/** Stable fragment-safe id from the record's document id; never an index, number or title. */
	readonly entryId: string;
	/** What the toggle opens, for its accessible name, e.g. "description for Slip Estimation, reference 29". */
	readonly controlLabel: string;
	/** The heading's contents: the title and its citation link (rendered on the server). */
	readonly heading: React.ReactNode;
	/** Muted text beside the title, such as "Filed 2026" or a citation range. */
	readonly meta?: string;
	/** The hidden content (rendered on the server): description, figure or reference list. */
	readonly children: React.ReactNode;
}

/**
 * One collapsible row on /research (a paper, a patent or a group of references): the title row is always
 * visible and the content opens inline beneath it. Each row keeps its own state, so any number can be open
 * at once; the state lives in this component instance (keyed by the record id), so theme changes and
 * resizing keep it and a fresh page load starts collapsed. Links in the heading and the toggle are separate
 * controls. A citation pointing inside a closed row opens it first (see reveal.ts), as does a page address
 * whose #fragment points inside it.
 */
export default function ExpandableEntry({
	entryId,
	controlLabel,
	heading,
	meta,
	children,
}: ExpandableEntryProps): React.JSX.Element {
	const [open, setOpen] = useState(false);
	// Opening for a jump skips the animation, so the target is already in its final place when scrolled to.
	const [instant, setInstant] = useState(false);
	const rootRef = useRef<HTMLElement>(null);
	const headingId = `entry-${entryId}`;
	const contentId = `content-${entryId}`;

	useEffect(() => {
		const root = rootRef.current;
		if (!root) return undefined;

		const reveal = (): void => {
			// Open at once: the attributes drive the CSS, so layout is final before the browser scrolls.
			// React state follows on its next render with the same values.
			root.dataset.instant = "true";
			root.dataset.open = "true";
			setInstant(true);
			setOpen(true);
		};
		const revealForAddress = (): void => {
			const id = decodeURIComponent(window.location.hash.slice(1));
			const target = id ? document.getElementById(id) : null;
			const region = root.querySelector("[data-reveal]");
			if (!target || !region?.contains(target)) return;
			reveal();
			target.scrollIntoView();
		};

		root.addEventListener(REVEAL_EVENT, reveal);
		window.addEventListener("hashchange", revealForAddress);
		revealForAddress();
		return (): void => {
			root.removeEventListener(REVEAL_EVENT, reveal);
			window.removeEventListener("hashchange", revealForAddress);
		};
	}, []);

	const toggle = (): void => {
		setInstant(false);
		setOpen((value) => !value);
	};

	return (
		<article
			ref={rootRef}
			className={styles.entry}
			aria-labelledby={headingId}
			data-expandable=""
			data-open={open ? "true" : "false"}
			data-instant={instant ? "true" : "false"}>
			<div className={styles.entryHead}>
				<h3 id={headingId} className={styles.entryTitle}>
					{heading}
				</h3>
				{meta && <span className={styles.year}>{meta}</span>}
				<button
					type="button"
					className={styles.toggle}
					aria-expanded={open}
					aria-controls={contentId}
					aria-label={`${open ? "Collapse" : "Expand"} ${controlLabel}`}
					onClick={toggle}>
					<svg className={styles.toggleIcon} viewBox="0 0 20 20" aria-hidden="true" focusable="false">
						<path d="M3 10h14" />
						<path className={styles.toggleVertical} d="M10 3v14" />
					</svg>
				</button>
			</div>
			{/* Collapsed: zero height and visibility: hidden, so it is out of the tab order and the accessibility tree. */}
			<div id={contentId} className={styles.reveal} data-reveal="">
				<div className={styles.revealInner}>{children}</div>
			</div>
		</article>
	);
}
