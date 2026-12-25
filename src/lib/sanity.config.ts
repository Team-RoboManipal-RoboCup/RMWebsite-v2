/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `\src\app\studio\[[...index]]\page.tsx` route
 */

import { visionTool } from "@sanity/vision";
import { defineConfig, type Template } from "sanity";
import { type ListBuilder, type ListItemBuilder, type StructureBuilder, structureTool } from "sanity/structure";

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import { apiVersion, dataset, projectId } from "./sanity/env";
import { schema } from "./sanity/schema";
import { getTeamYearOptions } from "./schemas/teamYears";

export default defineConfig({
	basePath: "/studio",
	projectId,
	dataset,
	// Add and edit the content schema in the './sanity/schema' folder
	schema: {
		...schema,
		templates: (prev: Template[]): Template[] => [
			...prev,
			{
				id: "teamMember-by-year",
				title: "Team Member (by year)",
				schemaType: "teamMember",
				parameters: [{ name: "year", type: "string" }],
				value: (params: { year: string }): { year: string } => ({
					year: params.year,
				}),
			},
		],
	},
	plugins: [
		// eslint-disable-next-line @typescript-eslint/no-unsafe-call
		structureTool({
			structure: (S: StructureBuilder): ListBuilder =>
				S.list()
					.title("Content")
					.items([
						S.listItem()
							.title("Team Settings")
							.id("teamSettings")
							.child(S.document().schemaType("teamSettings").documentId("teamSettings")),
						S.listItem()
							.title("Hero Media")
							.id("heroMedia")
							.child(S.document().schemaType("heroMedia").documentId("heroMedia")),
						S.listItem()
							.title("Research Page")
							.id("researchPage")
							.child(S.document().schemaType("researchPage").documentId("researchPage")),
						S.listItem()
							.title("Team Members (By Year)")
							.child(
								S.list()
									.title("Team Members by Year")
									.items(
										getTeamYearOptions().map(
											({ title, value }): ListItemBuilder =>
												S.listItem()
													.title(title)
													.child(
														S.documentTypeList("teamMember")
															.title(`Team Members (${title})`)
															.filter('_type == "teamMember" && year == $year')
															.params({ year: value })
															.initialValueTemplates([
																S.initialValueTemplateItem("teamMember-by-year", {
																	year: value,
																}),
															])
													)
										)
									)
							),
						S.divider(),
						...S.documentTypeListItems().filter(
							(listItem: ListItemBuilder) =>
								!["teamSettings", "heroMedia", "researchPage"].includes(listItem.getId() ?? "")
						),
					]),
		}),
		// Vision is a tool that lets you query your content with GROQ in the studio
		// https://www.sanity.io/docs/the-vision-plugin
		visionTool({ defaultApiVersion: apiVersion }),
	],
});
