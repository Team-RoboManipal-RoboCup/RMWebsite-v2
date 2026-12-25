import "mocha";

import * as assert from "assert";

import {
	buildFigure,
	buildPaperReference,
	buildPatentReference,
	buildProjectFigures,
	buildResearchContent,
	citationRange,
	formatResearchDate,
	MISSING,
	normaliseDoi,
	patentYear,
	PLACEHOLDERS,
	type ResearchEntry,
	type ResearchPaperRecord,
	splitSummary,
	summariseCounts,
	toAnchorSlug,
} from "../src/lib/research";
import { RESEARCH_PAPER_INTERNAL_NOTES, RESEARCH_PAPERS } from "../src/lib/researchPapers";
import {
	PATENTS_NEEDING_STATUS_CONFIRMATION,
	RESEARCH_PATENT_INTERNAL_NOTES,
	RESEARCH_PATENTS,
} from "../src/lib/researchPatents";
import { RESEARCH_PROJECTS } from "../src/lib/researchProjects";

/** A minimal published paper for the generic tests. */
function published(id: string, title: string, extra: Partial<ResearchPaperRecord> = {}): ResearchPaperRecord {
	return { _id: id, title, summary: "Text", publication: { status: "Published" }, ...extra };
}

const PAGE = buildResearchContent(RESEARCH_PAPERS, RESEARCH_PATENTS, RESEARCH_PROJECTS);

describe("research content", (): void => {
	it("numbers published papers, conference papers, published patents and filed patents in one sequence", (): void => {
		assert.deepStrictEqual(
			PAGE.publishedPapers.map((entry) => entry.number),
			[1, 2, 3]
		);
		assert.deepStrictEqual(
			PAGE.conferencePapers.map((entry) => entry.number),
			[4, 5, 6, 3, 2, 7, 8, 9, 10]
		);
		assert.deepStrictEqual(
			PAGE.publishedPatents.map((entry) => entry.number),
			Array.from({ length: 8 }, (_, index) => 11 + index)
		);
		assert.deepStrictEqual(
			PAGE.filedPatents.map((entry) => entry.number),
			Array.from({ length: 14 }, (_, index) => 19 + index)
		);
		PAGE.references.forEach((entry, index) => assert.strictEqual(entry.number, index + 1));
		assert.deepStrictEqual(
			PAGE.referenceGroups.map((group) => [group.label, citationRange(group.entries)]),
			[
				["Research Papers", "[1]–[10]"],
				["Published Patents", "[11]–[18]"],
				["Filed Patents", "[19]–[32]"],
			]
		);
		assert.deepStrictEqual(
			PAGE.referenceGroups.flatMap((group) => group.entries.map((entry) => entry.id)),
			PAGE.references.map((entry) => entry.id)
		);
	});

	it("gives a paper listed twice one number and one reference, with a unique row and citation id per listing", (): void => {
		const records: ResearchPaperRecord[] = [
			published("p1", "Published and presented twice", {
				presentations: [
					{ _key: "a", conference: "Conf A", order: 2 },
					{ _key: "b", conference: "Conf B", order: 1 },
				],
			}),
			{ _id: "p2", title: "Presented only", presentations: [{ _key: "c", conference: "Conf C", order: 3 }] },
			{ _id: "p3", title: "Neither published nor presented" },
		];
		const content = buildResearchContent(records, []);
		assert.deepStrictEqual(
			content.publishedPapers.map((entry) => [entry.id, entry.number]),
			[["p1", 1]]
		);
		assert.deepStrictEqual(
			content.conferencePapers.map((entry) => [entry.id, entry.number, entry.context]),
			[
				["p1", 1, "presented at Conf B"],
				["p1", 1, "presented at Conf A"],
				["p2", 2, "presented at Conf C"],
			]
		);
		assert.deepStrictEqual(
			content.references.map((entry) => entry.id),
			["p1", "p2"]
		);
		const rows = [...content.publishedPapers, ...content.conferencePapers];
		assert.strictEqual(new Set(rows.map((entry) => entry.key)).size, rows.length);
		assert.strictEqual(new Set(rows.map((entry) => entry.citationAnchor)).size, rows.length);
		rows.filter((entry) => entry.id === "p1").forEach((entry) =>
			assert.strictEqual(entry.referenceAnchor, "ref-p1")
		);
		// The reference links back to the first listing.
		assert.strictEqual(content.references[0].citationAnchor, "cite-p1");
	});

	it("keeps anchors tied to the record when entries are reordered", (): void => {
		const records = [
			published("first-id", "Same title", { order: 1 }),
			published("second-id", "Same title", { order: 2 }),
		];
		const before = buildResearchContent(records, []);
		const after = buildResearchContent(
			records.map((record) => ({ ...record, order: 3 - (record.order ?? 0) })),
			[]
		);
		assert.strictEqual(after.publishedPapers[0].id, "second-id");
		assert.strictEqual(after.publishedPapers[0].number, 1);
		const anchorFor = (id: string, list: readonly ResearchEntry[]): string | undefined =>
			list.find((entry) => entry.id === id)?.referenceAnchor;
		assert.strictEqual(
			anchorFor("second-id", after.publishedPapers),
			anchorFor("second-id", before.publishedPapers)
		);
		assert.notStrictEqual(
			anchorFor("first-id", after.publishedPapers),
			anchorFor("second-id", after.publishedPapers)
		);
	});

	it("never stores citation numbers in the description text", (): void => {
		const content = buildResearchContent([published("a", "Paper", { summary: "A finding about robots [7]." })], []);
		const { before, emphasis, after } = content.publishedPapers[0].summary;
		assert.strictEqual(content.publishedPapers[0].hasSummary, true);
		assert.strictEqual(`${before}${emphasis}${after}`.includes("[7]"), false);
	});

	it("keeps records without a description, skips untitled ones and keeps numbering contiguous", (): void => {
		const content = buildResearchContent(
			[
				published("untitled", "  "),
				published("complete", "Complete"),
				published("no-description", "No description yet", { summary: null, highlight: "anything" }),
			],
			[
				{ _id: "no-summary", title: "Invention", summary: null, category: "filed" },
				{ _id: "patent", title: "Invention two", summary: "Text", category: "filed" },
				{ _id: "no-section", title: "Invention three", summary: "Text" },
				{ _id: "bad-section", title: "Invention four", summary: "Text", category: "granted" },
			]
		);
		assert.deepStrictEqual(
			content.references.map((entry) => [entry.id, entry.number]),
			[
				["complete", 1],
				["no-description", 2],
				["no-summary", 3],
				["patent", 4],
			]
		);
		[content.publishedPapers[1], content.filedPatents[0]].forEach((missing) => {
			assert.strictEqual(missing.hasSummary, false);
			assert.deepStrictEqual(missing.summary, { before: MISSING, emphasis: "", after: "" });
		});
	});

	it("handles missing collections without throwing", (): void => {
		const content = buildResearchContent(null, undefined, null);
		assert.strictEqual(content.references.length, 0);
		assert.strictEqual(content.projects.length, 0);
	});

	it("uses unique, fragment-safe anchors and row ids derived from document ids", (): void => {
		assert.strictEqual(toAnchorSlug("drafts.abc.123"), "abc-123");
		assert.strictEqual(toAnchorSlug("..."), "entry");
		const rows = [
			...PAGE.publishedPapers,
			...PAGE.conferencePapers,
			...PAGE.publishedPatents,
			...PAGE.filedPatents,
		];
		const ids = [
			...rows.map((entry) => entry.citationAnchor),
			...PAGE.references.map((entry) => entry.referenceAnchor),
			...rows.map((entry) => `entry-${entry.key}`),
			...PAGE.projects.map((project) => `entry-project-${project.key}`),
		];
		assert.strictEqual(new Set(ids).size, ids.length);
		ids.forEach((anchor) => assert.match(anchor, /^(ref|cite|entry)-[A-Za-z0-9_-]+$/));
	});
});

describe("research references", (): void => {
	it("uses honest placeholders when paper metadata is missing", (): void => {
		const reference = buildPaperReference({ _id: "p", title: "Risk-Aware Task Allocation", summary: "x" });
		assert.strictEqual(reference.contributors, PLACEHOLDERS.authors);
		assert.deepStrictEqual(reference.details, [`Status: ${PLACEHOLDERS.journal}`]);
		assert.deepStrictEqual(reference.links, []);
		const publishedOnly = buildPaperReference(published("q", "Paper"));
		assert.deepStrictEqual(publishedOnly.details, [MISSING, "Status: Published"]);
	});

	it("uses honest placeholders when patent metadata is missing", (): void => {
		const reference = buildPatentReference({ _id: "q", title: "Dock", summary: "x" });
		assert.strictEqual(reference.contributors, MISSING);
		assert.deepStrictEqual(reference.details, [`Application No. ${MISSING}`, `Status: ${MISSING}`]);
		assert.strictEqual(PLACEHOLDERS.inventors, MISSING);
	});

	it("formats publication and presentation metadata and links the publication", (): void => {
		const reference = buildPaperReference({
			_id: "p",
			title: "Title.",
			authors: ["A. Rao", " ", "B. Shetty"],
			teamContributors: ["Dr. B. Shetty"],
			publication: {
				status: "Published",
				venue: "Book Title",
				series: "Lecture Notes",
				volume: "13",
				pages: "1–9",
				publisher: "Publisher",
				date: "2026-02-10",
				doi: "https://doi.org/10.1007/978-1-2",
			},
			presentations: [{ conference: "RCAAI Conference", year: 2026 }],
		});
		assert.strictEqual(reference.contributors, "A. Rao, B. Shetty");
		assert.strictEqual(reference.title, "Title");
		assert.deepStrictEqual(reference.details, [
			"Book Title, Lecture Notes, vol. 13, pp. 1–9",
			"Publisher, 10 February 2026",
			"DOI: 10.1007/978-1-2",
			"Presented at RCAAI Conference, 2026",
			"Status: Presented and published",
		]);
		assert.deepStrictEqual(reference.links, [
			{ label: "View Publication", url: "https://doi.org/10.1007/978-1-2" },
		]);

		const presented = buildPaperReference({
			_id: "c",
			title: "Talk",
			teamContributors: ["C. Das"],
			presentations: [{ conference: "AICECS Conference", status: "Presented" }],
		});
		assert.strictEqual(presented.contributors, "C. Das");
		assert.deepStrictEqual(presented.details, ["Presented at AICECS Conference", "Status: Presented"]);
		assert.deepStrictEqual(presented.links, []);
	});

	it("fills only the missing parts of partial patent metadata", (): void => {
		const reference = buildPatentReference({
			_id: "q",
			title: "Dock",
			summary: "x",
			category: "filed",
			status: "CS Filed",
			number: "202541012345",
			filingDate: "2025-12-13",
		});
		assert.deepStrictEqual(reference.details, [
			"Application No. 202541012345",
			"Status: CS Filed",
			"Filing date: 13 December 2025",
		]);
		const publishedPatent = buildPatentReference({
			_id: "r",
			title: "Kit",
			category: "published",
			number: "462752-001",
			officialUrl: "https://example.org/patent",
		});
		assert.deepStrictEqual(publishedPatent.details, ["Patent No. 462752-001", "Status: Published"]);
		assert.deepStrictEqual(publishedPatent.links, [
			{ label: "Official record", url: "https://example.org/patent" },
		]);
	});

	it("drops unsafe or malformed links and never renders empty labels", (): void => {
		const reference = buildPatentReference({
			_id: "q",
			title: "Dock",
			summary: "x",
			links: [
				{ label: "Bad", url: "javascript:alert(1)" },
				{ label: "", url: "https://example.org/record" },
				{ label: "Broken", url: "not a url" },
				{ label: "Dup", url: "https://example.org/record" },
				{ label: "Missing", url: null },
			],
			documentUrl: "https://cdn.sanity.io/files/x/y/file.pdf",
		});
		assert.deepStrictEqual(reference.links, [
			{ label: "Link", url: "https://example.org/record" },
			{ label: "Document (PDF)", url: "https://cdn.sanity.io/files/x/y/file.pdf" },
		]);
		const unsafe = buildResearchContent(
			[published("u", "Unsafe", { publication: { status: "Published", url: "javascript:alert(1)" } })],
			[]
		);
		assert.strictEqual(unsafe.publishedPapers[0].publicationLink, undefined);
	});

	it("formats dates without locale or timezone drift and rejects bad input", (): void => {
		assert.strictEqual(formatResearchDate("2024-12-01"), "1 December 2024");
		assert.strictEqual(formatResearchDate("2024-13-01"), undefined);
		assert.strictEqual(formatResearchDate("soon"), undefined);
		assert.strictEqual(formatResearchDate(null), undefined);
	});

	it("accepts only well-formed DOIs", (): void => {
		assert.strictEqual(normaliseDoi("doi: 10.1000/xyz123"), "10.1000/xyz123");
		assert.strictEqual(normaliseDoi("not-a-doi"), undefined);
	});
});

describe("research scanning aids", (): void => {
	it("emphasises exactly one phrase that appears in the description, keeping the text intact", (): void => {
		const text = "Sampling decisions balance information gain against travel distance.";
		const parts = splitSummary(text, "balance information gain");
		assert.deepStrictEqual(parts, {
			before: "Sampling decisions ",
			emphasis: "balance information gain",
			after: " against travel distance.",
		});
		assert.strictEqual(`${parts.before}${parts.emphasis}${parts.after}`, text);
	});

	it("leaves the description unemphasised when the phrase is missing, empty or too long", (): void => {
		const text = "A short description.";
		const plain = { before: text, emphasis: "", after: "" };
		assert.deepStrictEqual(splitSummary(text, "not in the text"), plain);
		assert.deepStrictEqual(splitSummary(text, "  "), plain);
		assert.deepStrictEqual(splitSummary(text, null), plain);
		assert.deepStrictEqual(splitSummary(`${"x".repeat(90)}`, "x".repeat(81)), {
			before: "x".repeat(90),
			emphasis: "",
			after: "",
		});
	});

	it("never bolds a placeholder, and keeps every highlight verbatim and short", (): void => {
		PAGE.references.forEach((entry) => {
			if (!entry.hasSummary) assert.strictEqual(entry.summary.emphasis, "", `${entry.id} bolds its placeholder`);
			else if (entry.summary.emphasis)
				assert.ok(entry.summary.emphasis.split(" ").length <= 5, `${entry.id} highlights too much`);
		});
	});

	it("counts the displayed records in each section", (): void => {
		assert.strictEqual(
			summariseCounts(PAGE),
			"5 Research Projects · 3 Published Papers · 9 Conference Presentations · 8 Published Patents · 14 Filed Patents"
		);
		const mixed = buildResearchContent(
			[published("p", "Paper", { presentations: [{ conference: "Conf" }] })],
			[
				{ _id: "a", title: "Published", category: "published" },
				{ _id: "b", title: "Filed", category: "filed" },
				{ _id: "x", title: "No section" },
			],
			[{ _id: "r", title: "Project" }]
		);
		assert.strictEqual(
			summariseCounts(mixed),
			"1 Research Project · 1 Published Paper · 1 Conference Presentation · 1 Published Patent · 1 Filed Patent"
		);
		assert.strictEqual(summariseCounts(buildResearchContent([], [])), "");
	});

	it("labels patent years by their section's own date and never invents one", (): void => {
		assert.strictEqual(
			patentYear({ _id: "a", title: "T", category: "filed", filingDate: "2026-06-01" }),
			"Filed 2026"
		);
		assert.strictEqual(
			patentYear({ _id: "a", title: "T", category: "published", publicationDate: "2025-11-07" }),
			"Published 2025"
		);
		assert.strictEqual(
			patentYear({ _id: "a", title: "T", category: "published", filingDate: "2025-01-01" }),
			undefined
		);
		assert.strictEqual(patentYear({ _id: "a", title: "T", filingDate: "2025-01-01" }), undefined);
	});

	it("shows the publication year under Published Papers and the presentation year under conferences", (): void => {
		const content = buildResearchContent(
			[
				published("dated", "Dated", {
					publication: { status: "Published", date: "2025-09-30", year: 2020 },
					presentations: [{ conference: "Conf", year: 2024 }],
				}),
				published("year-only", "Year only", { publication: { status: "Published", year: 2025 } }),
				published("undated", "Undated", { presentations: [{ conference: "Conf", year: 99 }] }),
			],
			[]
		);
		assert.deepStrictEqual(
			content.publishedPapers.map((entry) => entry.year),
			["2025", "2025", undefined]
		);
		assert.deepStrictEqual(
			content.conferencePapers.map((entry) => entry.year),
			["2024", undefined]
		);
	});
});

describe("research figures", (): void => {
	it("builds a figure only from a safe source with a known size", (): void => {
		const base = { _id: "f", title: "Kit" };
		assert.deepStrictEqual(
			buildFigure({ ...base, illustration: { url: "/research/patents/kit.webp", width: 800, height: 400 } }, 3),
			{
				key: "figure-f",
				number: 3,
				label: "Fig. 3",
				src: "/research/patents/kit.webp",
				viewerSrc: "/research/patents/kit.webp",
				width: 800,
				height: 400,
				alt: "Illustration for Kit",
				caption: "Kit",
			}
		);
		[
			{ url: "javascript:alert(1)", width: 1, height: 1 },
			{ url: "//evil.example/x.png", width: 1, height: 1 },
			{ url: "/x.webp", width: 0, height: 10 },
		].forEach((illustration) => assert.strictEqual(buildFigure({ ...base, illustration }, 1), undefined));
		assert.strictEqual(buildFigure({ ...base, illustration: null }, 1), undefined);
	});

	it("asks Sanity's image CDN for sized renditions and leaves other sources alone", (): void => {
		const figure = buildFigure(
			{
				_id: "s",
				title: "S",
				illustration: { url: "https://cdn.sanity.io/images/p/d/a.png", width: 4000, height: 2000 },
			},
			1
		);
		assert.strictEqual(figure?.src, "https://cdn.sanity.io/images/p/d/a.png?w=1200&fit=max&auto=format");
		assert.strictEqual(figure?.viewerSrc, "https://cdn.sanity.io/images/p/d/a.png?w=2400&fit=max&auto=format");
	});

	it("labels several images of one project as subfigures and skips unusable ones", (): void => {
		const figures = buildProjectFigures(
			{
				_id: "proj",
				title: "Board",
				images: [
					{ url: "/a.webp", width: 2, height: 1, caption: "Assembly." },
					{ url: "javascript:x", width: 2, height: 1 },
					{ url: "/b.webp", width: 2, height: 1 },
				],
			},
			4
		);
		assert.deepStrictEqual(
			figures.map((figure) => [figure.label, figure.caption]),
			[
				["Fig. 4(a)", "Assembly"],
				["Fig. 4(b)", "Board"],
			]
		);
		assert.deepStrictEqual(
			buildProjectFigures({ _id: "one", title: "One", images: [{ url: "/c.webp", width: 1, height: 1 }] }, 2).map(
				(figure) => figure.label
			),
			["Fig. 2"]
		);
	});

	it("numbers project figures first, then patent figures, independently of citation numbers", (): void => {
		const content = buildResearchContent(
			[],
			[
				{ _id: "a", title: "A", category: "filed", illustration: { url: "/a.webp", width: 2, height: 1 } },
				{ _id: "b", title: "B", category: "published" },
				{ _id: "c", title: "C", category: "published", illustration: { url: "/c.webp", width: 2, height: 1 } },
			],
			[
				{ _id: "p1", title: "No images" },
				{
					_id: "p2",
					title: "Two",
					images: [
						{ url: "/1.webp", width: 1, height: 1 },
						{ url: "/2.webp", width: 1, height: 1 },
					],
				},
			]
		);
		assert.deepStrictEqual(content.projects[0].figures, []);
		assert.deepStrictEqual(
			content.projects[1].figures.map((figure) => figure.label),
			["Fig. 1(a)", "Fig. 1(b)"]
		);
		assert.strictEqual(content.publishedPatents[0].figure, undefined);
		assert.strictEqual(content.publishedPatents[1].figure?.label, "Fig. 2");
		assert.strictEqual(content.filedPatents[0].figure?.label, "Fig. 3");
		assert.strictEqual(content.publishedPatents[1].number, 2);
	});
});

describe("research projects", (): void => {
	it("lists the five projects in order, with their descriptions and achievements, and no citations", (): void => {
		assert.deepStrictEqual(
			PAGE.projects.map((project) => project.title),
			["FarmBot", "Compression Belt", "JawFlex", "RMMD V2", "General Angulator"]
		);
		assert.deepStrictEqual(
			PAGE.projects.map((project) => project.achievements.length),
			[4, 3, 3, 4, 4]
		);
		PAGE.projects.forEach((project) => {
			assert.strictEqual(project.hasSummary, true, project.id);
			assert.deepStrictEqual(project.related, []);
			project.achievements.forEach((line) => assert.doesNotMatch(line, /\b(will|plan|future)\b/i));
		});
		assert.ok(PAGE.projects[1].summary.includes("Mayo Clinic professor"));
		assert.doesNotMatch(JSON.stringify(RESEARCH_PROJECTS), /clinical trial|approved|approval/i);
		assert.doesNotMatch(JSON.stringify(RESEARCH_PROJECTS), /202441026487|Research paper/);
	});

	it("maps each original image to its project with numbered captions and meaningful alt text", (): void => {
		assert.deepStrictEqual(
			PAGE.projects.map((project) => project.figures.map((figure) => [figure.label, figure.src, figure.caption])),
			[
				[
					[
						"Fig. 1",
						"/research/projects/farmbot.webp",
						"FarmBot agricultural robotics platform during field testing",
					],
				],
				[
					[
						"Fig. 2",
						"/research/projects/compression-belt.webp",
						"Pneumatic compression belt prototype and integrated control hardware",
					],
				],
				[
					[
						"Fig. 3",
						"/research/projects/jawflex.webp",
						"JawFlex sensor-integrated jaw rehabilitation prototype",
					],
				],
				[
					["Fig. 4(a)", "/research/projects/rmmd-v2-assembly.webp", "RMMD V2 motor driver assembly"],
					["Fig. 4(b)", "/research/projects/rmmd-v2-pcb.webp", "RMMD V2 fabricated printed circuit board"],
				],
				[
					[
						"Fig. 5",
						"/research/projects/general-angulator.webp",
						"General Angulator compact wireless orientation-sensing PCB",
					],
				],
			]
		);
		PAGE.projects
			.flatMap((project) => project.figures)
			.forEach((figure) => {
				assert.ok(figure.alt.length > 60, `${figure.key} needs meaningful alt text`);
			});
	});

	it("cites a related paper by its reference number only when that paper is shown", (): void => {
		const content = buildResearchContent(
			[published("paper-a", "Paper A")],
			[],
			[{ _id: "proj", title: "Project", relatedPapers: ["paper-a", "missing", "paper-a", null] }]
		);
		assert.deepStrictEqual(content.projects[0].related, [
			{ number: 1, referenceAnchor: "ref-paper-a", title: "Paper A" },
		]);
		assert.strictEqual(content.projects[0].hasSummary, false);
		assert.strictEqual(content.projects[0].summary, MISSING);
	});
});

describe("research paper data (published papers and conference presentations)", (): void => {
	const byId = (id: string): ResearchPaperRecord => {
		const record = RESEARCH_PAPERS.find((paper) => paper._id === id);
		assert.ok(record, `${id} missing`);
		return record;
	};

	it("has ten unique papers: three published and nine conference presentations", (): void => {
		assert.strictEqual(RESEARCH_PAPERS.length, 10);
		assert.strictEqual(new Set(RESEARCH_PAPERS.map((paper) => paper._id)).size, 10);
		assert.strictEqual(new Set(RESEARCH_PAPERS.map((paper) => paper.title)).size, 10);
		assert.strictEqual(PAGE.publishedPapers.length, 3);
		assert.strictEqual(PAGE.conferencePapers.length, 9);
		assert.strictEqual(PAGE.referenceGroups[0].entries.length, 10);
	});

	it("removes every earlier research paper entry", (): void => {
		const titles = PAGE.references.map((entry) => entry.title);
		["Proxy Validation in Conversational Multi-Agent Systems", "Chest Compression Belt", "Protein LLM"].forEach(
			(old) => assert.strictEqual(titles.includes(old), false, old)
		);
		RESEARCH_PAPERS.forEach((paper) => assert.doesNotMatch(paper._id, /^research-paper-/));
	});

	it("lists the published papers with the publisher's metadata and links", (): void => {
		assert.deepStrictEqual(
			PAGE.publishedPapers.map((entry) => [entry.number, entry.title, entry.year, entry.publicationLink?.url]),
			[
				[
					1,
					"Design and Validation of an IMU-Based Handpiece Angulation Measurement System for Guided Dental Implant Surgery",
					"2025",
					"https://doi.org/10.1109/ACCESS.2025.3619409",
				],
				[
					2,
					"A Review on Linear Induction Motors in Transit Application",
					"2026",
					"https://doi.org/10.1007/978-981-95-2901-8_22",
				],
				[
					3,
					"Advances in Natural Language-Based Human–Robot Interaction: Integrating Large Language Models, Multi-Modal Data, and User-Centric Design",
					"2026",
					"https://link.springer.com/chapter/10.1007/978-981-95-2901-8_21",
				],
			]
		);
		assert.deepStrictEqual(PAGE.publishedPapers[0].reference.details, [
			"IEEE Access, vol. 13, pp. 176713–176728",
			"Institute of Electrical and Electronics Engineers (IEEE), 2025",
			"DOI: 10.1109/ACCESS.2025.3619409",
			"Status: Published",
		]);
		assert.deepStrictEqual(PAGE.publishedPapers[1].reference.details, [
			"Intelligent Control, Robotics, and Industrial Automation, Lecture Notes in Electrical Engineering, pp. 291–302",
			"Springer Nature Singapore, 10 February 2026",
			"DOI: 10.1007/978-981-95-2901-8_22",
			"Presented at RCAAI Conference",
			"Status: Presented and published",
		]);
		PAGE.publishedPapers.forEach((entry) =>
			assert.deepStrictEqual(
				entry.reference.links.map((link) => link.label),
				["View Publication"]
			)
		);
	});

	it("keeps the team's attribution next to the publisher's byline and records the difference", (): void => {
		const imu = byId("paper-imu-handpiece-angulation");
		assert.deepStrictEqual(imu.teamContributors, [
			"Srikar Bharadwaj R",
			"Dr. Prajwal Shenoy",
			"Dr. Vaishnavi Nayak",
		]);
		assert.deepStrictEqual(imu.authors, [
			"Srikar Bharadwaj R",
			"Vaishnavi M. Nayak",
			"Nayana Prabhu",
			"Prajwal Shenoy",
		]);
		assert.ok(RESEARCH_PAPER_INTERNAL_NOTES["paper-imu-handpiece-angulation"].includes("Nayana Prabhu"));
		assert.deepStrictEqual(byId("paper-linear-induction-motors-review").teamContributors, ["Srikar Bharadwaj R"]);
		assert.deepStrictEqual(byId("paper-natural-language-hri").teamContributors, ["Vedant Agarwal"]);
	});

	it("lists the nine conference presentations in table order with their authors and conferences", (): void => {
		assert.deepStrictEqual(
			PAGE.conferencePapers.map((entry) => [
				entry.number,
				entry.reference.contributors,
				entry.context,
				entry.year,
			]),
			[
				[4, "Pratyush Agrawal", "presented at AICECS Conference", undefined],
				[5, "Pratyush Agrawal, Dhruv Mehta", "presented at AMLURIAM Conference", undefined],
				[6, "Srikar Bharadwaj R", "presented at AMLURIAM Conference", undefined],
				[3, "Vedant Agarwal", "presented at RCAAI Conference", undefined],
				[2, "R. Srikar Bharadwaj", "presented at RCAAI Conference", undefined],
				[7, "Arnav Sharma", "presented at RCAAI Conference", undefined],
				[8, "Aashita Gupta", "presented at RCAAI Conference", "2026"],
				[9, "Dhruv Dabur", "presented at RCAAI Conference", "2026"],
				[10, "Shreyas BS", "presented at IIWC", "2026"],
			]
		);
		assert.strictEqual(
			PAGE.conferencePapers[8].title,
			"Integrating Total Quality Management Philosophies to Achieve Jal Jeevan Mission and Swachh Bharat Mission Goals: A Conceptual Framework"
		);
	});

	it("shares one record, number, reference and description between a paper's two listings", (): void => {
		["paper-linear-induction-motors-review", "paper-natural-language-hri"].forEach((id) => {
			const rows = [...PAGE.publishedPapers, ...PAGE.conferencePapers].filter((entry) => entry.id === id);
			assert.strictEqual(rows.length, 2, id);
			assert.strictEqual(rows[0].number, rows[1].number);
			assert.strictEqual(rows[0].referenceAnchor, rows[1].referenceAnchor);
			assert.deepStrictEqual(rows[0].reference, rows[1].reference);
			assert.deepStrictEqual(rows[0].summary, rows[1].summary);
			assert.deepStrictEqual(rows[0].publicationLink, rows[1].publicationLink);
			assert.notStrictEqual(rows[0].key, rows[1].key);
			assert.strictEqual(PAGE.references.filter((entry) => entry.id === id).length, 1);
		});
	});

	it("shows [To be filled] for every description and never invents conference details", (): void => {
		[...PAGE.publishedPapers, ...PAGE.conferencePapers].forEach((entry) => {
			assert.strictEqual(entry.hasSummary, false, entry.id);
			assert.deepStrictEqual(entry.summary, { before: MISSING, emphasis: "", after: "" });
		});
		RESEARCH_PAPERS.filter((paper) => !paper.publication).forEach((paper) => {
			(paper.presentations ?? []).forEach((presentation) => assert.strictEqual(presentation?.date, undefined));
			assert.strictEqual(paper.links, undefined);
		});
		PAGE.conferencePapers
			.filter((entry) => !entry.publicationLink)
			.forEach((entry) => assert.deepStrictEqual(entry.reference.links, []));
	});
});

describe("research patent data (posters and filed-patent tables)", (): void => {
	const content = buildResearchContent(RESEARCH_PAPERS, RESEARCH_PATENTS, RESEARCH_PROJECTS);
	const byNumber = (number: string): (typeof RESEARCH_PATENTS)[number] => {
		const record = RESEARCH_PATENTS.find((patent) => patent.number === number);
		assert.ok(record, `${number} missing`);
		return record;
	};

	it("has 22 distinct records: 8 published and 14 filed, one per patent number", (): void => {
		assert.strictEqual(RESEARCH_PATENTS.length, 22);
		assert.strictEqual(content.publishedPatents.length, 8);
		assert.strictEqual(content.filedPatents.length, 14);
		const numbers = RESEARCH_PATENTS.map((patent) => patent.number);
		assert.strictEqual(new Set(numbers).size, 22);
		RESEARCH_PATENTS.forEach((patent) => {
			assert.strictEqual(typeof patent.number, "string");
			assert.strictEqual(patent._id, `patent-${patent.number ?? ""}`);
		});
		assert.strictEqual(new Set(RESEARCH_PATENTS.map((patent) => patent.title)).size, 22);
	});

	it("removes every earlier patent entry", (): void => {
		const titles = content.references.map((entry) => entry.title);
		[
			"Slip Estimation",
			"Purana Slip Estimation",
			"Attentive Fuzzy Logic Controller",
			"Cross-Firmware Porting",
			"MTSRD",
		].forEach((old) => {
			const patentTitles = [...content.publishedPatents, ...content.filedPatents].map((entry) => entry.title);
			assert.strictEqual(patentTitles.includes(old), false, old);
		});
		assert.strictEqual(
			titles.some((title) => /^research-patent-/.test(title)),
			false
		);
		RESEARCH_PATENTS.forEach((patent) => assert.doesNotMatch(patent._id, /^research-patent-/));
	});

	it("lists the published patents in poster order with their exact inventors and numbers", (): void => {
		assert.deepStrictEqual(
			content.publishedPatents.map((entry) => [
				entry.number,
				entry.reference.details[0],
				entry.reference.contributors,
			]),
			[
				[11, "Patent No. 202541096708", "Srikar Bharadwaj, Dr. Ishwar Bhiradi"],
				[12, "Patent No. 462752-001", "Srikar Bharadwaj R, Dr. Prajwal Shenoy, Dr. Vaishnavi Nayak"],
				[13, "Patent No. 202541096607", "Srikar Bharadwaj, Ishwar Bhiradi"],
				[14, "Patent No. 202541078389", "Srikar Bharadwaj R, Dr. Prajwal Shenoy, Dr. Karthik Rao"],
				[15, "Patent No. 483123-001", "Srikar Bharadwaj R, Dr. Prajwal Shenoy, Dr. Vaishnavi Nayak"],
				[
					16,
					"Patent No. 202641000757",
					"Vansh Pahwa, Koushik Sau, Harin Mohammed Manzoor, Zayba Sajid, Priyanka Hemant Lodha",
				],
				[17, "Patent No. 202541060760", "Srikar Bharadwaj R, Yashwanth Reddy A, Dr. Ishwar Bhiradi"],
				[18, "Patent No. 202541099151", "Vansh Pahwa, Savitha G, Sughosh P"],
			]
		);
	});

	it("gives each published patent its description and its own illustration, and makes no grant or date claim", (): void => {
		const files = content.publishedPatents.map((entry) => entry.figure?.src);
		assert.deepStrictEqual(files, [
			"/research/patents/rotational-speed-infrared.webp",
			"/research/patents/smart-dental-device-kit.webp",
			"/research/patents/voltage-isolation-optocoupler.webp",
			"/research/patents/wearable-sleep-jaw-sensors.webp",
			"/research/patents/angulation-watch-module.webp",
			"/research/patents/sitting-posture-video.webp",
			"/research/patents/bidirectional-optical-isolation.webp",
			"/research/patents/ai-molecular-design.webp",
		]);
		content.publishedPatents.forEach((entry, index) => {
			assert.strictEqual(entry.hasSummary, true, entry.id);
			assert.notStrictEqual(entry.summary.emphasis, "", entry.id);
			// Project figures come first (Fig. 1 to 5), so patent figures are Fig. 6 to 13.
			assert.strictEqual(entry.figure?.number, index + 6);
			assert.strictEqual(entry.figure?.label, `Fig. ${index + 6}`);
			assert.ok((entry.figure?.alt.length ?? 0) > 40, `${entry.id} needs meaningful alt text`);
			assert.strictEqual(entry.year, undefined);
			assert.deepStrictEqual(entry.reference.details.slice(1), ["Status: Published"]);
			assert.strictEqual(JSON.stringify(entry).includes("Granted"), false);
		});
		RESEARCH_PATENTS.forEach((patent) => {
			if (patent.highlight)
				assert.ok(patent.summary?.includes(patent.highlight), `${patent._id} highlight not verbatim`);
		});
		assert.deepStrictEqual(
			[...PATENTS_NEEDING_STATUS_CONFIRMATION],
			content.publishedPatents.map((entry) => entry.id)
		);
	});

	it("copies the filed-patent tables exactly: inventors, numbers, statuses and DD/MM/YYYY filing dates", (): void => {
		const expected: readonly [string, string, string, string][] = [
			["202641068859", "Dhruv Agarwal, Arnav Sharma, Ishwar Bhiradi", "Filed", "1 June 2026"],
			[
				"202641066745",
				"Arnav Sharma, Surveen Singh, Dhruv Agarwal, Krish Gandhi, G Srikanth",
				"Filed",
				"27 May 2026",
			],
			[
				"202641069479",
				"Dhruv Agarwal, Yashwanth Reddy, Shreyas BS, Arnav Sharma, Ishwar Bhiradi",
				"Filed",
				"3 June 2026",
			],
			["202641011673", "Arnav Sharma, Ishwar Bhiradi, Shreyas BS, Yashwanth Reddy", "Filed", "4 February 2026"],
			["202641000642", "Shreyas BS, Ishwar Bhiradi", "Filed", "3 January 2026"],
			["202541128793", "Dhruv Agarwal, Vedant Agarwal, Ishwar Bhiradi", "Filed", "23 December 2025"],
			["202541089525", "Kunwar Abhuday Singh, Vedant Agarwal, Dr. Ishwar Bhiradi", "Filed", "25 September 2025"],
			[
				"202541097959",
				"Soham Chandrashekhar Bhanap, Kunwar Abhuday Singh, Vedant Agarwal, Dr. Ishwar Bhiradi",
				"Filed",
				"11 October 2025",
			],
			[
				"202541098077",
				"Arnav Sharma, Yashwanth Reddy, Shreyas BS, Dr. Ishwar Bhiradi",
				"Filed",
				"11 October 2025",
			],
			["202541126478", "Vibhor Sachan, Ishwar Bhiradi", "Filed", "13 December 2025"],
			[
				"202541126466",
				"Yashwanth Reddy, Shreyas BS, Dhruv Agarwal, Arnav Sharma, Ishwar Bhiradi",
				"Filed",
				"13 December 2025",
			],
			["202541126456", "Arnav Sharma, Ishwar Bhiradi", "Filed", "13 December 2025"],
			["202541087220", "Souri Rishik Volety, Dr. Ishwar Bhiradi", "Filed", "15 September 2025"],
			["202541126452", "Arnav Sharma, Vibhor Sachan, Ishwar Bhiradi", "CS Filed", "13 December 2025"],
		];
		assert.deepStrictEqual(
			content.filedPatents.map((entry) => [entry.reference.contributors, entry.reference.details]),
			expected.map(([number, inventors, status, date]) => [
				inventors,
				[`Application No. ${number}`, `Status: ${status}`, `Filing date: ${date}`],
			])
		);
		content.filedPatents.forEach((entry) => {
			assert.strictEqual(entry.hasSummary, false);
			assert.deepStrictEqual(entry.summary, { before: MISSING, emphasis: "", after: "" });
			assert.strictEqual(entry.figure, undefined);
			assert.match(entry.year ?? "", /^Filed 20\d{2}$/);
			assert.deepStrictEqual(entry.reference.links, []);
		});
	});

	it("keeps the sitting-posture patent once and flags the joined row of the filed table", (): void => {
		const posture = [...content.publishedPatents, ...content.filedPatents].filter((entry) =>
			/Sitting Posture/i.test(entry.title)
		);
		assert.strictEqual(posture.length, 1);
		assert.strictEqual(posture[0].category, "published");
		assert.strictEqual(byNumber("202541128793").illustration, undefined);
		assert.match(
			byNumber("202541128793").title ?? "",
			/^A System and a Method for Blockchain-Based Receipt Authentication/
		);
		assert.ok(RESEARCH_PATENT_INTERNAL_NOTES["patent-202541128793"].includes("confirm"));
		assert.strictEqual(byNumber("202541126452").status, "CS Filed");
	});

	it("keeps patent content unchanged: only citation and figure numbers moved", (): void => {
		assert.deepStrictEqual(
			[...content.publishedPatents, ...content.filedPatents].map((entry) => entry.number),
			Array.from({ length: 22 }, (_, index) => 11 + index)
		);
		const alone = buildResearchContent([], RESEARCH_PATENTS);
		const strip = (entry: ResearchEntry): object => ({ ...entry, number: 0, figure: entry.figure?.src });
		assert.deepStrictEqual(
			[...content.publishedPatents, ...content.filedPatents].map(strip),
			[...alone.publishedPatents, ...alone.filedPatents].map(strip)
		);
		const paperAnchors = new Set(
			content.references.filter((e) => e.kind === "paper").map((e) => e.referenceAnchor)
		);
		[...content.publishedPatents, ...content.filedPatents].forEach((entry) =>
			assert.strictEqual(paperAnchors.has(entry.referenceAnchor), false)
		);
	});
});
