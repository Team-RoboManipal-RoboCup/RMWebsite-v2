import {
	buildResearchContent,
	type PatentRecord,
	type ResearchContent,
	type ResearchPaperRecord,
	type ResearchProjectRecord,
} from "../../research";
import { RESEARCH_CONTRIBUTORS } from "../../researchContributors";
import { RESEARCH_PAPERS } from "../../researchPapers";
import { RESEARCH_PATENTS } from "../../researchPatents";
import type { ResearchContributorRecord } from "../../researchPeople";
import { RESEARCH_PROJECTS } from "../../researchProjects";
import { previewDrafts } from "../env";
import { previewClient } from "./client";

interface ResearchQueryResult {
	readonly projects: ResearchProjectRecord[] | null;
	readonly papers: ResearchPaperRecord[] | null;
	readonly patents: PatentRecord[] | null;
	readonly contributors: ResearchContributorRecord[] | null;
}

const linkProjection = `links[]{label, url}`;
const annotationProjection = `annotations[]{_key, term, explanation}`;

export const RESEARCH_QUERY = `{
	"projects": *[_type == "researchProject" && showOnResearchPage == true && defined(title)] | order(coalesce(order, 999999) asc, _createdAt asc){
		_id, title, "slug": slug.current, summary, achievements, order,
		${annotationProjection},
		technicalNotes[]{_key, title, text},
		"images": images[]{
			_key, alt, caption,
			"url": asset->url,
			"width": asset->metadata.dimensions.width,
			"height": asset->metadata.dimensions.height
		},
		"relatedPapers": relatedPapers[]._ref
	},
	"papers": *[_type == "researchPaper" && showOnResearchPage == true && defined(title)] | order(coalesce(order, 999999) asc, _createdAt asc){
		_id, title, "slug": slug.current, summary, highlight, authors, teamContributors, order, ${linkProjection}, ${annotationProjection},
		publication{status, kind, venue, series, editors, publisher, place, volume, issue, pages, date, year, doi, url},
		presentations[]{_key, conference, year, date, status, order},
		"documentUrl": document.asset->url
	},
	"patents": *[_type == "patent" && showOnResearchPage == true && defined(title)] | order(coalesce(order, 999999) asc, _createdAt asc){
		_id, title, summary, highlight, inventors, number, category, status, filingDate, publicationDate, order, ${annotationProjection},
		"officialUrl": documentUrl,
		"documentUrl": document.asset->url,
		"illustration": illustration{
			alt, caption,
			"url": asset->url,
			"width": asset->metadata.dimensions.width,
			"height": asset->metadata.dimensions.height
		}
	},
	"contributors": *[_type == "researchContributor" && defined(name)] | order(_createdAt asc){
		_id, name, creditedAs, familyName, givenNames
	}
}`;

/** Seconds between refreshes of the published page. Local development and draft preview always read fresh data. */
export const RESEARCH_REVALIDATE_SECONDS = 60;

export async function fetchResearch(): Promise<ResearchContent> {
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

	// Projects, papers and patents fall back separately: publishing one kind in Sanity never hides the others.
	// Each kind switches as a whole (papers: both paper sections; patents: both patent sections), so Sanity and
	// local records are never mixed or duplicated.
	const published = buildResearchContent(result?.papers, result?.patents, result?.projects);
	const cmsPaperCount = published.publishedPapers.length + published.conferencePapers.length;
	const papers = cmsPaperCount > 0 ? result?.papers : RESEARCH_PAPERS;
	const cmsPatentCount = published.publishedPatents.length + published.filedPatents.length;
	const patents = cmsPatentCount > 0 ? result?.patents : RESEARCH_PATENTS;
	const projects = published.projects.length > 0 ? result?.projects : RESEARCH_PROJECTS;

	const contributors = result?.contributors?.length ? result.contributors : RESEARCH_CONTRIBUTORS;

	return buildResearchContent(papers, patents, projects, contributors);
}
