import type { Rule } from "sanity";

import {
	researchAnnotationsField,
	researchInternalNoteField,
	researchOrderField,
	researchOrderings,
	researchSlugField,
	researchVisibilityField,
} from "./researchFields";

export default {
	title: "Research Project",
	name: "researchProject",
	type: "document",
	description:
		"A prototype or research platform listed under Research Projects on /research. Projects carry no citation number; their images are numbered as figures.",
	fields: [
		researchVisibilityField,
		{
			title: "Project title",
			name: "title",
			type: "string",
			validation: (rule: Rule): Rule => rule.required().max(120),
		},
		researchSlugField,
		{
			title: "Description",
			name: "summary",
			type: "text",
			rows: 5,
			description:
				"What the project is and what it is for. Leave empty if not yet written; the page then shows [To be filled].",
			validation: (rule: Rule): Rule => rule.max(1200),
		},
		researchAnnotationsField,
		{
			title: "Technical notes",
			name: "technicalNotes",
			type: "array",
			description:
				"Short headed paragraphs under the project, ideally three (drag to reorder). Completed work only: do not list future plans or claim trials, approvals or results that have not happened.",
			of: [
				{
					type: "object",
					name: "technicalNote",
					title: "Technical note",
					fields: [
						{
							title: "Heading",
							name: "title",
							type: "string",
							description: "Two or three words, e.g. Soil sensing.",
							validation: (rule: Rule): Rule => rule.required().max(60),
						},
						{
							title: "Text",
							name: "text",
							type: "text",
							rows: 3,
							validation: (rule: Rule): Rule => rule.required().max(500),
						},
					],
					preview: { select: { title: "title", subtitle: "text" } },
				},
			],
		},
		{
			title: "Key achievements",
			name: "achievements",
			type: "array",
			of: [{ type: "text", rows: 2, validation: (rule: Rule): Rule => rule.max(300) }],
			description:
				"Shown under Technical notes, without headings, only when no technical notes are entered above. Completed achievements, one per item (drag to reorder).",
		},
		{
			title: "Images",
			name: "images",
			type: "array",
			description:
				"Original photographs, renders or diagrams, in display order (drag to reorder). Several images become Fig. n(a), Fig. n(b). Upload the original image, not a crop of a poster; it is never cropped on the page.",
			of: [
				{
					type: "image",
					name: "projectImage",
					title: "Image",
					fields: [
						{
							title: "Caption",
							name: "caption",
							type: "string",
							description: 'Figure caption without the number, e.g. "RMMD V2 motor driver assembly."',
							validation: (rule: Rule): Rule => rule.max(200),
						},
						{
							title: "Alternative text",
							name: "alt",
							type: "string",
							description: "What the image shows, for people who cannot see it.",
							validation: (rule: Rule): Rule => rule.required().max(400),
						},
					],
				},
			],
		},
		{
			title: "Related publications",
			name: "relatedPapers",
			type: "array",
			of: [{ type: "reference", to: [{ type: "researchPaper" }] }],
			description: "Papers from this project. Each is cited with its reference number when shown on the page.",
		},
		{ ...researchOrderField, description: "Position under Research Projects. Lower numbers appear first." },
		researchInternalNoteField,
	],
	orderings: researchOrderings,
	preview: {
		select: { title: "title", media: "images.0" },
	},
};
