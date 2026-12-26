import type { Rule } from "sanity";

import { PAPER_STATUSES } from "../research";
import {
	researchAnnotationsField,
	researchDocumentField,
	researchHighlightField,
	researchInternalNoteField,
	researchLinksField,
	researchOrderField,
	researchOrderings,
	researchSlugField,
	researchSummaryField,
	researchTitleField,
	researchVisibilityField,
} from "./researchFields";

const DOI_PATTERN = /^10\.\d{4,9}\/\S+$/;

function optionalYear(rule: Rule): Rule {
	return rule.integer().min(1900).max(2200);
}

export default {
	title: "Research Paper",
	name: "researchPaper",
	type: "document",
	description:
		"One paper on /research. It is listed under Published Papers when its publication status is Published, and under Papers Presented at Conferences once for each presentation. A paper that was presented and published is one record with both: it keeps one citation number and one reference, and an edit here updates every listing.",
	fields: [
		researchVisibilityField,
		researchTitleField,
		researchSlugField,
		researchSummaryField,
		researchHighlightField,
		researchAnnotationsField,
		{
			title: "Authors",
			name: "authors",
			type: "array",
			of: [{ type: "string" }],
			description:
				"Every author in the order of the publication's byline (drag to reorder), as on the publisher's page. For a paper that is only presented, the authors known so far. Shown under the title and used in citations. Never type a placeholder here.",
		},
		{
			title: "Team contributors",
			name: "teamContributors",
			type: "array",
			of: [{ type: "string" }],
			description:
				"Team RoboManipal members credited on the paper, as the team lists them. Kept separately from the byline: shown as Team contributors when it names different people, and never used in citations once authors are entered.",
		},
		{
			title: "Publication",
			name: "publication",
			type: "object",
			description: "Leave the status empty for a paper that has only been presented.",
			options: { collapsible: true, collapsed: false },
			fields: [
				{
					title: "Publication status",
					name: "status",
					type: "string",
					description:
						"Published lists the paper under Published Papers. Accepted shows only in its reference.",
					options: { list: PAPER_STATUSES.map((value) => ({ title: value, value })), layout: "radio" },
				},
				{
					title: "Kind of publication",
					name: "kind",
					type: "string",
					description:
						"Decides how the paper is cited. When empty, a paper with a book series or editors is cited as a chapter, any other as a journal article.",
					options: {
						list: [
							{ title: "Journal article", value: "article" },
							{ title: "Conference proceedings or book chapter", value: "chapter" },
						],
						layout: "radio",
					},
				},
				{
					title: "Journal or book",
					name: "venue",
					type: "string",
					description: "Journal name, or the book or proceedings title for a chapter, e.g. IEEE Access.",
				},
				{
					title: "Series",
					name: "series",
					type: "string",
					description: "Book series, if any, e.g. Lecture Notes in Electrical Engineering.",
				},
				{
					title: "Editors",
					name: "editors",
					type: "array",
					of: [{ type: "string" }],
					description:
						"Proceedings and books only: the editors in the order of the title page, given names first.",
				},
				{ title: "Publisher", name: "publisher", type: "string" },
				{
					title: "Place of publication",
					name: "place",
					type: "string",
					description: "City of the publisher, used when citing a chapter, e.g. Singapore.",
				},
				{ title: "Volume", name: "volume", type: "string" },
				{ title: "Issue", name: "issue", type: "string", description: "Journal issue number, if any." },
				{ title: "Pages", name: "pages", type: "string", description: "e.g. 291–302" },
				{
					title: "Publication date",
					name: "date",
					type: "date",
					description: "Full date as on the publisher's record. Its year is shown beside the title.",
				},
				{
					title: "Publication year",
					name: "year",
					type: "number",
					description: "Use when the publisher gives only a year. Ignored when a full date is entered.",
					validation: optionalYear,
				},
				{
					title: "DOI",
					name: "doi",
					type: "string",
					description:
						"Digital Object Identifier without the https://doi.org/ prefix, e.g. 10.1109/ACCESS.2025.3619409.",
					validation: (rule: Rule): Rule =>
						rule.custom((value: unknown) =>
							value === undefined || (typeof value === "string" && DOI_PATTERN.test(value.trim()))
								? true
								: "Enter a DOI such as 10.1109/ACCESS.2025.3619409"
						),
				},
				{
					title: "Publication URL",
					name: "url",
					type: "url",
					description: 'The "View Publication" link. Leave empty to link the DOI instead.',
					validation: (rule: Rule): Rule => rule.uri({ scheme: ["http", "https"] }),
				},
			],
		},
		{
			title: "Conference presentations",
			name: "presentations",
			type: "array",
			description:
				"One item per conference where the paper was presented. Each appears under Papers Presented at Conferences.",
			of: [
				{
					type: "object",
					name: "presentation",
					title: "Presentation",
					fields: [
						{
							title: "Conference",
							name: "conference",
							type: "string",
							validation: (rule: Rule): Rule => rule.required().max(160),
						},
						{
							title: "Presentation year",
							name: "year",
							type: "number",
							description: "Leave empty until confirmed.",
							validation: optionalYear,
						},
						{ title: "Presentation date", name: "date", type: "date", description: "Optional." },
						{
							title: "Status",
							name: "status",
							type: "string",
							initialValue: "Presented",
							options: { list: [{ title: "Presented", value: "Presented" }] },
						},
						{
							title: "Display order",
							name: "order",
							type: "number",
							description: "Position under Papers Presented at Conferences. Lower numbers appear first.",
							validation: (rule: Rule): Rule => rule.integer().min(0),
						},
					],
					preview: { select: { title: "conference", subtitle: "year" } },
				},
			],
		},
		researchLinksField,
		researchDocumentField,
		{ ...researchOrderField, description: "Position under Published Papers. Lower numbers appear first." },
		researchInternalNoteField,
	],
	orderings: researchOrderings,
	preview: {
		select: { title: "title", subtitle: "publication.status" },
	},
};
