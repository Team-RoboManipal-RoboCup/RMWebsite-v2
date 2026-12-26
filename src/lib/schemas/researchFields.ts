import type { Rule, ValidationContext } from "sanity";

/**
 * Fields shared by the `researchPaper`, `patent` and `researchProject` document types shown on /research.
 * Citation numbers are never stored: the page derives them from the display order.
 */

export const researchTitleField = {
	title: "Title",
	name: "title",
	type: "string",
	description:
		"Full title of the paper, as published or presented. Shown as the entry heading and in the reference list.",
	validation: (rule: Rule): Rule => rule.required().max(240),
};

const SUMMARY_DESCRIPTION =
	"Short overview of the contribution (two to four sentences). Do not type a citation number such as [1]: the page adds it automatically.";

function withoutTrailingCitation(rule: Rule): Rule {
	return rule
		.max(900)
		.custom((value: unknown) =>
			typeof value === "string" && /\[\d+\]\s*\.?\s*$/.test(value.trim())
				? "Remove the trailing citation number; it is generated from the display order."
				: true
		);
}

/** The summary may be completed later; until then the page shows "[To be filled]". */
export const researchSummaryField = {
	title: "Summary",
	name: "summary",
	type: "text",
	rows: 5,
	description: `${SUMMARY_DESCRIPTION} Leave empty if it has not been written yet; the page then shows [To be filled].`,
	validation: (rule: Rule): Rule => withoutTrailingCitation(rule),
};

export const researchHighlightField = {
	title: "Bold contribution phrase",
	name: "highlight",
	type: "string",
	description:
		"Optional. A short phrase copied exactly from the summary (for example: consistent measurement depth) that states the contribution or result. Kept with the record; the current page layout sets the whole summary in regular weight.",
	validation: (rule: Rule): Rule =>
		rule.max(80).custom((value: unknown, context: ValidationContext) => {
			if (typeof value !== "string" || value.trim() === "") return true;
			const summary = (context.document as { summary?: unknown } | undefined)?.summary;
			return typeof summary === "string" && summary.includes(value.trim())
				? true
				: "Copy the phrase exactly as it appears in the summary.";
		}),
};

/** Margin notes. Each belongs to the document it is entered on; numbers follow the text and are not stored. */
export const researchAnnotationsField = {
	title: "Margin notes",
	name: "annotations",
	type: "array",
	description:
		"Optional, and best kept to one or two per entry. Each explains a technical term in the description for a general reader. The page marks the term with a small number, in the order the terms appear in the text; these numbers have nothing to do with citation numbers such as [1].",
	of: [
		{
			type: "object",
			name: "researchAnnotation",
			title: "Margin note",
			fields: [
				{
					title: "Technical term",
					name: "term",
					type: "string",
					description: "Copied exactly from the description, for example: computer vision.",
					validation: (rule: Rule): Rule =>
						rule
							.required()
							.max(60)
							.custom((value: unknown, context: ValidationContext) => {
								if (typeof value !== "string" || value.trim() === "") return true;
								const summary = (context.document as { summary?: unknown } | undefined)?.summary;
								return typeof summary === "string" && summary.includes(value.trim())
									? true
									: "This term is not in the description, so its note will not be shown.";
							}),
				},
				{
					title: "Explanation",
					name: "explanation",
					type: "text",
					rows: 3,
					description: "One or two short sentences in plain language.",
					validation: (rule: Rule): Rule => rule.required().max(240),
				},
			],
			preview: { select: { title: "term", subtitle: "explanation" } },
		},
	],
};

export const researchVisibilityField = {
	title: "Show on Research page",
	name: "showOnResearchPage",
	type: "boolean",
	description:
		"Only work intended for public display belongs on /research. Switch off to keep this record out of the page, its counts and its references.",
	initialValue: true,
};

export const researchLinksField = {
	title: "Links",
	name: "links",
	type: "array",
	description:
		"Optional public links such as the publisher page, preprint, manuscript or patent office record. Leave empty until a real URL exists.",
	of: [
		{
			type: "object",
			name: "researchLink",
			title: "Link",
			fields: [
				{
					title: "Label",
					name: "label",
					type: "string",
					description: "Short link text, e.g. Publisher page, Preprint, Patent record.",
					validation: (rule: Rule): Rule => rule.required().max(40),
				},
				{
					title: "URL",
					name: "url",
					type: "url",
					validation: (rule: Rule): Rule => rule.required().uri({ scheme: ["http", "https"] }),
				},
			],
		},
	],
};

export const researchDocumentField = {
	title: "Document",
	name: "document",
	type: "file",
	description:
		"Optional PDF (accepted manuscript, poster or public filing). Only upload documents cleared for release.",
	options: {
		accept: "application/pdf",
	},
};

export const researchOrderField = {
	title: "Display order",
	name: "order",
	type: "number",
	description:
		"Lower numbers appear first in this record's section. Citation numbers follow the page order automatically.",
	validation: (rule: Rule): Rule => rule.integer().min(0),
};

export const researchOrderings = [
	{
		title: "Display order",
		name: "displayOrder",
		by: [
			{ field: "order", direction: "asc" },
			{ field: "_createdAt", direction: "asc" },
		],
	},
];

export const researchSlugField = {
	title: "Slug",
	name: "slug",
	type: "slug",
	description:
		"Short web-safe name, generated from the title. It appears in this entry's address on /research, so links already shared stop opening this entry if it changes.",
	options: { source: "title", maxLength: 96 },
	validation: (rule: Rule): Rule => rule.required(),
};

export const researchInternalNoteField = {
	title: "Internal note",
	name: "internalNote",
	type: "text",
	rows: 2,
	description: "For editors only, never shown on the website, e.g. a detail waiting for confirmation.",
};
