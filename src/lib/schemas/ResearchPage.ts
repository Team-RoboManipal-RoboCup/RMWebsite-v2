import type { Rule } from "sanity";

export default {
	name: "researchPage",
	title: "Research Page",
	type: "document",
	description: "Text for the /research page. Papers and patents are edited as their own documents.",
	fields: [
		{
			name: "abstract",
			title: "Abstract",
			description:
				"One paragraph introducing the team's research. Kept for reference: the current page layout opens on a project instead and does not show it.",
			type: "text",
			rows: 6,
			validation: (rule: Rule): Rule => rule.max(1200),
		},
	],
	preview: {
		prepare: (): { title: string } => ({ title: "Research Page" }),
	},
};
