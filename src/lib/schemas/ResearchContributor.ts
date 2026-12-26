import type { Rule } from "sanity";

export default {
	title: "Research Contributor",
	name: "researchContributor",
	type: "document",
	description:
		"Only needed for a person credited under more than one spelling, or whose name citations should split in a particular way. Papers and patents keep the names as credited; this record ties the spellings together, so selecting a name on /research lists all of that person's work. Only join spellings confirmed to be the same person.",
	fields: [
		{
			title: "Name",
			name: "name",
			type: "string",
			description: "The usual spelling, without a title such as Dr.",
			validation: (rule: Rule): Rule => rule.required().max(120),
		},
		{
			title: "Also credited as",
			name: "creditedAs",
			type: "array",
			of: [{ type: "string" }],
			description:
				"Every other spelling exactly as it appears on a paper or patent. Titles (Dr., Prof.) and capital letters are ignored.",
			validation: (rule: Rule): Rule => rule.unique(),
		},
		{
			title: "Family name for citations",
			name: "familyName",
			type: "string",
			description:
				"Leave empty when the last word of the name is the family name. Fill in otherwise, e.g. Srikar Bharadwaj for Srikar Bharadwaj R.",
		},
		{
			title: "Given names or initials for citations",
			name: "givenNames",
			type: "string",
			description: "Used together with the family name above, e.g. R.",
		},
	],
	preview: { select: { title: "name" } },
};
