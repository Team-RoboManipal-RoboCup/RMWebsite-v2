import "mocha";

import * as assert from "assert";

import { buildResearchContent, MISSING, type ResearchEntry } from "../src/lib/research";
import { annotate } from "../src/lib/researchAnnotations";
import { type CitationFormat, formatCitations, missingDetails } from "../src/lib/researchCitation";
import { RESEARCH_CONTRIBUTORS } from "../src/lib/researchContributors";
import { contributionsOf } from "../src/lib/researchNavigation";
import { RESEARCH_PAPERS } from "../src/lib/researchPapers";
import { RESEARCH_PATENTS } from "../src/lib/researchPatents";
import { RESEARCH_PROJECTS } from "../src/lib/researchProjects";

const PAGE = buildResearchContent(RESEARCH_PAPERS, RESEARCH_PATENTS, RESEARCH_PROJECTS, RESEARCH_CONTRIBUTORS);
const papers = PAGE.references.filter(({ kind }) => kind === "paper");

function cite(entry: ResearchEntry, format: CitationFormat): string | undefined {
	assert.ok(entry.citation, entry.id);
	return formatCitations(entry.citation).find((output) => output.format === format)?.text;
}

describe("margin notes", (): void => {
	it("numbers terms in the order they appear and leaves the text intact", (): void => {
		const text = "A probe uses soil sensing after computer vision.";
		const { parts, notes } = annotate(text, [
			{ _key: "a", term: "computer vision", explanation: "Images." },
			{ _key: "b", term: "soil sensing", explanation: "Soil." },
			{ _key: "c", term: "not here", explanation: "Dropped." },
			{ _key: "d", term: "probe", explanation: " " },
		]);
		assert.strictEqual(parts.map((part) => part.text).join(""), text);
		assert.deepStrictEqual(
			notes.map(({ number, term }) => [number, term]),
			[
				[1, "soil sensing"],
				[2, "computer vision"],
			]
		);
	});

	it("shows every note in the data, without changing a description", (): void => {
		[...RESEARCH_PROJECTS, ...RESEARCH_PATENTS].forEach((record) => {
			const shown = [...PAGE.projects, ...PAGE.references].find(({ id }) => id === record._id);
			assert.ok(shown, record._id);
			assert.strictEqual(shown.annotated.notes.length, record.annotations?.length ?? 0, record._id);
			assert.strictEqual(
				shown.annotated.parts.map((part) => part.text).join(""),
				record.summary?.trim() ? record.summary : MISSING
			);
		});
	});
});

describe("contributors", (): void => {
	const named = (name: string): string[] => [
		...new Set(
			PAGE.references
				.flatMap((entry) => [...entry.people, ...entry.teamPeople])
				.filter((person) => person.name === name)
				.map(({ id }) => id)
		),
	];

	it("joins confirmed spellings and titles, and nothing else", (): void => {
		assert.deepStrictEqual(named("Vaishnavi M. Nayak"), named("Dr. Vaishnavi Nayak"));
		assert.deepStrictEqual(named("Srikar Bharadwaj"), named("Srikar Bharadwaj R"));
		assert.deepStrictEqual(named("Yashwanth Reddy"), named("Yashwanth Reddy A"));
		// Without a record, similar names stay apart.
		const page = buildResearchContent(
			[{ _id: "p", title: "Rig", authors: ["Asha Rao", "Asha Rao K"], presentations: [{ conference: "ICRA" }] }],
			[]
		);
		assert.strictEqual(new Set(page.references[0].people.map(({ id }) => id)).size, 2);
	});

	it("lists a person's papers and patents, including those credited only by the team", (): void => {
		const [id] = named("Srikar Bharadwaj R");
		const { papers: written, patents } = contributionsOf(PAGE.references, id);
		assert.deepStrictEqual(
			written.map(({ number }) => number),
			[1, 2, 6]
		);
		const credited = RESEARCH_PATENTS.filter(({ inventors }) =>
			inventors?.some((name) => name?.includes("Srikar Bharadwaj"))
		);
		assert.deepStrictEqual(patents.map((entry) => entry.id).sort(), credited.map(({ _id }) => _id).sort());
	});

	it("keeps the order credited", (): void => {
		RESEARCH_PATENTS.forEach((record) => {
			const entry = PAGE.references.find(({ id }) => id === record._id);
			assert.deepStrictEqual(
				entry?.people.map(({ name }) => name),
				record.inventors ?? []
			);
		});
	});
});

describe("citation export", (): void => {
	it("cites a journal article with its full published byline", (): void => {
		assert.strictEqual(
			cite(papers[0], "IEEE"),
			"R. Srikar Bharadwaj, V. M. Nayak, N. Prabhu, and P. Shenoy, “Design and Validation of an IMU-Based Handpiece Angulation Measurement System for Guided Dental Implant Surgery,” IEEE Access, vol. 13, pp. 176713–176728, 2025, doi: 10.1109/ACCESS.2025.3619409."
		);
		assert.match(
			cite(papers[0], "APA") ?? "",
			/^Srikar Bharadwaj, R\., Nayak, V\. M\., Prabhu, N\., & Shenoy, P\. \(2025\)\./
		);
		assert.match(cite(papers[0], "BibTeX") ?? "", /^@article\{[a-z0-9]+,\n/);
	});

	it("cites a proceedings chapter with book, editors, volume, place and publisher", (): void => {
		const ieee = cite(papers[2], "IEEE") ?? "";
		["I. Bhiradi and J. Machado, Eds.", "vol. 1492", "Singapore: Springer", "pp. 277–289"].forEach((part) =>
			assert.ok(ieee.includes(part), part)
		);
		assert.match(cite(papers[2], "BibTeX") ?? "", /^@inproceedings/);
	});

	it("produces BibTeX that compiles: balanced braces, unique keys, no blank or stray characters", (): void => {
		const keys = papers.map((entry) => {
			const text = cite(entry, "BibTeX") ?? "";
			assert.strictEqual(text.split("{").length, text.split("}").length, text);
			assert.doesNotMatch(text, /= \{\}|undefined|null|[–—“”‘’]/);
			return /@\w+\{([^,]+),/.exec(text)?.[1];
		});
		assert.strictEqual(new Set(keys).size, papers.length);
		keys.forEach((key) => assert.match(key ?? "", /^[a-z0-9]+$/));
	});

	it("offers a DOI only when one is recorded, and says what is missing", (): void => {
		papers.forEach((entry) => {
			assert.ok(entry.citation);
			const hasDoi = entry.facts.some(({ label }) => label === "DOI");
			assert.strictEqual(cite(entry, "DOI") !== undefined, hasDoi, entry.title);
			const dated = /\b20\d\d\b/.test(cite(entry, "IEEE")?.split("”")[1] ?? "");
			assert.strictEqual(missingDetails(entry.citation).includes("year"), !dated, entry.title);
		});
	});

	it("is for papers only", (): void => {
		PAGE.references
			.filter(({ kind }) => kind === "patent")
			.forEach((entry) => assert.strictEqual(entry.citation, undefined));
	});
});
