import { annotate, type AnnotatedText, type ResearchAnnotationRecord } from "./researchAnnotations";
import type { CitationSource } from "./researchCitation";
import {
	buildPeopleIndex,
	peopleOf,
	type ResearchContributorRecord,
	type ResearchPerson,
	structuredName,
} from "./researchPeople";
import { getSafeHttpUrl } from "./security";

/**
 * Data shaping for the /research page.
 *
 * Papers (published, then those presented at conferences), published patents and filed patents share one
 * citation sequence. A paper is numbered where it first appears and keeps that number wherever else it is
 * listed, so a paper that was presented and then published has one number and one reference. Numbers are
 * derived here from the display order and are never stored in descriptions, so reordering entries cannot
 * leave stale numbers. Anchors are derived from the document id, so links keep pointing at the same record
 * when the numbers change.
 *
 * Research projects carry no citation number. Their photographs are numbered as figures (Fig. 1, Fig. 4(a)
 * for a project with several), and patent illustrations continue the same figure sequence; figure numbers
 * and citation numbers are independent.
 */

export type ResearchKind = "paper" | "patent";

export interface ResearchLinkRecord {
	readonly label?: string | null;
	readonly url?: string | null;
}

interface ResearchRecordBase {
	readonly _id: string;
	readonly title?: string | null;
	readonly slug?: string | null;
	readonly summary?: string | null;
	/** Short phrase from the summary shown in bold; ignored unless it appears in the summary verbatim. */
	readonly highlight?: string | null;
	readonly status?: string | null;
	readonly links?: readonly ResearchLinkRecord[] | null;
	readonly documentUrl?: string | null;
	/** Margin notes: technical terms from the summary, each with a short explanation. */
	readonly annotations?: readonly (ResearchAnnotationRecord | null)[] | null;
	readonly order?: number | null;
}

/** What was published: decides how the paper is cited. */
export const PUBLICATION_KINDS = ["article", "chapter"] as const;
export type PublicationKind = (typeof PUBLICATION_KINDS)[number];

/** Where and when a paper was published, as on the publisher's record. */
export interface ResearchPublicationRecord {
	/** "Published" lists the paper under Published Papers; "Accepted" only shows in its reference. */
	readonly status?: string | null;
	/** "article" (journal) or "chapter" (proceedings or book); worked out from the other details when empty. */
	readonly kind?: string | null;
	/** Journal, or the book or proceedings title for a chapter. */
	readonly venue?: string | null;
	/** Book series, e.g. Lecture Notes in Electrical Engineering. */
	readonly series?: string | null;
	readonly publisher?: string | null;
	readonly volume?: string | null;
	readonly issue?: string | null;
	readonly pages?: string | null;
	/** Editors of a proceedings or book, in the order of its title page. */
	readonly editors?: readonly string[] | null;
	/** Place of publication, e.g. Singapore. */
	readonly place?: string | null;
	/** Full publication date (YYYY-MM-DD), when the publisher gives one. */
	readonly date?: string | null;
	/** Publication year, for records that give only a year. */
	readonly year?: number | null;
	readonly doi?: string | null;
	/** The publication page; the DOI link is used when this is empty. */
	readonly url?: string | null;
}

/** One presentation of a paper at a conference; a paper may have several. */
export interface ResearchPresentationRecord {
	readonly _key?: string | null;
	readonly conference?: string | null;
	readonly year?: number | null;
	readonly date?: string | null;
	readonly status?: string | null;
	/** Position in Papers Presented at Conferences. */
	readonly order?: number | null;
}

export interface ResearchPaperRecord extends ResearchRecordBase {
	/** Authors in the order of the publication's byline. */
	readonly authors?: readonly string[] | null;
	/** Team members credited on the paper, as listed by the team; kept separately from the byline. */
	readonly teamContributors?: readonly string[] | null;
	readonly publication?: ResearchPublicationRecord | null;
	readonly presentations?: readonly (ResearchPresentationRecord | null)[] | null;
}

export const PATENT_CATEGORIES = ["published", "filed"] as const;
export type PatentCategory = (typeof PATENT_CATEGORIES)[number];

export const PATENT_CATEGORY_LABELS: Readonly<Record<PatentCategory, string>> = {
	published: "Published Patents",
	filed: "Filed Patents",
};

/** An illustration as stored in Sanity (asset URL and pixel size) or in the local fallback list. */
export interface ResearchImageRecord {
	readonly _key?: string | null;
	readonly url?: string | null;
	readonly width?: number | null;
	readonly height?: number | null;
	readonly alt?: string | null;
	readonly caption?: string | null;
}

export interface PatentRecord extends ResearchRecordBase {
	/** Which list the patent appears in; records without a valid section are not shown. */
	readonly category?: string | null;
	/** Inventors in filing order. */
	readonly inventors?: readonly string[] | null;
	/** Patent or application number, kept as text (e.g. "462752-001"). */
	readonly number?: string | null;
	readonly filingDate?: string | null;
	readonly publicationDate?: string | null;
	readonly illustration?: ResearchImageRecord | null;
	/** Link to the official patent office record, when one exists. */
	readonly officialUrl?: string | null;
}

/** One heading and paragraph under "Technical notes". */
export interface ResearchTechnicalNoteRecord {
	readonly _key?: string | null;
	readonly title?: string | null;
	readonly text?: string | null;
}

export interface ResearchProjectRecord {
	readonly _id: string;
	readonly title?: string | null;
	readonly slug?: string | null;
	readonly summary?: string | null;
	/** Completed technical work under short headings. Plans are never listed here. */
	readonly technicalNotes?: readonly (ResearchTechnicalNoteRecord | null)[] | null;
	/** The same information without headings; shown only when there are no technical notes. */
	readonly achievements?: readonly (string | null)[] | null;
	readonly annotations?: readonly (ResearchAnnotationRecord | null)[] | null;
	/** Photographs and illustrations in display order. */
	readonly images?: readonly (ResearchImageRecord | null)[] | null;
	/** Document ids of related papers; only papers shown on the page are cited. */
	readonly relatedPapers?: readonly (string | null)[] | null;
	readonly order?: number | null;
}

export interface ResearchLink {
	readonly label: string;
	readonly url: string;
}

export interface ResearchReference {
	/** Authors or inventors, or an honest placeholder. */
	readonly contributors: string;
	readonly title: string;
	/** Venue, status, numbers and dates, each a complete phrase without a trailing full stop. */
	readonly details: readonly string[];
	readonly links: readonly ResearchLink[];
}

/** One labelled detail under an entry, e.g. "Presented at" / "RCAAI Conference, 2026". */
export interface ResearchFact {
	readonly label: string;
	readonly value: string;
	/** Set when the value itself is a link (a DOI). */
	readonly url?: string;
}

/** The summary split around its bold contribution phrase, so it can be rendered without HTML strings. */
export interface SummaryParts {
	readonly before: string;
	readonly emphasis: string;
	readonly after: string;
}

/** A figure shown in an opened entry, numbered in page order. */
export interface ResearchFigure {
	/** Stable key for React and the viewer. */
	readonly key: string;
	readonly number: number;
	/** "Fig. 6", or "Fig. 4(a)" for one of several images of a project. */
	readonly label: string;
	readonly src: string;
	/** Larger rendition for the enlarged viewer (the same file for local images). */
	readonly viewerSrc: string;
	readonly width: number;
	readonly height: number;
	readonly alt: string;
	readonly caption: string;
}

export interface ResearchEntry {
	readonly id: string;
	/** Unique per listing (a paper can be listed in two sections); used for the row's ids and React key. */
	readonly key: string;
	/** Readable, stable name for the page address: the Sanity slug, the patent number, or the document id. */
	readonly slug: string;
	readonly kind: ResearchKind;
	/** 1-based citation number across papers and patents, shared by every listing of the same paper. */
	readonly number: number;
	/** id of the reference list item the citation points to. */
	readonly referenceAnchor: string;
	/** id of this listing's citation, unique on the page. */
	readonly citationAnchor: string;
	readonly title: string;
	/** The description, or "[To be filled]" (never bold) when none has been written yet. */
	readonly summary: SummaryParts;
	/** The same description with its margin-note terms marked. */
	readonly annotated: AnnotatedText;
	/** False when the record has no description and the placeholder is shown instead. */
	readonly hasSummary: boolean;
	/** Year shown beside the title, e.g. "2025" for a paper or "Filed 2025" for a patent. */
	readonly year?: string;
	/** Extra words for the toggle's accessible name, e.g. "presented at RCAAI Conference". */
	readonly context?: string;
	/** Papers only: the publication page, shown as "View Publication". */
	readonly publicationLink?: ResearchLink;
	/** Patents only: the section the patent is listed in. */
	readonly category?: PatentCategory;
	/** Short status for indexes and previews, e.g. "Published · Presented" or "Filed". */
	readonly status: string;
	/** Authors or inventors as credited, in order. */
	readonly people: readonly ResearchPerson[];
	/** Papers only: the team's own credit, when it names different people from the publication's byline. */
	readonly teamPeople: readonly ResearchPerson[];
	/** Papers only: what the citation formats are generated from. */
	readonly citation?: CitationSource;
	/** Patents only: the illustration, when one exists. */
	readonly figure?: ResearchFigure;
	/** Publication, conference or patent details, shown under the abstract. */
	readonly facts: readonly ResearchFact[];
	readonly reference: ResearchReference;
}

/** A paper cited from a research project. */
export interface ResearchCitation {
	readonly number: number;
	readonly referenceAnchor: string;
	readonly title: string;
}

export interface ResearchTechnicalNote {
	readonly key: string;
	readonly title?: string;
	readonly text: string;
}

export interface ResearchProjectEntry {
	readonly id: string;
	readonly slug: string;
	/** Fragment-safe key from the document id. */
	readonly key: string;
	readonly title: string;
	/** The description, or "[To be filled]". */
	readonly summary: string;
	readonly annotated: AnnotatedText;
	readonly hasSummary: boolean;
	/** Technical notes in order; a note taken from a plain achievement has no heading. */
	readonly notes: readonly ResearchTechnicalNote[];
	readonly figures: readonly ResearchFigure[];
	readonly related: readonly ResearchCitation[];
}

/** One collapsible group of the reference list, e.g. Filed Patents [19]–[32]. */
export interface ReferenceGroup {
	readonly id: "papers" | PatentCategory;
	readonly label: string;
	readonly entries: readonly ResearchEntry[];
}

export interface ResearchContent {
	readonly projects: readonly ResearchProjectEntry[];
	readonly publishedPapers: readonly ResearchEntry[];
	/** One row per presentation; a paper presented twice is listed twice under one number. */
	readonly conferencePapers: readonly ResearchEntry[];
	readonly publishedPatents: readonly ResearchEntry[];
	readonly filedPatents: readonly ResearchEntry[];
	/** One entry per cited record, in citation order: each paper once, then the patents. */
	readonly references: readonly ResearchEntry[];
	/** The same references split by kind, empty groups left out. */
	readonly referenceGroups: readonly ReferenceGroup[];
}

/** Shown for information not yet supplied. Display text only: never stored in Sanity as data. */
export const MISSING = "[To be filled]";

export const PLACEHOLDERS = {
	description: MISSING,
	authors: MISSING,
	inventors: MISSING,
	journal: MISSING,
	patent: MISSING,
} as const;

export const PAPER_STATUSES = ["Accepted", "Published"] as const;

const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December",
];

function clean(value: string | null | undefined): string | undefined {
	if (typeof value !== "string") return undefined;
	const trimmed = value.replace(/\s+/g, " ").trim();
	return trimmed.length > 0 ? trimmed : undefined;
}

/** CMS arrays can be null or, after a schema change, not arrays at all. */
function toList<T>(value: readonly T[] | null | undefined): readonly T[] {
	return Array.isArray(value) ? (value as readonly T[]) : [];
}

function cleanList(values: readonly (string | null | undefined)[] | null | undefined): string[] {
	return toList(values)
		.map((value) => clean(value))
		.filter((value): value is string => value !== undefined);
}

function stripFinalStop(value: string): string {
	return value.replace(/[.\s]+$/, "");
}

interface ParsedDate {
	readonly year: number;
	readonly month: number;
	readonly day: number;
}

function parseDate(value: string | null | undefined): ParsedDate | undefined {
	const raw = clean(value);
	if (!raw) return undefined;
	const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(raw);
	if (!match) return undefined;
	const year = Number(match[1]);
	const month = Number(match[2]);
	const day = Number(match[3]);
	if (month < 1 || month > 12 || day < 1 || day > 31) return undefined;
	return { year, month, day };
}

/** Formats an ISO date (YYYY-MM-DD) as "4 March 2025" without depending on the runtime locale or timezone. */
export function formatResearchDate(value: string | null | undefined): string | undefined {
	const date = parseDate(value);
	return date ? `${date.day} ${MONTHS[date.month - 1]} ${date.year}` : undefined;
}

export function yearOf(value: string | null | undefined): string | undefined {
	const date = parseDate(value);
	return date ? String(date.year) : undefined;
}

function validYear(value: number | null | undefined): string | undefined {
	return typeof value === "number" && Number.isInteger(value) && value >= 1900 && value <= 2200
		? String(value)
		: undefined;
}

/** Turns a document id (which may contain dots, e.g. "drafts.abc") into a safe, stable fragment id. */
export function toAnchorSlug(id: string): string {
	const slug = id
		.replace(/^drafts\./, "")
		.replace(/[^A-Za-z0-9_-]+/g, "-")
		.replace(/^-+|-+$/g, "");
	return slug.length > 0 ? slug : "entry";
}

export function normaliseDoi(value: string | null | undefined): string | undefined {
	const raw = clean(value);
	if (!raw) return undefined;
	const doi = raw.replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "");
	return /^10\.\d{4,9}\/\S+$/.test(doi) ? doi : undefined;
}

/**
 * Splits a summary around the first exact occurrence of its highlight phrase.
 * A phrase that is missing, too long or not found leaves the whole summary regular weight.
 */
export function splitSummary(summary: string, highlight: string | null | undefined): SummaryParts {
	const phrase = clean(highlight);
	const index = phrase && phrase.length <= 80 ? summary.indexOf(phrase) : -1;
	if (!phrase || index < 0) return { before: summary, emphasis: "", after: "" };
	return {
		before: summary.slice(0, index),
		emphasis: phrase,
		after: summary.slice(index + phrase.length),
	};
}

function safeLinks(record: ResearchRecordBase, extra: readonly ResearchLinkRecord[] = []): ResearchLink[] {
	const links: ResearchLink[] = [];
	const seen = new Set<string>();
	const candidates: ResearchLinkRecord[] = [...extra, ...toList(record.links)];
	if (record.documentUrl) candidates.push({ label: "Document (PDF)", url: record.documentUrl });

	candidates.forEach((candidate) => {
		const url = getSafeHttpUrl(candidate.url ?? null);
		const label = clean(candidate.label) ?? "Link";
		if (url && !seen.has(url)) {
			seen.add(url);
			links.push({ label, url });
		}
	});
	return links;
}

function orderValue(value: number | null | undefined): number {
	return typeof value === "number" && Number.isFinite(value) ? value : Number.POSITIVE_INFINITY;
}

function sortByOrder<T extends { readonly order?: number | null }>(records: readonly T[] | null | undefined): T[] {
	return toList(records)
		.map((record, index) => ({ record, index }))
		.sort((a, b) => {
			const orderA = orderValue(a.record.order);
			const orderB = orderValue(b.record.order);
			return orderA === orderB ? a.index - b.index : orderA - orderB;
		})
		.map(({ record }) => record);
}

/** Records need an id and a title; a missing description is shown as "[To be filled]". */
function isDisplayable(record: { readonly _id?: unknown; readonly title?: string | null }): boolean {
	return typeof record._id === "string" && clean(record._id) !== undefined && !!clean(record.title);
}

// ---------- Papers ----------

export function isPublished(record: ResearchPaperRecord): boolean {
	return clean(record.publication?.status) === "Published";
}

interface ShownPresentation extends ResearchPresentationRecord {
	readonly conference: string;
}

/** Presentations with a conference name, in their stored order. */
function presentationsOf(record: ResearchPaperRecord): ShownPresentation[] {
	return toList(record.presentations).flatMap((presentation) => {
		const conference = clean(presentation?.conference);
		return presentation && conference ? [{ ...presentation, conference }] : [];
	});
}

/** The publication year (from the full date, or the year alone), never invented. */
export function paperYear(record: ResearchPaperRecord): string | undefined {
	const publication = record.publication;
	if (!publication) return undefined;
	return yearOf(publication.date) ?? validYear(publication.year);
}

export function presentationYear(presentation: ResearchPresentationRecord): string | undefined {
	return yearOf(presentation.date) ?? validYear(presentation.year);
}

/** The publication page, or its DOI link when no page URL is stored. */
export function publicationLink(record: ResearchPaperRecord): ResearchLink | undefined {
	const publication = record.publication;
	if (!publication) return undefined;
	const doi = normaliseDoi(publication.doi);
	const url =
		getSafeHttpUrl(publication.url ?? null) ?? (doi ? getSafeHttpUrl(`https://doi.org/${encodeURI(doi)}`) : null);
	return url ? { label: "View Publication", url } : undefined;
}

function paperStatus(record: ResearchPaperRecord): string {
	const status = clean(record.publication?.status);
	const presentations = presentationsOf(record);
	const presented = presentations.length > 0;
	if (status === "Published") return presented ? "Presented and published" : "Published";
	if (status === "Accepted") return presented ? "Presented; accepted for publication" : "Accepted for publication";
	if (presented) return presentations.map((item) => clean(item.status)).find(Boolean) ?? "Presented";
	return PLACEHOLDERS.journal;
}

/** "IEEE Access, vol. 13, pp. 1-9", or the placeholder when the venue is missing. */
function venueLine(publication: ResearchPublicationRecord): string {
	const venue = clean(publication.venue);
	if (!venue) return PLACEHOLDERS.journal;
	const volume = clean(publication.volume);
	const issue = clean(publication.issue);
	const pages = clean(publication.pages);
	return [
		venue,
		clean(publication.series),
		volume ? `vol. ${volume}` : undefined,
		issue ? `no. ${issue}` : undefined,
		pages ? `pp. ${pages}` : undefined,
	]
		.filter(Boolean)
		.join(", ");
}

/** "Published", "Presented", "Published · Presented", or the placeholder when neither is recorded. */
function shortPaperStatus(record: ResearchPaperRecord): string {
	const parts = [clean(record.publication?.status), presentationsOf(record).length > 0 ? "Presented" : undefined];
	return parts.filter(Boolean).join(" · ") || PLACEHOLDERS.journal;
}

function publicationKind(publication: ResearchPublicationRecord): PublicationKind {
	const stored = PUBLICATION_KINDS.find((kind) => kind === clean(publication.kind));
	const isBook = !!clean(publication.series) || cleanList(publication.editors).length > 0;
	return stored ?? (isBook ? "chapter" : "article");
}

/** The details a citation is written from. Nothing is filled in: a missing detail stays missing. */
function citationSource(
	record: ResearchPaperRecord,
	contributors: readonly ResearchContributorRecord[]
): CitationSource {
	const byline = cleanList(record.authors);
	const names = byline.length > 0 ? byline : cleanList(record.teamContributors);
	const publication = clean(record.publication?.status) ? record.publication : undefined;
	const presentation = presentationsOf(record)[0] as ShownPresentation | undefined;
	return {
		title: stripFinalStop(clean(record.title) ?? ""),
		authors: names.map((name) => structuredName(name, contributors)),
		publication: publication
			? {
					kind: publicationKind(publication),
					accepted: clean(publication.status) !== "Published",
					venue: clean(publication.venue),
					series: clean(publication.series),
					volume: clean(publication.volume),
					issue: clean(publication.issue),
					pages: clean(publication.pages),
					publisher: clean(publication.publisher),
					place: clean(publication.place),
					editors: cleanList(publication.editors).map((name) => structuredName(name, contributors)),
					year: paperYear(record),
					doi: normaliseDoi(publication.doi),
			  }
			: undefined,
		presentation: presentation
			? { conference: presentation.conference, year: presentationYear(presentation) }
			: undefined,
	};
}

function presentationLine(presentation: ShownPresentation): string {
	const when = formatResearchDate(presentation.date) ?? validYear(presentation.year);
	return `${presentation.conference}${when ? `, ${when}` : ""}`;
}

/** Publication and conference details of a paper; a detail that is not known is left out. */
export function buildPaperFacts(record: ResearchPaperRecord): ResearchFact[] {
	const publication = record.publication;
	const facts: ResearchFact[] = [];
	if (publication && clean(publication.status)) {
		facts.push({ label: "Published in", value: venueLine(publication) });
		const publisher = clean(publication.publisher);
		if (publisher) facts.push({ label: "Publisher", value: publisher });
		const date = formatResearchDate(publication.date) ?? validYear(publication.year);
		if (date) facts.push({ label: "Date", value: date });
		const doi = normaliseDoi(publication.doi);
		const url = doi ? getSafeHttpUrl(`https://doi.org/${encodeURI(doi)}`) : null;
		if (doi) facts.push({ label: "DOI", value: doi, ...(url ? { url } : {}) });
	}
	presentationsOf(record).forEach((presentation) =>
		facts.push({ label: "Presented at", value: presentationLine(presentation) })
	);
	facts.push({ label: "Status", value: paperStatus(record) });
	return facts;
}

export function buildPaperReference(record: ResearchPaperRecord): ResearchReference {
	const authors = cleanList(record.authors);
	const team = cleanList(record.teamContributors);
	const publication = record.publication;
	const details: string[] = [];

	if (publication && clean(publication.status)) {
		details.push(venueLine(publication));
		const date = formatResearchDate(publication.date) ?? validYear(publication.year);
		const imprint = [clean(publication.publisher), date].filter(Boolean).join(", ");
		if (imprint) details.push(imprint);
		const doi = normaliseDoi(publication.doi);
		if (doi) details.push(`DOI: ${doi}`);
	}

	presentationsOf(record).forEach((presentation) => {
		details.push(`Presented at ${presentationLine(presentation)}`);
	});
	details.push(`Status: ${paperStatus(record)}`);

	const link = publicationLink(record);
	return {
		contributors:
			authors.length > 0 ? authors.join(", ") : team.length > 0 ? team.join(", ") : PLACEHOLDERS.authors,
		title: stripFinalStop(clean(record.title) ?? ""),
		details,
		links: safeLinks(record, link ? [link] : []),
	};
}

// ---------- Patents (unchanged apart from figure labels) ----------

export function patentCategory(record: PatentRecord): PatentCategory | undefined {
	const category = clean(record.category);
	return PATENT_CATEGORIES.find((value) => value === category);
}

/** "Published YYYY" or "Filed YYYY" from the date that belongs to the patent's section; never invented. */
export function patentYear(record: PatentRecord): string | undefined {
	const category = patentCategory(record);
	if (category === "published") {
		const published = yearOf(record.publicationDate);
		return published ? `Published ${published}` : undefined;
	}
	const filed = yearOf(record.filingDate);
	return category === "filed" && filed ? `Filed ${filed}` : undefined;
}

/** Number, status and dates of a patent; an unknown date is left out, an unknown number or status is marked. */
export function buildPatentFacts(record: PatentRecord): ResearchFact[] {
	const category = patentCategory(record);
	const status =
		clean(record.status) ?? (category === "published" ? "Published" : category === "filed" ? "Filed" : undefined);
	const filingDate = formatResearchDate(record.filingDate);
	const publicationDate = formatResearchDate(record.publicationDate);
	return [
		{
			label: category === "published" ? "Patent No." : "Application No.",
			value: clean(record.number) ?? PLACEHOLDERS.patent,
		},
		{ label: "Status", value: status ?? PLACEHOLDERS.patent },
		...(filingDate ? [{ label: "Filing date", value: filingDate }] : []),
		...(publicationDate ? [{ label: "Publication date", value: publicationDate }] : []),
	];
}

export function buildPatentReference(record: PatentRecord): ResearchReference {
	const inventors = cleanList(record.inventors);
	const details = buildPatentFacts(record).map(({ label, value }) =>
		label.endsWith("No.") ? `${label} ${value}` : `${label}: ${value}`
	);

	return {
		contributors: inventors.length > 0 ? inventors.join(", ") : PLACEHOLDERS.inventors,
		title: stripFinalStop(clean(record.title) ?? ""),
		details,
		links: safeLinks(record, record.officialUrl ? [{ label: "Official record", url: record.officialUrl }] : []),
	};
}

// ---------- Figures ----------

/** Site-relative paths (local fallback files) or http(s) URLs only. */
function safeImageSrc(value: string | null | undefined): string | undefined {
	const raw = clean(value);
	if (!raw) return undefined;
	if (/^\/(?!\/)[A-Za-z0-9/._-]+$/.test(raw)) return raw;
	return getSafeHttpUrl(raw) ?? undefined;
}

/** Sanity's image CDN resizes on request; local files are served as they are. */
function sizedSrc(src: string, width: number): string {
	if (!src.startsWith("https://cdn.sanity.io/") || src.includes("?")) return src;
	return `${src}?w=${width}&fit=max&auto=format`;
}

function positiveSize(value: number | null | undefined): number | undefined {
	return typeof value === "number" && Number.isFinite(value) && value > 0 ? Math.round(value) : undefined;
}

/** A figure needs a safe source and its pixel size (so it can keep its aspect ratio); otherwise none is shown. */
function toFigure(
	image: ResearchImageRecord | null | undefined,
	number: number,
	label: string,
	key: string,
	fallbackTitle: string
): ResearchFigure | undefined {
	if (!image) return undefined;
	const src = safeImageSrc(image.url);
	const width = positiveSize(image.width);
	const height = positiveSize(image.height);
	if (!src || !width || !height) return undefined;
	const caption = stripFinalStop(clean(image.caption) ?? fallbackTitle);
	return {
		key,
		number,
		label,
		src: sizedSrc(src, 1200),
		viewerSrc: sizedSrc(src, 2400),
		width,
		height,
		alt: clean(image.alt) ?? `Illustration for ${fallbackTitle}`,
		caption,
	};
}

export function buildFigure(record: PatentRecord, number: number): ResearchFigure | undefined {
	return toFigure(
		record.illustration,
		number,
		`Fig. ${number}`,
		`figure-${toAnchorSlug(record._id)}`,
		clean(record.title) ?? ""
	);
}

/** A project's images as one figure: "Fig. n" for a single image, "Fig. n(a)", "Fig. n(b)" for several. */
export function buildProjectFigures(record: ResearchProjectRecord, number: number): ResearchFigure[] {
	const title = clean(record.title) ?? "";
	const slug = toAnchorSlug(record._id);
	const usable = toList(record.images).filter(
		(image): image is ResearchImageRecord =>
			!!image && !!safeImageSrc(image.url) && !!positiveSize(image.width) && !!positiveSize(image.height)
	);
	return usable
		.map((image, index) => {
			const label = usable.length > 1 ? `Fig. ${number}(${String.fromCharCode(97 + index)})` : `Fig. ${number}`;
			return toFigure(image, number, label, `figure-${slug}-${index + 1}`, title);
		})
		.filter((figure): figure is ResearchFigure => figure !== undefined);
}

// ---------- Assembly ----------

function summaryOf(record: ResearchRecordBase): {
	summary: SummaryParts;
	annotated: AnnotatedText;
	hasSummary: boolean;
} {
	// Descriptions never carry citation numbers; strip one if an editor typed it anyway.
	const summary = (clean(record.summary) ?? "").replace(/\s*\[\d+\]\s*(?=\.?$)/, "");
	return summary.length > 0
		? {
				summary: splitSummary(summary, record.highlight),
				annotated: annotate(summary, record.annotations),
				hasSummary: true,
		  }
		: {
				summary: { before: PLACEHOLDERS.description, emphasis: "", after: "" },
				annotated: annotate(PLACEHOLDERS.description, null),
				hasSummary: false,
		  };
}

/** Technical notes with text, or the plain achievements when a project has none. */
function technicalNotesOf(record: ResearchProjectRecord): ResearchTechnicalNote[] {
	const notes = toList(record.technicalNotes).flatMap((note, index) => {
		const text = clean(note?.text);
		return text ? [{ key: clean(note?._key) ?? String(index), title: clean(note?.title), text }] : [];
	});
	return notes.length > 0
		? notes
		: cleanList(record.achievements).map((text, index) => ({ key: `achievement-${index}`, text }));
}

function patentEntry(
	record: PatentRecord,
	number: number,
	category: PatentCategory,
	figure: ResearchFigure | undefined,
	people: readonly ResearchPerson[]
): ResearchEntry {
	const slug = toAnchorSlug(record._id);
	return {
		id: record._id,
		key: slug,
		slug: toAnchorSlug(clean(record.number) ?? record._id),
		kind: "patent",
		number,
		referenceAnchor: `ref-${slug}`,
		citationAnchor: `cite-${slug}`,
		title: clean(record.title) ?? "",
		...summaryOf(record),
		year: patentYear(record),
		category,
		status: clean(record.status) ?? (category === "published" ? "Published" : "Filed"),
		people,
		teamPeople: [],
		figure,
		facts: buildPatentFacts(record),
		reference: buildPatentReference(record),
	};
}

/**
 * Orders every collection, drops records that cannot be shown (no id or title, a patent without a valid
 * section, a paper that is neither published nor presented) and numbers the rest in one sequence: published
 * papers, then papers presented at conferences (a paper already listed keeps its number), then published
 * patents, then filed patents. Project figures are numbered first, then patent figures.
 */
export function buildResearchContent(
	papers: readonly ResearchPaperRecord[] | null | undefined,
	patents: readonly PatentRecord[] | null | undefined,
	projects: readonly ResearchProjectRecord[] | null | undefined = [],
	contributors: readonly ResearchContributorRecord[] | null | undefined = []
): ResearchContent {
	const contributorRecords = toList(contributors);
	const peopleIndex = buildPeopleIndex(contributorRecords);
	let number = 0;
	let figureNumber = 0;

	const projectRecords = sortByOrder(projects).filter(isDisplayable);
	const projectFigures = projectRecords.map((record) => {
		const figures = buildProjectFigures(record, figureNumber + 1);
		if (figures.length > 0) figureNumber += 1;
		return figures;
	});

	// Papers: each record is numbered once, where it first appears.
	const shownPapers = sortByOrder(papers).filter(isDisplayable);
	const paperNumbers = new Map<string, number>();
	const listings = new Map<string, number>();
	const paperReferences: ResearchEntry[] = [];

	const paperEntry = (
		record: ResearchPaperRecord,
		key: string,
		year: string | undefined,
		context: string | undefined
	): ResearchEntry => {
		const slug = toAnchorSlug(record._id);
		const known = paperNumbers.get(record._id);
		const citation = known ?? ++number;
		const listing = (listings.get(record._id) ?? 0) + 1;
		listings.set(record._id, listing);
		const byline = peopleOf(cleanList(record.authors), peopleIndex);
		const team = peopleOf(cleanList(record.teamContributors), peopleIndex);
		const teamDiffers =
			byline.length > 0 &&
			(team.length !== byline.length || team.some(({ id }) => !byline.some((person) => person.id === id)));
		const entry: ResearchEntry = {
			id: record._id,
			key,
			slug: toAnchorSlug(clean(record.slug) ?? record._id),
			kind: "paper",
			number: citation,
			referenceAnchor: `ref-${slug}`,
			citationAnchor: listing === 1 ? `cite-${slug}` : `cite-${slug}-${listing}`,
			title: clean(record.title) ?? "",
			...summaryOf(record),
			year,
			context,
			publicationLink: publicationLink(record),
			status: shortPaperStatus(record),
			people: byline.length > 0 ? byline : team,
			teamPeople: teamDiffers ? team : [],
			citation: citationSource(record, contributorRecords),
			facts: buildPaperFacts(record),
			reference: buildPaperReference(record),
		};
		if (known === undefined) {
			paperNumbers.set(record._id, citation);
			paperReferences.push(entry);
		}
		return entry;
	};

	const publishedPapers = shownPapers
		.filter(isPublished)
		.map((record) =>
			paperEntry(record, toAnchorSlug(record._id), paperYear(record), clean(record.publication?.venue))
		);

	const conferencePapers = shownPapers
		.flatMap((record, paperIndex) =>
			presentationsOf(record).map((presentation, index) => ({ record, presentation, paperIndex, index }))
		)
		.sort(
			(a, b) =>
				orderValue(a.presentation.order) - orderValue(b.presentation.order) ||
				a.paperIndex - b.paperIndex ||
				a.index - b.index
		)
		.map(({ record, presentation, index }) =>
			paperEntry(
				record,
				`${toAnchorSlug(record._id)}-presented-${toAnchorSlug(clean(presentation._key) ?? String(index + 1))}`,
				presentationYear(presentation),
				`presented at ${presentation.conference}`
			)
		);

	const shownPatents = sortByOrder(patents).filter(isDisplayable);
	const patentEntries = (category: PatentCategory): ResearchEntry[] =>
		shownPatents
			.filter((record) => patentCategory(record) === category)
			.map((record) => {
				const citation = ++number;
				const figure = buildFigure(record, figureNumber + 1);
				if (figure) figureNumber += 1;
				return patentEntry(
					record,
					citation,
					category,
					figure,
					peopleOf(cleanList(record.inventors), peopleIndex)
				);
			});
	const publishedPatents = patentEntries("published");
	const filedPatents = patentEntries("filed");

	const projectEntries: ResearchProjectEntry[] = projectRecords.map((record, index) => {
		const summary = clean(record.summary);
		const related = cleanList(record.relatedPapers)
			.filter((id, position, all) => all.indexOf(id) === position)
			.map((id) => paperReferences.find((entry) => entry.id === id))
			.filter((entry): entry is ResearchEntry => entry !== undefined)
			.map((entry) => ({ number: entry.number, referenceAnchor: entry.referenceAnchor, title: entry.title }))
			.sort((a, b) => a.number - b.number);
		return {
			id: record._id,
			key: toAnchorSlug(record._id),
			slug: toAnchorSlug(clean(record.slug) ?? record._id),
			title: clean(record.title) ?? "",
			summary: summary ?? PLACEHOLDERS.description,
			annotated: annotate(summary ?? PLACEHOLDERS.description, summary ? record.annotations : null),
			hasSummary: summary !== undefined,
			notes: technicalNotesOf(record),
			figures: projectFigures[index],
			related,
		};
	});

	const referenceGroups: ReferenceGroup[] = [
		{ id: "papers" as const, label: "Research Papers", entries: paperReferences },
		{ id: "published" as const, label: PATENT_CATEGORY_LABELS.published, entries: publishedPatents },
		{ id: "filed" as const, label: PATENT_CATEGORY_LABELS.filed, entries: filedPatents },
	].filter((group) => group.entries.length > 0);

	return {
		projects: projectEntries,
		publishedPapers,
		conferencePapers,
		publishedPatents,
		filedPatents,
		references: [...paperReferences, ...publishedPatents, ...filedPatents],
		referenceGroups,
	};
}

/** "[1]–[10]" for a reference group, or "[11]" when it holds one entry. */
export function citationRange(entries: readonly ResearchEntry[]): string {
	if (entries.length === 0) return "";
	const first = entries[0].number;
	const last = entries[entries.length - 1].number;
	return first === last ? `[${first}]` : `[${first}]–[${last}]`;
}
