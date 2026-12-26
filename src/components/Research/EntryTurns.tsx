"use client";

import React from "react";

import { type ResearchLocation, type ResearchView, twoDigits } from "@/lib/researchNavigation";

import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { useJournal } from "./journalContext";
import styles from "./Research.module.css";
import { ViewLink } from "./ResearchLink";
import RollingNumber from "./RollingNumber";

/** The counter "03 / 14": opens the index of everything in the current filter. */
export function EntryCounter({
	location,
	direction,
	className,
}: {
	readonly location: ResearchLocation;
	readonly direction: 1 | -1;
	readonly className?: string;
}): React.JSX.Element {
	const { openDialog } = useJournal();
	const total = location.filter.items.length;
	return (
		<button
			type="button"
			className={className ?? styles.counter}
			aria-haspopup="dialog"
			onClick={(): void => openDialog({ kind: "directory" })}>
			<span className={styles.srOnly}>Open the {location.section.shortLabel.toLowerCase()} index, entry </span>
			<RollingNumber value={twoDigits(location.index + 1)} direction={direction} />
			<span>
				/<span className={styles.srOnly}> of </span>
			</span>
			<span>{twoDigits(total)}</span>
		</button>
	);
}

/** Previous, the counter, and Next with the upcoming title. On touch screens a "Next" button previews it. */
export default function EntryTurns({
	view,
	location,
	direction,
	inline = false,
}: {
	readonly view: ResearchView;
	readonly location: ResearchLocation;
	readonly direction: 1 | -1;
	/** Short titles take the place of the word "Next"; longer ones float above it. */
	readonly inline?: boolean;
}): React.JSX.Element {
	const { step, openDialog } = useJournal();
	const { items } = location.filter;
	const { index } = location;
	const alone = items.length < 2;
	const previous = items[(index - 1 + items.length) % items.length];
	const next = items[(index + 1) % items.length];
	return (
		<nav className={styles.turn} aria-label="Previous and next entry">
			<div className={styles.turnLeft}>
				{!alone && (
					<ViewLink
						to={{ ...view, item: previous.id }}
						onOpen={(): void => step(-1)}
						className={styles.iconButton}
						aria-label={`Previous: ${previous.title}`}>
						<ArrowLeftIcon />
					</ViewLink>
				)}
				<EntryCounter location={location} direction={direction} />
			</div>
			{!alone && (
				<div className={styles.nextBox} data-inline={inline ? "true" : "false"}>
					<button
						type="button"
						className={styles.peek}
						aria-haspopup="dialog"
						aria-label="Preview the next entry"
						onClick={(): void => openDialog({ kind: "next", item: next })}>
						Next
					</button>
					<ViewLink
						to={{ ...view, item: next.id }}
						onOpen={(): void => step(1)}
						className={styles.next}
						aria-label={`Next: ${next.title}`}>
						<small>Next</small>
						<b className={styles.nextTitle}>{next.title}</b>
						<ArrowRightIcon />
					</ViewLink>
				</div>
			)}
		</nav>
	);
}
