import {
	buildResearchContent,
	type PatentRecord,
	type ResearchContent,
	type ResearchPaperRecord,
	type ResearchProjectRecord,
} from "../../research";
import { DEFAULT_RESEARCH_ABSTRACT } from "../../researchFixture";
import { RESEARCH_PAPERS } from "../../researchPapers";
import { RESEARCH_PATENTS } from "../../researchPatents";
import { RESEARCH_PROJECTS } from "../../researchProjects";
import { previewDrafts } from "../env";
import { previewClient } from "./client";

export interface ResearchPageData {
	readonly abstract: string;
	readonly content: ResearchContent;
}

interface ResearchQueryResult {
	readonly page: { readonly abstract?: string | null } | null;
	readonly projects: ResearchProjectRecord[] | null;
	readonly papers: ResearchPaperRecord[] | null;
	readonly patents: PatentRecord[] | null;
}

const linkProjection = `links[]{label, url}`;

export const RESEARCH_QUERY = `{
	"page": *[_type == "researchPage"][0]{abstract},
	"projects": *[_type == "researchProject" && showOnResearchPage == true && defined(title)] | order(coalesce(order, 999999) asc, _createdAt asc){
		_id, title, "slug": slug.current, summary, achievements, order,
		"images": images[]{
			_key, alt, caption,
			"url": asset->url,
			"width": asset->metadata.dimensions.width,
			"height": asset->metadata.dimensions.height
		},
		"relatedPapers": relatedPapers[]._ref
	},
	"papers": *[_type == "researchPaper" && showOnResearchPage == true && defined(title)] | order(coalesce(order, 999999) asc, _createdAt asc){
		_id, title, "slug": slug.current, summary, highlight, authors, teamContributors, order, ${linkProjection},
		publication{status, venue, series, publisher, volume, pages, date, year, doi, url},
		presentations[]{_key, conference, year, date, status, order},
		"documentUrl": document.asset->url
	},
	"patents": *[_type == "patent" && showOnResearchPage == true && defined(title)] | order(coalesce(order, 999999) asc, _createdAt asc){
		_id, title, summary, highlight, inventors, number, category, status, filingDate, publicationDate, order,
		"officialUrl": documentUrl,
		"documentUrl": document.asset->url,
		"illustration": illustration{
			alt, caption,
			"url": asset->url,
			"width": asset->metadata.dimensions.width,
			"height": asset->metadata.dimensions.height
		}
	}
}`;

/** Seconds between refreshes of the published page. Local development and draft preview always read fresh data. */
export const RESEARCH_REVALIDATE_SECONDS = 60;

export async function fetchResearch(): Promise<ResearchPageData> {
	let result: ResearchQueryResult | null = null;
	try {
		const fresh = previewDrafts || process.env.NODE_ENV !== "production";
		result = await previewClient.fetch<ResearchQueryResult>(
			RESEARCH_QUERY,
			{},
			{ next: { revalidate: fresh ? 0 : RESEARCH_REVALIDATE_SECONDS } }
		);
	} catch (error) {
		console.error("Failed to fetch research content from Sanity:", error);
	}

	const cmsAbstract = result?.page?.abstract?.trim();
	const abstract = cmsAbstract ? cmsAbstract : DEFAULT_RESEARCH_ABSTRACT;
	// Projects, papers and patents fall back separately: publishing one kind in Sanity never hides the others.
	// Each kind switches as a whole (papers: both paper sections; patents: both patent sections), so Sanity and
	// local records are never mixed or duplicated.
	const published = buildResearchContent(result?.papers, result?.patents, result?.projects);
	const cmsPaperCount = published.publishedPapers.length + published.conferencePapers.length;
	const papers = cmsPaperCount > 0 ? result?.papers : RESEARCH_PAPERS;
	const cmsPatentCount = published.publishedPatents.length + published.filedPatents.length;
	const patents = cmsPatentCount > 0 ? result?.patents : RESEARCH_PATENTS;
	const projects = published.projects.length > 0 ? result?.projects : RESEARCH_PROJECTS;

	return { abstract, content: buildResearchContent(papers, patents, projects) };
}
