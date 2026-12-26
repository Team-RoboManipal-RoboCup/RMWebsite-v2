import { ArrowLeft, ArrowRight } from "lucide-react";
import React from "react";

import {
	MISSING,
	type ReferenceGroup,
	type ResearchEntry,
	type ResearchFact,
	type ResearchProjectEntry,
} from "@/lib/research";
import {
	entrySelection,
	neighbour,
	referenceSelection,
	type ResearchLocation,
	type ResearchSection,
	type ResearchSelection,
} from "@/lib/researchNavigation";

import FigureGroup from "./FigureGroup";
import styles from "./Research.module.css";
import { EntryLink, ExternalLink, type Navigate } from "./ResearchLink";

/** Titles longer than this are set at the smaller of the two heading sizes. */
const LONG_TITLE = 32;

export interface ReturnPoint {
	readonly selection: ResearchSelection;
	readonly title: string;
}

interface ArticleProps {
	readonly sections: readonly ResearchSection[];
	readonly location: ResearchLocation;
	/** The reference to point out, when a citation was followed. */
	readonly reference?: string;
	/** The entry to go back to from the references. */
	readonly returnTo?: ReturnPoint;
	readonly navigate: Navigate;
	/** The first entry shown loads its image early and does not fade in. */
	readonly initial: boolean;
	/** Changes with every selection, so the new entry starts fresh and fades in. */
	readonly visit: number;
}

interface BodyProps {
	readonly sections: readonly ResearchSection[];
	readonly navigate: Navigate;
}

/** A paragraph opened by a bold label on the same line, as in a printed paper: "Abstract. ..." */
function RunIn({
	label,
	missing,
	children,
}: {
	readonly label: string;
	readonly missing: boolean;
	readonly children: React.ReactNode;
}): React.JSX.Element {
	return (
		<p className={styles.body}>
			<strong>{label}.</strong> {missing ? <span className={styles.placeholder}>{children}</span> : children}
		</p>
	);
}

function Citation({
	number,
	anchor,
	title,
	sections,
	navigate,
}: BodyProps & { readonly number: number; readonly anchor: string; readonly title: string }): React.JSX.Element {
	const target = referenceSelection(sections, anchor);
	if (!target) return <>[{number}]</>;
	return (
		<EntryLink to={target} source="jump" navigate={navigate} ariaLabel={`Reference ${number}, ${title}`}>
			[{number}]
		</EntryLink>
	);
}

function ProjectBody({
	project,
	sections,
	navigate,
	initial,
}: BodyProps & { readonly project: ResearchProjectEntry; readonly initial: boolean }): React.JSX.Element {
	return (
		<>
			<RunIn label="Abstract" missing={!project.hasSummary}>
				{project.summary}
			</RunIn>
			{project.figures.length > 0 && (
				<FigureGroup figures={project.figures} title={project.title} priority={initial} />
			)}
			{project.achievements.length > 0 && (
				<>
					<h3 className={styles.subheading}>Key technical achievements</h3>
					<ul className={styles.achievements}>
						{project.achievements.map((achievement) => (
							<li key={achievement}>{achievement}</li>
						))}
					</ul>
				</>
			)}
			{project.related.length > 0 && (
				<p className={styles.related}>
					Related {project.related.length === 1 ? "publication" : "publications"}:{" "}
					{project.related.map((citation, index) => (
						<React.Fragment key={citation.referenceAnchor}>
							{index > 0 && ", "}
							<Citation
								number={citation.number}
								anchor={citation.referenceAnchor}
								title={citation.title}
								sections={sections}
								navigate={navigate}
							/>
						</React.Fragment>
					))}
				</p>
			)}
		</>
	);
}

function FactValue({ fact }: { readonly fact: ResearchFact }): React.JSX.Element {
	if (fact.url) return <ExternalLink url={fact.url}>{fact.value}</ExternalLink>;
	return fact.value === MISSING ? <span className={styles.placeholder}>{fact.value}</span> : <>{fact.value}</>;
}

/** A paper or a patent: people, abstract, illustration, then its publication or filing details. */
function EntryBody({
	entry,
	sections,
	navigate,
	initial,
}: BodyProps & { readonly entry: ResearchEntry; readonly initial: boolean }): React.JSX.Element {
	const { before, emphasis, after } = entry.summary;
	const { contributors, links } = entry.reference;
	const person = entry.kind === "paper" ? "Author" : "Inventor";
	return (
		<>
			<RunIn label={contributors.includes(", ") ? `${person}s` : person} missing={contributors === MISSING}>
				{contributors}
			</RunIn>
			<RunIn label="Abstract" missing={!entry.hasSummary}>
				{before}
				{emphasis && <strong className={styles.emphasis}>{emphasis}</strong>}
				{after}
			</RunIn>
			{entry.figure && <FigureGroup figures={[entry.figure]} title={entry.title} priority={initial} diagram />}
			<h3 className={styles.subheading}>{entry.kind === "paper" ? "Publication details" : "Patent details"}</h3>
			<dl className={styles.facts}>
				{entry.facts.map((fact, index) => (
					<div key={`${fact.label}-${index}`} className={styles.fact}>
						<dt>{fact.label}</dt>
						<dd>
							<FactValue fact={fact} />
						</dd>
					</div>
				))}
				<div className={styles.fact}>
					<dt>Reference</dt>
					<dd>
						<Citation
							number={entry.number}
							anchor={entry.referenceAnchor}
							title={entry.title}
							sections={sections}
							navigate={navigate}
						/>
					</dd>
				</div>
			</dl>
			{links.length > 0 && (
				<ul className={styles.links}>
					{links.map((link) => (
						<li key={link.url}>
							<ExternalLink url={link.url}>{link.label}</ExternalLink>
						</li>
					))}
				</ul>
			)}
		</>
	);
}

/** One group of the bibliography. Each number leads to the entry it cites. */
function ReferencesBody({
	group,
	reference,
	returnTo,
	sections,
	navigate,
}: BodyProps & {
	readonly group: ReferenceGroup;
	readonly reference?: string;
	readonly returnTo?: ReturnPoint;
}): React.JSX.Element {
	return (
		<>
			{returnTo && (
				<p className={styles.return}>
					<EntryLink to={returnTo.selection} source="jump" navigate={navigate}>
						Back to {returnTo.title}
					</EntryLink>
				</p>
			)}
			<ol className={styles.references}>
				{group.entries.map((entry) => {
					const { contributors, title, details, links } = entry.reference;
					const target = entrySelection(sections, entry.id);
					const label = `[${entry.number}]`;
					return (
						<li
							key={entry.referenceAnchor}
							id={entry.referenceAnchor}
							className={styles.reference}
							tabIndex={-1}
							data-cited={entry.referenceAnchor === reference ? "true" : undefined}>
							<span className={styles.referenceLabel}>
								{target ? (
									<EntryLink
										to={target}
										source="jump"
										navigate={navigate}
										ariaLabel={`${entry.number}, open ${title}`}>
										{label}
									</EntryLink>
								) : (
									label
								)}
							</span>
							<span className={styles.referenceText}>
								{contributors}. {title}. {details.map((detail) => `${detail}.`).join(" ")}
								{links.map((link) => (
									<React.Fragment key={link.url}>
										{" "}
										<ExternalLink url={link.url}>{link.label}</ExternalLink>
									</React.Fragment>
								))}
							</span>
						</li>
					);
				})}
			</ol>
		</>
	);
}

/** The reading area: the one selected project, paper, patent or reference list. */
export default function ResearchArticle({
	sections,
	location,
	reference,
	returnTo,
	navigate,
	initial,
	visit,
}: ArticleProps): React.JSX.Element {
	const { section, list, item } = location;
	const { target } = item;
	const arrows = [
		{ item: neighbour(location, -1), label: "Previous", Icon: ArrowLeft },
		{ item: neighbour(location, 1), label: "Next", Icon: ArrowRight },
	];
	return (
		<article className={styles.article} aria-labelledby="research-entry" data-fade={initial ? "false" : "true"}>
			<p className={styles.identifier}>
				{section.numeral}. {section.label}
			</p>
			<div
				className={styles.entryHead}
				data-arrows={section.id === "papers" || section.id === "patents" ? "above" : "beside"}>
				<h2
					key={visit}
					id="research-entry"
					className={styles.entryTitle}
					data-long={item.title.length > LONG_TITLE ? "true" : "false"}
					tabIndex={-1}>
					{item.title}
				</h2>
				<div className={styles.arrows}>
					{arrows.map(
						({ item: next, label, Icon }) =>
							next && (
								<EntryLink
									key={label}
									to={{ list: list.id, item: next.slug }}
									source="arrow"
									navigate={navigate}
									className={styles.arrow}
									ariaLabel={`${label} ${list.itemName}: ${next.title}`}>
									<Icon
										className={styles.arrowIcon}
										strokeWidth={1.5}
										aria-hidden="true"
										focusable="false"
									/>
								</EntryLink>
							)
					)}
				</div>
			</div>
			<div key={visit} className={styles.entryBody}>
				{target.kind === "project" && (
					<ProjectBody project={target.project} sections={sections} navigate={navigate} initial={initial} />
				)}
				{target.kind === "entry" && (
					<EntryBody entry={target.entry} sections={sections} navigate={navigate} initial={initial} />
				)}
				{target.kind === "references" && (
					<ReferencesBody
						group={target.group}
						reference={reference}
						returnTo={returnTo}
						sections={sections}
						navigate={navigate}
					/>
				)}
			</div>
		</article>
	);
}
