import { ArrowUpRight } from "lucide-react";
import React from "react";

import { PaperFont } from "@/lib/paperFont";
import {
	citationRange,
	type ReferenceGroup,
	type ResearchEntry,
	type ResearchLink,
	type ResearchProjectEntry,
	summariseCounts,
} from "@/lib/research";
import type { ResearchPageData } from "@/lib/sanity/lib/fetchResearch";

import ExpandableEntry from "./ExpandableEntry";
import FigureGroup from "./FigureGroup";
import PaperAnchor from "./PaperAnchor";
import styles from "./ResearchPaper.module.css";

/** An outside link in the site's style: opens in a new tab, with the site's arrow icon. */
function ExternalLink({ link }: { readonly link: ResearchLink }): React.JSX.Element {
	return (
		<a href={link.url} target="_blank" rel="noopener noreferrer" className={styles.external}>
			{link.label}
			<ArrowUpRight className={styles.externalIcon} aria-hidden="true" focusable="false" />
			<span className={styles.srOnly}> (opens in a new tab)</span>
		</a>
	);
}

const NBSP = " ";

function EntryBlock({ entry }: { readonly entry: ResearchEntry }): React.JSX.Element {
	const { before, emphasis, after } = entry.summary;
	return (
		<ExpandableEntry
			entryId={entry.key}
			controlLabel={`description for ${entry.title}, reference ${entry.number}${
				entry.context ? `, ${entry.context}` : ""
			}`}
			meta={entry.year}
			heading={
				<>
					{entry.title}
					{NBSP}
					<PaperAnchor
						id={entry.citationAnchor}
						targetId={entry.referenceAnchor}
						className={styles.cite}
						ariaLabel={`Reference ${entry.number}`}>
						[{entry.number}]
					</PaperAnchor>
				</>
			}>
			{entry.hasSummary ? (
				<p className={styles.body}>
					{before}
					{emphasis && <strong className={styles.emphasis}>{emphasis}</strong>}
					{after}
				</p>
			) : (
				<p className={`${styles.body} ${styles.placeholder}`}>{before}</p>
			)}
			{entry.publicationLink && (
				<p className={styles.entryLink}>
					<ExternalLink link={entry.publicationLink} />
				</p>
			)}
			{entry.figure && <FigureGroup figures={[entry.figure]} title={entry.title} />}
		</ExpandableEntry>
	);
}

/** A research project: no citation number; opens to its description, figures and achievements. */
function ProjectBlock({ project }: { readonly project: ResearchProjectEntry }): React.JSX.Element {
	return (
		<ExpandableEntry
			entryId={`project-${project.key}`}
			controlLabel={`details for ${project.title}`}
			heading={project.title}>
			<p className={project.hasSummary ? styles.body : `${styles.body} ${styles.placeholder}`}>
				{project.summary}
			</p>
			{project.figures.length > 0 && <FigureGroup figures={project.figures} title={project.title} />}
			{project.achievements.length > 0 && (
				<>
					<h4 className={styles.listHeading}>Key achievements</h4>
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
							<PaperAnchor
								targetId={citation.referenceAnchor}
								className={styles.cite}
								ariaLabel={`Reference ${citation.number}, ${citation.title}`}>
								[{citation.number}]
							</PaperAnchor>
						</React.Fragment>
					))}
				</p>
			)}
		</ExpandableEntry>
	);
}

function EntrySection({
	id,
	heading,
	entries,
}: {
	readonly id: string;
	readonly heading: string;
	readonly entries: readonly ResearchEntry[];
}): React.JSX.Element | null {
	if (entries.length === 0) return null;
	return (
		<section className={styles.section} aria-labelledby={id}>
			<h2 id={id} className={styles.sectionHeading}>
				{heading}
			</h2>
			{entries.map((entry) => (
				<EntryBlock key={entry.key} entry={entry} />
			))}
		</section>
	);
}

/** One collapsed group of the bibliography; a citation pointing into it opens it before jumping. */
function ReferenceGroupBlock({ group }: { readonly group: ReferenceGroup }): React.JSX.Element {
	const range = citationRange(group.entries);
	const first = group.entries[0].number;
	const last = group.entries[group.entries.length - 1].number;
	const span = first === last ? `reference ${first}` : `references ${first} to ${last}`;
	return (
		<ExpandableEntry
			entryId={`references-${group.id}`}
			controlLabel={`${span}, ${group.label}`}
			meta={range}
			heading={group.label}>
			<ol className={styles.references}>
				{group.entries.map((entry) => (
					<ReferenceItem key={entry.key} entry={entry} />
				))}
			</ol>
		</ExpandableEntry>
	);
}

function ReferenceItem({ entry }: { readonly entry: ResearchEntry }): React.JSX.Element {
	const { contributors, title, details, links } = entry.reference;
	return (
		<li id={entry.referenceAnchor} className={styles.reference} tabIndex={-1}>
			<span className={styles.referenceLabel}>
				<PaperAnchor targetId={entry.citationAnchor} ariaLabel={`Back to ${entry.title} in the text`}>
					[{entry.number}]
				</PaperAnchor>
			</span>
			<span className={styles.referenceText}>
				{contributors}. {title}. {details.map((detail) => `${detail}.`).join(" ")}
				{links.length > 0 && (
					<>
						{" "}
						Available:{" "}
						{links.map((link, index) => (
							<React.Fragment key={link.url}>
								{index > 0 && ", "}
								<ExternalLink link={link} />
							</React.Fragment>
						))}
						.
					</>
				)}
			</span>
		</li>
	);
}

/**
 * /research as a two-column LaTeX-style manuscript (one column on phones): abstract, research projects,
 * published papers and papers presented at conferences on the left; published patents, filed patents and
 * references on the right. Each project, paper and patent shows its title row and opens its content inline;
 * the references sit in three collapsed groups that a citation opens on demand (see ExpandableEntry). The
 * abstract is always open.
 * Colours follow the site's existing `dark` class on <html>; there is no separate theme control.
 */
export default function ResearchPaper({ abstract, content }: ResearchPageData): React.JSX.Element {
	const counts = summariseCounts(content);
	return (
		<div className={`${styles.surface} ${PaperFont.variable}`}>
			<article className={styles.paper} aria-labelledby="research-title">
				<header className={styles.titleBlock}>
					<h1 id="research-title" className={styles.title}>
						Research
					</h1>
					<p className={styles.team}>Team RoboManipal</p>
					<p className={styles.affiliation}>Manipal Institute of Technology, Eshwar Nagar, Manipal</p>
					{counts && <p className={styles.counts}>{counts}</p>}
				</header>

				<div className={styles.columns}>
					<div className={styles.column}>
						<section className={styles.section} aria-labelledby="abstract-heading">
							<h2 id="abstract-heading" className={styles.sectionHeading}>
								Abstract
							</h2>
							<p className={styles.body}>{abstract}</p>
						</section>

						{content.projects.length > 0 && (
							<section className={styles.section} aria-labelledby="projects-heading">
								<h2 id="projects-heading" className={styles.sectionHeading}>
									Research Projects
								</h2>
								{content.projects.map((project) => (
									<ProjectBlock key={project.id} project={project} />
								))}
							</section>
						)}
						<EntrySection
							id="published-papers-heading"
							heading="Published Papers"
							entries={content.publishedPapers}
						/>
						<EntrySection
							id="conference-papers-heading"
							heading="Papers Presented at Conferences"
							entries={content.conferencePapers}
						/>
					</div>

					<div className={styles.column}>
						<EntrySection
							id="published-patents-heading"
							heading="Published Patents"
							entries={content.publishedPatents}
						/>
						<EntrySection
							id="filed-patents-heading"
							heading="Filed Patents"
							entries={content.filedPatents}
						/>

						{content.referenceGroups.length > 0 && (
							<section className={styles.section} aria-labelledby="references-heading">
								<h2 id="references-heading" className={styles.sectionHeading}>
									References
								</h2>
								{content.referenceGroups.map((group) => (
									<ReferenceGroupBlock key={group.id} group={group} />
								))}
							</section>
						)}
					</div>
				</div>
			</article>
		</div>
	);
}
