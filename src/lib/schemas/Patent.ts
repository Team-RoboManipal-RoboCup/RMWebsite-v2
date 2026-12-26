import type { ReactNode } from "react";
import type { Rule, ValidationContext } from "sanity";

import { PATENT_CATEGORIES, PATENT_CATEGORY_LABELS, type PatentCategory } from "../research";
import { apiVersion } from "../sanity/env";
import {
	researchAnnotationsField,
	researchDocumentField,
	researchHighlightField,
	researchOrderField,
	researchOrderings,
	researchSummaryField,
	researchVisibilityField,
} from "./researchFields";

/** Other patent documents (published or draft) that already use this number. */
async function duplicateNumber(value: unknown, context: ValidationContext): Promise<string | true> {
	if (typeof value !== "string" || value.trim() === "") return true;
	const id = context.document?._id.replace(/^drafts\./, "");
	if (!id) return true;
	const count = await context
		.getClient({ apiVersion })
		.fetch<number>(`count(*[_type == "patent" && number == $number && !(_id in [$id, $draft])])`, {
			number: value.trim(),
			id,
			draft: `drafts.${id}`,
		});
	return count > 0
		? "Another patent already uses this number. Edit that record instead (for example, change its section) rather than creating a duplicate."
		: true;
}

export default {
	title: "Patent",
	name: "patent",
	type: "document",
	description:
		"One patent or patent application on /research, listed under Published Patents or Filed Patents. One record per patent, never one per inventor. Only enter numbers, statuses and dates that appear on the official record.",
	fields: [
		researchVisibilityField,
		{
			title: "Section",
			name: "category",
			type: "string",
			description:
				"Which list the patent appears in. To move a filed patent to Published Patents, change this on the same record: its citation number and reference move with it.",
			options: {
				list: PATENT_CATEGORIES.map((value) => ({ title: PATENT_CATEGORY_LABELS[value], value })),
				layout: "radio",
			},
			initialValue: "filed",
			validation: (rule: Rule): Rule => rule.required(),
		},
		{
			title: "Title",
			name: "title",
			type: "string",
			description: "Official title of the invention, as on the filing.",
			validation: (rule: Rule): Rule => rule.required().max(220),
		},
		researchSummaryField,
		researchHighlightField,
		researchAnnotationsField,
		{
			title: "Inventors",
			name: "inventors",
			type: "array",
			of: [{ type: "string" }],
			description:
				"Every inventor as credited, in the order on the filing (drag to reorder). If someone is credited under different spellings, add a Research Contributor record so their entries are listed together. Leave empty if not yet confirmed; the reference then shows [To be filled]. Never type a placeholder here.",
		},
		{
			title: "Patent or application number",
			name: "number",
			type: "string",
			description:
				"Exactly as issued, kept as text so formats such as 462752-001 survive. Shown as Patent No. under Published Patents and Application No. under Filed Patents. Each number may be used by one record only.",
			validation: (rule: Rule): Rule =>
				rule
					.required()
					.max(40)
					.regex(/^[A-Za-z0-9][A-Za-z0-9/.\- ]*$/, { name: "patent number" })
					.custom(duplicateNumber),
		},
		{
			title: "Detailed status",
			name: "status",
			type: "string",
			description:
				"As on the official record, for example Filed or CS Filed. Leave empty to show the section name (Published or Filed). Never enter Granted unless the grant is confirmed.",
			validation: (rule: Rule): Rule => rule.max(40),
		},
		{
			title: "Filing date",
			name: "filingDate",
			type: "date",
			description: 'Shown in the reference, and as "Filed YYYY" beside the title under Filed Patents.',
		},
		{
			title: "Publication date",
			name: "publicationDate",
			type: "date",
			description: 'Shown in the reference, and as "Published YYYY" beside the title under Published Patents.',
		},
		{
			title: "Illustration",
			name: "illustration",
			type: "image",
			description:
				"Optional technical figure shown under the description when the entry is opened. Upload the diagram itself, not a poster; it is never cropped. Leave empty if there is none.",
			fields: [
				{
					title: "Caption",
					name: "caption",
					type: "string",
					description:
						'Short figure caption, e.g. "Voltage scaling, optical isolation and calibration diagram."',
					validation: (rule: Rule): Rule => rule.max(160),
				},
				{
					title: "Alternative text",
					name: "alt",
					type: "string",
					description: "What the figure shows, for people who cannot see it.",
					validation: (rule: Rule): Rule => rule.required().max(400),
				},
			],
		},
		{
			title: "Official document URL",
			name: "documentUrl",
			type: "url",
			description:
				"Optional link to the patent office record or published document. Leave empty until a real URL exists.",
			validation: (rule: Rule): Rule => rule.uri({ scheme: ["http", "https"] }),
		},
		researchDocumentField,
		{
			title: "Internal note",
			name: "internalNote",
			type: "text",
			rows: 2,
			description: "For editors only, never shown on the website, e.g. a detail waiting for confirmation.",
		},
		{
			...researchOrderField,
			description:
				"Lower numbers appear first within the patent's section. Citation numbers follow automatically.",
		},
	],
	orderings: researchOrderings,
	preview: {
		select: { title: "title", number: "number", category: "category", media: "illustration" },
		prepare(selection: { title?: string; number?: string; category?: PatentCategory; media?: ReactNode }): {
			title?: string;
			subtitle: string;
			media?: ReactNode;
		} {
			const section = selection.category ? PATENT_CATEGORY_LABELS[selection.category] : "No section";
			return {
				title: selection.title,
				subtitle: [section, selection.number].filter(Boolean).join(" · "),
				media: selection.media,
			};
		},
	},
};
