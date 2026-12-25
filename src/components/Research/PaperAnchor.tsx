"use client";

import React, { useCallback } from "react";

import styles from "./ResearchPaper.module.css";
import { revealContaining } from "./reveal";

interface PaperAnchorProps {
	/** id of the element this link jumps to. */
	readonly targetId: string;
	readonly id?: string;
	readonly className?: string;
	readonly ariaLabel?: string;
	readonly children: React.ReactNode;
}

/**
 * An in-page link (citation to reference, or reference back to citation).
 * A target inside a collapsed group is opened first, without animation, so it is in place for the jump.
 * The browser handles the scroll and keeps the #fragment in the URL; this adds a brief highlight on the
 * target, moves focus there for keyboard and screen-reader users, and skips smooth scrolling when the
 * visitor prefers reduced motion.
 */
export default function PaperAnchor({
	targetId,
	id,
	className,
	ariaLabel,
	children,
}: PaperAnchorProps): React.JSX.Element {
	const onClick = useCallback((): void => {
		const target = document.getElementById(targetId);
		if (!target) return;
		revealContaining(target);

		const root = document.documentElement;
		const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		if (reduceMotion) {
			root.style.scrollBehavior = "auto";
			window.setTimeout(() => root.style.removeProperty("scroll-behavior"), 0);
		}

		target.classList.remove(styles.flash);
		// Force a reflow so the highlight restarts when the same citation is used twice.
		void target.offsetWidth;
		target.classList.add(styles.flash);
		window.setTimeout(() => target.classList.remove(styles.flash), 1900);
		window.setTimeout(() => target.focus({ preventScroll: true }), 0);
	}, [targetId]);

	return (
		<a id={id} href={`#${targetId}`} className={className} aria-label={ariaLabel} onClick={onClick}>
			{children}
		</a>
	);
}
