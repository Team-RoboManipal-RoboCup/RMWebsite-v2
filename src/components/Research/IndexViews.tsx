import React from "react";

import { indexPage, type ResearchLocation, type ResearchView, twoDigits } from "@/lib/researchNavigation";

import { Citation } from "./CitationPreview";
import EntryDetails, { CiteAction } from "./EntryDetails";
import EntryTurns from "./EntryTurns";
import { ArrowLeftIcon, ArrowRightIcon } from "./icons";
import { useJournal } from "./journalContext";
import type { EntryViewProps } from "./ProjectChapter";
import styles from "./Research.module.css";
import { ViewLink } from "./ResearchLink";
import RollingNumber from "./RollingNumber";

interface IndexProps {
	readonly view: ResearchView;
	readonly location: ResearchLocation;
	readonly direction: 1 | -1;
}

/** "01–04 / 10" with the previous and next page arrows. */
function Pager({ location, direction }: Omit<IndexProps, "view">): React.JSX.Element {
	const { turnPage } = useJournal();
	const { items, start, page, pages } = indexPage(location.filter, location.index);
	return (
		<div className={styles.pager}>
			<span className={styles.mono}>
				<span className={styles.srOnly}>Entries </span>
				<RollingNumber value={twoDigits(start + 1)} direction={direction} />–
				<RollingNumber value={twoDigits(start + items.length)} direction={direction} />
				<span aria-hidden="true"> / </span>
				<span className={styles.srOnly}> of </span>
				{twoDigits(location.filter.items.length)}
			</span>
			<button
				type="button"
				className={styles.iconButton}
				aria-label="Previous page"
				disabled={page === 1}
				onClick={(): void => turnPage(-1)}>
				<ArrowLeftIcon />
			</button>
			<button
				type="button"
				className={styles.iconButton}
				aria-label="Next page"
				disabled={page === pages}
				onClick={(): void => turnPage(1)}>
				<ArrowRightIcon />
			</button>
		</div>
	);
}

export function PaperIndex({ view, location, direction }: IndexProps): React.JSX.Element {
	const { select } = useJournal();
	const { items, start } = indexPage(location.filter, location.index);
	return (
		<>
			<div className={styles.indexHead}>
				<h2 className={styles.indexTitle}>{location.section.label}</h2>
				<Pager location={location} direction={direction} />
			</div>
			<ol data-rows start={start + 1}>
				{items.map((item, position) => {
					const target = { ...view, item: item.id, reading: true };
					return (
						<li key={item.id} className={styles.indexRow}>
							<span className={styles.rowNumber} aria-hidden="true">
								{twoDigits(start + position + 1)}
							</span>
							<ViewLink
								to={target}
								onOpen={(): void => select(target)}
								className={styles.leader}
								data-row={item.id}>
								<span>
									{item.title}
									<span className={styles.rowMeta}>{item.entry?.status}</span>
								</span>
								<i className={styles.dots} aria-hidden="true" />
								<ArrowRightIcon />
							</ViewLink>
							{item.entry && (
								<div className={styles.rowActions}>
									<CiteAction entry={item.entry} />
									<Citation entry={item.entry} />
								</div>
							)}
						</li>
					);
				})}
			</ol>
		</>
	);
}

export function PaperReader({
	view,
	location,
	direction,
	restored,
	initialNote,
	onPin,
	onBack,
}: EntryViewProps & { readonly onBack: () => void }): React.JSX.Element | null {
	const entry = location.item?.entry;
	if (!entry) return null;
	const { numeral, label } = location.section;
	return (
		<article className={styles.paper}>
			<ViewLink to={{ ...view, reading: false }} onOpen={onBack} className={styles.backToIndex}>
				<ArrowLeftIcon /> Paper index
			</ViewLink>
			<EntryDetails
				entry={entry}
				label={`${numeral}. ${label}`}
				restored={restored}
				initialNote={initialNote}
				onPin={onPin}
			/>
			<EntryTurns view={view} location={location} direction={direction} />
		</article>
	);
}

/** The patent index on the left and the selected patent on the right; on phones, one above the other. */
export function PatentSplit({
	view,
	location,
	direction,
	restored,
	initialNote,
	onPin,
	returnLink,
}: EntryViewProps & { readonly returnLink: React.ReactNode }): React.JSX.Element | null {
	const { select } = useJournal();
	const entry = location.item?.entry;
	if (!entry) return null;
	const { items, start } = indexPage(location.filter, location.index);
	const { numeral, label } = location.section;
	return (
		<div className={styles.patents}>
			<nav className={styles.patentIndex} aria-labelledby="research-patent-index">
				<div className={styles.indexHead}>
					<h2 id="research-patent-index" className={styles.indexTitle}>
						{location.filter.label} Patents
					</h2>
					<Pager location={location} direction={direction} />
				</div>
				<ol data-rows start={start + 1}>
					{items.map((item, position) => (
						<li key={item.id}>
							<ViewLink
								to={{ ...view, item: item.id }}
								onOpen={(): void => select({ ...view, item: item.id })}
								className={styles.leader}
								data-row={item.id}
								aria-current={item.id === entry.id ? "page" : undefined}>
								<span className={styles.rowNumber} aria-hidden="true">
									{twoDigits(start + position + 1)}
								</span>
								<span>{item.title}</span>
							</ViewLink>
						</li>
					))}
				</ol>
			</nav>
			<article className={styles.record} data-record>
				{returnLink}
				<EntryDetails
					entry={entry}
					label={`${numeral}. ${label}`}
					restored={restored}
					initialNote={initialNote}
					onPin={onPin}
				/>
				<EntryTurns view={view} location={location} direction={direction} />
			</article>
		</div>
	);
}
