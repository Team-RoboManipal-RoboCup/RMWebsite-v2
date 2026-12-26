import type { StructuredName } from "./researchPeople";

/**
 * Citation formats for the Cite dialog, written only from recorded bibliographic details. A detail that is not
 * known is left out of the citation and named in `missing`, so an incomplete citation says that it is one.
 */

export interface CitationPublication {
	readonly kind: "article" | "chapter";
	/** Accepted but not yet published. */
	readonly accepted: boolean;
	readonly venue?: string;
	readonly series?: string;
	readonly volume?: string;
	readonly issue?: string;
	readonly pages?: string;
	readonly publisher?: string;
	readonly place?: string;
	readonly editors: readonly StructuredName[];
	readonly year?: string;
	readonly doi?: string;
}

export interface CitationSource {
	readonly title: string;
	readonly authors: readonly StructuredName[];
	readonly publication?: CitationPublication;
	/** The first conference presentation; cited when the paper is not published. */
	readonly presentation?: { readonly conference: string; readonly year?: string };
}

export const CITATION_FORMATS = ["IEEE", "APA", "BibTeX", "DOI"] as const;
export type CitationFormat = (typeof CITATION_FORMATS)[number];

export interface CitationOutput {
	readonly format: CitationFormat;
	readonly text: string;
}

/** "Vaishnavi M." becomes "V. M."; hyphenated names keep the hyphen. */
function initials(given: string): string {
	return given
		.split(" ")
		.filter(Boolean)
		.map((word) =>
			word
				.split("-")
				.filter(Boolean)
				.map((part) => `${part[0].toUpperCase()}.`)
				.join("-")
		)
		.join(" ");
}

/** "A", "A and B" or "A, B, and C"; APA also puts a comma between two authors ("A, & B"), but not two editors. */
function joinNames(names: readonly string[], conjunction: "and" | "&", commaForTwo = false): string {
	if (names.length < 2) return names[0] ?? "";
	const comma = names.length > 2 || commaForTwo ? "," : "";
	return `${names.slice(0, -1).join(", ")}${comma} ${conjunction} ${names[names.length - 1]}`;
}

const initialsFirst = ({ family, given }: StructuredName): string =>
	[initials(given), family].filter(Boolean).join(" ");
const familyFirst = ({ family, given }: StructuredName): string => [family, initials(given)].filter(Boolean).join(", ");

/** Adds the closing full stop unless the text already ends with one. */
function sentence(value: string): string {
	return /[.?!]”?$/.test(value) ? value : `${value}.`;
}

function pageLabel(pages: string): string {
	return /[-–,]/.test(pages) ? "pp." : "p.";
}

function ieee({ title, authors, publication, presentation }: CitationSource): string {
	const lead = authors.length > 0 ? `${joinNames(authors.map(initialsFirst), "and")}, ` : "";
	const quoted = `${lead}“${title},”`;
	if (!publication) {
		const event = presentation ? ` presented at ${presentation.conference}` : "";
		return sentence(`${quoted}${event}${presentation?.year ? `, ${presentation.year}` : ""}`.replace(/,”$/, ".”"));
	}
	const { venue, volume, issue, pages, year, doi, editors, series, place, publisher } = publication;
	const pageText = pages ? `${pageLabel(pages)} ${pages}` : undefined;
	const doiText = doi ? `doi: ${doi}` : undefined;
	const forthcoming = publication.accepted ? "to be published" : undefined;
	if (publication.kind === "article") {
		const parts = [
			venue,
			volume && `vol. ${volume}`,
			issue && `no. ${issue}`,
			pageText,
			year,
			forthcoming,
			doiText,
		];
		return sentence(`${quoted} ${parts.filter(Boolean).join(", ")}`);
	}
	const editorText =
		editors.length > 0
			? `${joinNames(editors.map(initialsFirst), "and")}, ${editors.length > 1 ? "Eds." : "Ed."}`
			: undefined;
	const book = [venue, editorText, series && `in ${series}`, volume && `vol. ${volume}`].filter(Boolean).join(", ");
	const imprint = [place, publisher].filter(Boolean).join(": ");
	const tail = [imprint, year, forthcoming, pageText, doiText].filter(Boolean).join(", ");
	return sentence(`${quoted} in ${[book, tail].filter(Boolean).join(". ")}`.replace(/\.\. /g, ". "));
}

function apa({ title, authors, publication, presentation }: CitationSource): string {
	const lead = joinNames(authors.map(familyFirst), "&", true);
	const year = publication ? (publication.accepted ? "in press" : publication.year) : presentation?.year;
	const opening = `${lead ? `${lead} ` : ""}(${year ?? "n.d."}).`;
	if (!publication) {
		const event = presentation ? ` [Paper presentation]. ${presentation.conference}` : "";
		return `${opening} ${sentence(`${title}${event}`)}`;
	}
	const { venue, volume, issue, pages, doi, editors, publisher } = publication;
	const link = doi ? ` https://doi.org/${doi}` : "";
	if (publication.kind === "article") {
		const numbers = volume ? `${volume}${issue ? `(${issue})` : ""}` : undefined;
		const journal = [venue, numbers, pages].filter(Boolean).join(", ");
		return `${opening} ${sentence(title)}${journal ? ` ${sentence(journal)}` : ""}${link}`;
	}
	const editorText =
		editors.length > 0
			? `${joinNames(editors.map(initialsFirst), "&")} (${editors.length > 1 ? "Eds." : "Ed."}), `
			: "";
	const book = `In ${editorText}${venue ?? ""}${pages ? ` (${pageLabel(pages)} ${pages})` : ""}`;
	return `${opening} ${sentence(title)} ${sentence(book)}${publisher ? ` ${sentence(publisher)}` : ""}${link}`;
}

/** Escapes the characters LaTeX treats as commands, and writes typographic dashes and quotes its way. */
function latex(value: string): string {
	return value
		.replace(/[\\{}]/g, (character) => (character === "\\" ? "\\textbackslash " : `\\${character}`))
		.replace(/[&%$#_]/g, "\\$&")
		.replace(/~/g, "\\textasciitilde ")
		.replace(/\^/g, "\\textasciicircum ")
		.replace(/–/g, "--")
		.replace(/—/g, "---")
		.replace(/“/g, "``")
		.replace(/”/g, "''")
		.replace(/[‘]/g, "`")
		.replace(/[’]/g, "'");
}

const plainLetters = (value: string): string =>
	value
		.normalize("NFD")
		.replace(/[^A-Za-z0-9]/g, "")
		.toLowerCase();

const MINOR_WORDS = new Set(["a", "an", "the", "on", "of", "for", "and", "in", "to"]);

function bibtex({ title, authors, publication, presentation }: CitationSource): string {
	const names = (list: readonly StructuredName[]): string =>
		list.map(({ family, given }) => latex(given ? `${family}, ${given}` : family)).join(" and ");
	const year = publication ? publication.year : presentation?.year;
	const type = !publication ? "misc" : publication.kind === "article" ? "article" : "inproceedings";
	const fields: [string, string | undefined][] = [
		["author", names(authors)],
		// The inner braces keep the title's capitals, whatever the bibliography style.
		["title", `{${latex(title)}}`],
	];
	if (!publication) {
		fields.push([
			"howpublished",
			presentation ? `Paper presented at ${latex(presentation.conference)}` : undefined,
		]);
	} else {
		const { venue, series, volume, issue, pages, publisher, place, editors } = publication;
		const article = publication.kind === "article";
		fields.push(
			[article ? "journal" : "booktitle", venue && latex(venue)],
			["editor", names(editors)],
			["series", series && latex(series)],
			["volume", volume && latex(volume)],
			["number", issue && latex(issue)],
			["pages", pages && latex(pages).replace(/(\d)\s*-\s*(?=\d)/g, "$1--")],
			["publisher", publisher && !article ? latex(publisher) : undefined],
			["address", place && latex(place)],
			["note", publication.accepted ? "To be published" : undefined]
		);
	}
	fields.push(["year", year], ["doi", publication?.doi]);
	const firstWord = title.split(/\s+/).find((word) => !MINOR_WORDS.has(word.toLowerCase())) ?? "paper";
	const key = `${plainLetters(authors[0]?.family ?? "") || "robomanipal"}${year ?? "nd"}${plainLetters(
		firstWord.split(/[-–:]/)[0]
	)}`;
	const body = fields
		.filter((field): field is [string, string] => !!field[1])
		.map(([name, value]) => `  ${name} = {${value}}`)
		.join(",\n");
	return `@${type}{${key},\n${body}\n}`;
}

/** Every format this paper can be cited in; DOI only when a valid one is recorded. */
export function formatCitations(source: CitationSource): CitationOutput[] {
	const outputs: CitationOutput[] = [
		{ format: "IEEE", text: ieee(source) },
		{ format: "APA", text: apa(source) },
		{ format: "BibTeX", text: bibtex(source) },
	];
	const doi = source.publication?.doi;
	return doi ? [...outputs, { format: "DOI", text: doi }] : outputs;
}

/** The bibliographic details a complete citation would still need, in plain words. */
export function missingDetails({ authors, publication, presentation }: CitationSource): string[] {
	const wanted: [string, unknown][] = publication
		? [
				["authors", authors.length],
				[publication.kind === "article" ? "journal" : "book title", publication.venue],
				["year", publication.accepted || publication.year],
				["pages", publication.accepted || publication.pages],
		  ]
		: [
				["authors", authors.length],
				["conference", presentation?.conference],
				["year", presentation?.year],
		  ];
	return wanted.filter(([, value]) => !value).map(([label]) => label);
}
