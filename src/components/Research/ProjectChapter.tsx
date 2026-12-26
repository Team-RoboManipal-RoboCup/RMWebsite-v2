import React from "react";

import type { ResearchEntry } from "@/lib/research";
import { type ResearchLocation, type ResearchView, twoDigits } from "@/lib/researchNavigation";

import AnnotatedParagraph from "./AnnotatedParagraph";
import { Citation } from "./CitationPreview";
import EntryTurns from "./EntryTurns";
import FigureGroup from "./FigureGroup";
import { useJournal } from "./journalContext";
import styles from "./Research.module.css";
import { ViewLink } from "./ResearchLink";

export interface EntryViewProps {
	readonly view: ResearchView;
	readonly location: ResearchLocation;
	readonly direction: 1 | -1;
	/** Changes when a remembered position is restored, so its open note is restored with it. */
	readonly restored: number;
	readonly initialNote?: number;
	readonly onPin: (note: number | undefined) => void;
}

/** One research project: title, abstract, contents, photograph and technical notes. */
export default function ProjectChapter({
	view,
	location,
	direction,
	restored,
	initialNote,
	onPin,
	references,
}: EntryViewProps & { readonly references: readonly ResearchEntry[] }): React.JSX.Element | null {
	const { select } = useJournal();
	const project = location.item?.project;
	if (!project) return null;
	const related = project.related
		.map(({ number }) => references.find((entry) => entry.number === number))
		.filter((entry): entry is ResearchEntry => entry !== undefined);
	return (
		<>
			<div className={styles.project}>
				<div className={styles.intro}>
					<h2 className={styles.projectTitle} data-entry-heading data-chapter tabIndex={-1}>
						{project.title}
					</h2>
					<div className={styles.introText} data-chapter>
						<AnnotatedParagraph
							key={`${project.id}-${restored}`}
							text={project.annotated}
							missing={!project.hasSummary}
							initialNote={initialNote}
							onPin={onPin}
						/>
						{related.length > 0 && (
							<p className={styles.related}>
								Related publications:{" "}
								{related.map((entry) => (
									<Citation key={entry.id} entry={entry} />
								))}
							</p>
						)}
					</div>
					<nav className={styles.toc} aria-labelledby="research-section-contents">
						<div className={styles.tocHead}>
							<h3 id="research-section-contents">In this section</h3>
							<span className={styles.mono} aria-hidden="true">
								No.
							</span>
						</div>
						<ol>
							{location.filter.items.map((item, index) => (
								<li key={item.id}>
									<ViewLink
										to={{ ...view, item: item.id }}
										onOpen={(): void => select({ ...view, item: item.id })}
										className={styles.leader}
										aria-current={index === location.index ? "page" : undefined}>
										<span>{item.title}</span>
										<i className={styles.dots} aria-hidden="true" />
										<span aria-hidden="true">{twoDigits(index + 1)}</span>
									</ViewLink>
								</li>
							))}
						</ol>
					</nav>
				</div>
				<div className={styles.visual}>
					{project.figures.length > 0 && (
						<div className={styles.visualFigure} data-chapter>
							<FigureGroup key={project.id} figures={project.figures} title={project.title} priority />
						</div>
					)}
					<EntryTurns view={view} location={location} direction={direction} inline />
				</div>
			</div>
			{project.notes.length > 0 && (
				<section className={styles.notes} aria-labelledby="research-technical-notes">
					<h3 id="research-technical-notes" className={styles.label}>
						Technical notes
					</h3>
					<div className={styles.notesGrid} data-chapter>
						{project.notes.map((note) => (
							<div key={note.key}>
								{note.title && <h4>{note.title}</h4>}
								<p>{note.text}</p>
							</div>
						))}
					</div>
				</section>
			)}
		</>
	);
}
