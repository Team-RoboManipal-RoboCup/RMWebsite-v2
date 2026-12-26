"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";

import type { ResearchSection, ResearchSectionId, ResearchView } from "@/lib/researchNavigation";

import styles from "./Research.module.css";
import { ViewLink } from "./ResearchLink";
import ThemeToggle from "./ThemeToggle";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

/**
 * Page title and the three totals, which switch between the sections. One blue line travels to the selected
 * total; it is measured from the page, so it stays right after resizing, rotation or late fonts.
 */
export default function JournalHeader({
	sections,
	current,
	viewFor,
	onSelect,
	headRef,
}: {
	readonly sections: readonly ResearchSection[];
	readonly current: ResearchSectionId;
	readonly viewFor: (id: ResearchSectionId) => ResearchView;
	readonly onSelect: (id: ResearchSectionId) => void;
	readonly headRef: React.RefObject<HTMLElement>;
}): React.JSX.Element {
	const nav = useRef<HTMLElement>(null);
	const ink = useRef<HTMLElement>(null);
	const [measured, setMeasured] = useState(false);

	const place = useCallback((): void => {
		const tab = nav.current?.querySelector<HTMLElement>('[aria-current="true"]');
		if (!tab || !ink.current) return;
		ink.current.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth})`;
	}, []);

	useIsomorphicLayoutEffect(place, [current, place]);

	useEffect(() => {
		const element = nav.current;
		if (!element) return undefined;
		const observer = new ResizeObserver(place);
		observer.observe(element);
		element.querySelectorAll("a").forEach((tab) => observer.observe(tab));
		// Only now may the line move visibly: its first position should not slide in from the left edge.
		let frame = window.requestAnimationFrame(() => {
			frame = window.requestAnimationFrame(() => setMeasured(true));
		});
		return (): void => {
			observer.disconnect();
			window.cancelAnimationFrame(frame);
		};
	}, [place]);

	return (
		<header ref={headRef} className={styles.head}>
			<div>
				<h1 className={styles.title}>Research</h1>
				<p className={styles.by}>Team RoboManipal</p>
			</div>
			<nav
				ref={nav}
				className={styles.stats}
				aria-label="Research sections"
				data-measured={measured ? "true" : "false"}>
				{sections.map(({ id, count, shortLabel }) => (
					<ViewLink
						key={id}
						to={viewFor(id)}
						onOpen={(): void => onSelect(id)}
						className={styles.stat}
						aria-current={id === current ? "true" : undefined}>
						<strong>{count}</strong> <span>{shortLabel}</span>
					</ViewLink>
				))}
				<i ref={ink} className={styles.ink} aria-hidden="true" />
			</nav>
			<ThemeToggle />
		</header>
	);
}
