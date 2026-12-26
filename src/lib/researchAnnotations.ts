/**
 * Academic margin notes on /research: a technical term in a description carries a small superscript number
 * that opens a short explanation. Numbers follow the order the terms appear in the text and restart for each
 * entry; they are independent of the citation numbers in square brackets.
 */

export interface ResearchAnnotationRecord {
	readonly _key?: string | null;
	/** Copied exactly from the description. */
	readonly term?: string | null;
	readonly explanation?: string | null;
}

export interface AnnotationNote {
	/** 1-based, in reading order. */
	readonly number: number;
	readonly term: string;
	readonly explanation: string;
}

/** A run of the description; `note` marks a term with a margin note. */
export interface AnnotatedPart {
	readonly text: string;
	readonly note?: number;
}

export interface AnnotatedText {
	readonly parts: readonly AnnotatedPart[];
	readonly notes: readonly AnnotationNote[];
}

function trimmed(value: string | null | undefined): string {
	return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
}

function isWordCharacter(value: string | undefined): boolean {
	return value !== undefined && /[\p{L}\p{N}]/u.test(value);
}

/** The first place a term stands on its own, so "arm" is not marked inside "farm". */
function findTerm(text: string, term: string): number {
	for (let at = text.indexOf(term); at >= 0; at = text.indexOf(term, at + 1)) {
		if (!isWordCharacter(text[at - 1]) && !isWordCharacter(text[at + term.length])) return at;
	}
	return -1;
}

/**
 * Marks the first occurrence of each term. A term that is not in the text, has no explanation or overlaps an
 * earlier one is left out, so an edited description never shows a note that points at nothing.
 */
export function annotate(
	text: string,
	annotations: readonly (ResearchAnnotationRecord | null)[] | null | undefined
): AnnotatedText {
	const found = (Array.isArray(annotations) ? (annotations as readonly (ResearchAnnotationRecord | null)[]) : [])
		.map((record) => ({ term: trimmed(record?.term), explanation: trimmed(record?.explanation) }))
		.filter(({ term, explanation }) => term.length > 0 && explanation.length > 0)
		.map((note) => ({ ...note, start: findTerm(text, note.term) }))
		.filter(({ start }) => start >= 0)
		.sort((a, b) => a.start - b.start || b.term.length - a.term.length);

	const parts: AnnotatedPart[] = [];
	const notes: AnnotationNote[] = [];
	let cursor = 0;
	found.forEach(({ term, explanation, start }) => {
		if (start < cursor) return;
		if (start > cursor) parts.push({ text: text.slice(cursor, start) });
		const number = notes.length + 1;
		parts.push({ text: term, note: number });
		notes.push({ number, term, explanation });
		cursor = start + term.length;
	});
	if (cursor < text.length || parts.length === 0) parts.push({ text: text.slice(cursor) });
	return { parts, notes };
}
