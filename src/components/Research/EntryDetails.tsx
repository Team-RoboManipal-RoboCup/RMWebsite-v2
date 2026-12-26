import React, { useMemo } from "react";

import { MISSING, type ResearchEntry, type ResearchFact } from "@/lib/research";
import type { ResearchPerson } from "@/lib/researchPeople";

import AnnotatedParagraph from "./AnnotatedParagraph";
import { Citation } from "./CitationPreview";
import FigureGroup from "./FigureGroup";
import { QuoteIcon } from "./icons";
import { useJournal } from "./journalContext";
import styles from "./Research.module.css";
import { ExternalLink } from "./ResearchLink";

export function CiteAction({ entry }: { readonly entry: ResearchEntry }): React.JSX.Element {
	const { openDialog } = useJournal();
	return (
		<button
			type="button"
			className={styles.citeAction}
			aria-haspopup="dialog"
			aria-label={`Cite: ${entry.title}`}
			onClick={(): void => openDialog({ kind: "cite", entry })}>
			<QuoteIcon /> Cite
		</button>
	);
}

/** Credited names in order. Each opens everything that person is credited on. */
export function People({ people }: { readonly people: readonly ResearchPerson[] }): React.JSX.Element {
	const { openDialog } = useJournal();
	return (
		<>
			{people.map((person, index) => (
				<React.Fragment key={person.id}>
					<span className={styles.person}>
						<button
							type="button"
							className={styles.who}
							aria-haspopup="dialog"
							aria-label={`Contributions by ${person.name}`}
							onClick={(): void => openDialog({ kind: "person", person })}>
							{person.name}
						</button>
						{index < people.length - 1 && ","}
					</span>{" "}
				</React.Fragment>
			))}
		</>
	);
}

/** Details in reading order: a paper's status leads, as in the index it was opened from. */
function rowsOf(entry: ResearchEntry): readonly ResearchFact[] {
	if (entry.kind === "patent") return entry.facts;
	return [{ label: "Status", value: entry.status }, ...entry.facts.filter(({ label }) => label !== "Status")];
}

/** Title, people, abstract, figure and publication details of one paper or patent. */
export default function EntryDetails({
	entry,
	label,
	restored,
	initialNote,
	onPin,
}: {
	readonly entry: ResearchEntry;
	/** "II. Research Papers" */
	readonly label: string;
	readonly restored: number;
	readonly initialNote?: number;
	readonly onPin: (note: number | undefined) => void;
}): React.JSX.Element {
	const figures = useMemo(() => (entry.figure ? [entry.figure] : []), [entry.figure]);
	const rows = rowsOf(entry);
	// The DOI already has a row of its own; list only links that lead somewhere else.
	const doiUrl = rows.find(({ url }) => url)?.url;
	const links = entry.reference.links.filter(({ url }) => url !== doiUrl);
	return (
		<>
			<p className={styles.entryLabel}>
				<span>{label}</span>
			</p>
			<div data-chapter>
				<h2 className={styles.entryTitle} data-entry-heading tabIndex={-1}>
					{entry.title}
				</h2>
				<p className={styles.people}>
					{entry.people.length > 0 ? (
						<People people={entry.people} />
					) : (
						<span className={styles.missing}>{MISSING} </span>
					)}
					<Citation entry={entry} />
				</p>
				{entry.kind === "paper" && <CiteAction entry={entry} />}
				<AnnotatedParagraph
					key={`${entry.id}-${restored}`}
					className={styles.excerpt}
					text={entry.annotated}
					missing={!entry.hasSummary}
					initialNote={initialNote}
					onPin={onPin}
				/>
				{figures.length > 0 && (
					<div className={styles.entryFigure}>
						<FigureGroup key={entry.id} figures={figures} title={entry.title} priority={false} />
					</div>
				)}
				<dl className={styles.facts}>
					{rows.map((fact) => (
						<div key={`${fact.label}-${fact.value}`}>
							<dt>{fact.label}</dt>
							<dd className={fact.value === MISSING ? styles.missing : undefined}>
								{fact.url ? <ExternalLink url={fact.url}>{fact.value}</ExternalLink> : fact.value}
							</dd>
						</div>
					))}
					{entry.teamPeople.length > 0 && (
						<div>
							<dt>Team contributors</dt>
							<dd>
								<People people={entry.teamPeople} />
							</dd>
						</div>
					)}
					{links.length > 0 && (
						<div>
							<dt>{links.length > 1 ? "Links" : "Link"}</dt>
							<dd>
								{links.map((link) => (
									<React.Fragment key={link.url}>
										<ExternalLink url={link.url}>{link.label}</ExternalLink>{" "}
									</React.Fragment>
								))}
							</dd>
						</div>
					)}
				</dl>
			</div>
		</>
	);
}
