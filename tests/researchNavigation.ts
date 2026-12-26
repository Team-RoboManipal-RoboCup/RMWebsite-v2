import "mocha";

import * as assert from "assert";

import { buildResearchContent, MISSING, type ResearchEntry } from "../src/lib/research";
import {
	addressOf,
	buildResearchSections,
	entrySelection,
	firstOf,
	locate,
	neighbour,
	openGroupsFor,
	parseAddress,
	referenceSelection,
	type ResearchListId,
	type ResearchSelection,
	researchStatistics,
} from "../src/lib/researchNavigation";
import { RESEARCH_PAPERS } from "../src/lib/researchPapers";
import { RESEARCH_PATENTS } from "../src/lib/researchPatents";
import { RESEARCH_PROJECTS } from "../src/lib/researchProjects";

const PAGE = buildResearchContent(RESEARCH_PAPERS, RESEARCH_PATENTS, RESEARCH_PROJECTS);
const SECTIONS = buildResearchSections(PAGE);
const LISTS = SECTIONS.flatMap((section) => section.lists);

function neighbourSlug(list: ResearchListId, item: string, step: 1 | -1): string | undefined {
	const location = locate(SECTIONS, { list, item });
	assert.ok(location, `${list}/${item} not found`);
	return neighbour(location, step)?.slug;
}

/** Reads a page address the way the browser does. */
function open(address: string): ResearchSelection | undefined {
	const params = new URL(address, "http://localhost").searchParams;
	return parseAddress(SECTIONS, { section: params.get("section"), item: params.get("item"), ref: params.get("ref") });
}

describe("research statistics", (): void => {
	it("counts each project, paper and patent once", (): void => {
		assert.deepStrictEqual(
			researchStatistics(PAGE).map(({ label, count }) => [label, count]),
			[
				["Projects", 5],
				["Papers", 10],
				["Patents", 22],
			]
		);
		assert.strictEqual(PAGE.publishedPapers.length + PAGE.conferencePapers.length, 12);
	});

	it("follows the records shown, down to none", (): void => {
		const paper = {
			_id: "p",
			title: "Paper",
			publication: { status: "Published" },
			presentations: [{ conference: "A" }, { conference: "B" }],
		};
		const counts = (content = PAGE): number[] => researchStatistics(content).map(({ count }) => count);
		assert.deepStrictEqual(counts(buildResearchContent([paper], [], [])), [0, 1, 0]);
		assert.deepStrictEqual(counts(buildResearchContent([], [], [])), [0, 0, 0]);
	});
});

describe("research contents", (): void => {
	it("lists every record under its section, in page order", (): void => {
		assert.deepStrictEqual(
			SECTIONS.map((section) => [
				section.numeral,
				section.label,
				section.lists.map((list) => [list.label, list.items.length]),
			]),
			[
				["I", "Research Projects", [["", 5]]],
				[
					"II",
					"Research Papers",
					[
						["Published Papers", 3],
						["Papers Presented at Conferences", 9],
					],
				],
				[
					"III",
					"Patents",
					[
						["Published Patents", 8],
						["Filed Patents", 14],
					],
				],
				["IV", "References", [["", 3]]],
			]
		);
		assert.deepStrictEqual(
			SECTIONS[0].lists[0].items.map((item) => item.title),
			["FarmBot", "Compression Belt", "JawFlex", "RMMD V2", "General Angulator"]
		);
	});

	it("leaves out empty lists and sections", (): void => {
		const sections = buildResearchSections(
			buildResearchContent([], [{ _id: "f", title: "Filed", category: "filed" }], [])
		);
		assert.deepStrictEqual(
			sections.map((section) => [section.id, section.lists.map((list) => list.id)]),
			[
				["patents", ["filed-patents"]],
				["references", ["references"]],
			]
		);
		assert.deepStrictEqual(firstOf(sections, "patents"), { list: "filed-patents", item: "f" });
		assert.deepStrictEqual(buildResearchSections(buildResearchContent([], [], [])), []);
	});

	it("keeps addresses unique within a list, even when two records share a slug", (): void => {
		LISTS.forEach((list) => {
			assert.strictEqual(new Set(list.items.map((item) => item.slug)).size, list.items.length, list.id);
		});
		const sections = buildResearchSections(
			buildResearchContent(
				[],
				[],
				[
					{ _id: "a", title: "One", slug: "same" },
					{ _id: "b", title: "Two", slug: "same" },
				]
			)
		);
		assert.deepStrictEqual(
			sections[0].lists[0].items.map((item) => item.slug),
			["same", "same-2"]
		);
	});
});

describe("research addresses", (): void => {
	it("opens FarmBot by default and for an address it does not know", (): void => {
		const farmbot = { list: "projects", item: "farmbot" };
		assert.deepStrictEqual(open("/research"), farmbot);
		assert.deepStrictEqual(open("/research?section=unknown&item=unknown"), farmbot);
		assert.deepStrictEqual(open("/research?section=projects&item=removed"), farmbot);
		assert.strictEqual(parseAddress([], {}), undefined);
	});

	it("round-trips every entry through its address", (): void => {
		LISTS.forEach((list) =>
			list.items.forEach((item) => {
				const selection = { list: list.id, item: item.slug };
				assert.deepStrictEqual(open(addressOf(selection)), selection);
			})
		);
		assert.strictEqual(addressOf({ list: "projects", item: "farmbot" }), "/research?section=projects&item=farmbot");
	});

	it("falls back to the first entry of a known section", (): void => {
		assert.strictEqual(open("/research?section=filed-patents")?.item, "202641068859");
	});

	it("still finds a patent whose link says filed after it moves to published", (): void => {
		assert.deepStrictEqual(open("/research?section=filed-patents&item=462752-001"), {
			list: "patents",
			item: "462752-001",
		});
	});

	it("keeps a paper in the list it was opened from", (): void => {
		const item = "linear-induction-motors-in-transit-application";
		assert.strictEqual(open(`/research?section=papers&item=${item}`)?.list, "papers");
		assert.strictEqual(open(`/research?section=presentations&item=${item}`)?.list, "presentations");
	});
});

describe("research previous and next", (): void => {
	it("moves within one list and wraps round at its ends", (): void => {
		assert.strictEqual(neighbourSlug("projects", "farmbot", 1), "compression-belt");
		assert.strictEqual(neighbourSlug("projects", "farmbot", -1), "general-angulator");
		assert.strictEqual(neighbourSlug("projects", "general-angulator", 1), "farmbot");
		const shared = "linear-induction-motors-in-transit-application";
		assert.strictEqual(neighbourSlug("papers", shared, 1), "natural-language-human-robot-interaction");
		assert.strictEqual(neighbourSlug("presentations", shared, 1), "low-cost-mems-imu-calibration-review");
	});

	it("has no neighbour in a list of one", (): void => {
		const sections = buildResearchSections(buildResearchContent([], [], [{ _id: "a", title: "Only" }]));
		const location = locate(sections, { list: "projects", item: "a" });
		assert.ok(location);
		assert.strictEqual(neighbour(location, 1), undefined);
	});
});

describe("research citations in the explorer", (): void => {
	it("leads every citation to its own reference and every reference back to its entry", (): void => {
		PAGE.references.forEach((entry) => {
			const selection = referenceSelection(SECTIONS, entry.referenceAnchor);
			assert.ok(selection, entry.id);
			assert.deepStrictEqual(open(addressOf(selection)), selection);
			const group = PAGE.referenceGroups.find(({ id }) => id === selection.item);
			assert.ok(group?.entries.some(({ number }) => number === entry.number));
			const cited = entrySelection(SECTIONS, entry.id);
			assert.ok(cited);
			assert.strictEqual(locate(SECTIONS, cited)?.item.title, entry.title);
		});
	});

	it("names the Contents groups that show the selected entry", (): void => {
		assert.deepStrictEqual(openGroupsFor(SECTIONS, { list: "filed-patents", item: "202641011673" }), [
			"section-patents",
			"list-filed-patents",
		]);
		assert.deepStrictEqual(openGroupsFor(SECTIONS, undefined), []);
	});
});

describe("research entry details", (): void => {
	const facts = (entry: ResearchEntry | undefined): string[][] =>
		(entry?.facts ?? []).map(({ label, value }) => [label, value]);

	it("shows publication and conference details together for a paper that has both", (): void => {
		assert.deepStrictEqual(facts(PAGE.publishedPapers[1]), [
			[
				"Published in",
				"Intelligent Control, Robotics, and Industrial Automation, Lecture Notes in Electrical Engineering, pp. 291–302",
			],
			["Publisher", "Springer Nature Singapore"],
			["Date", "10 February 2026"],
			["DOI", "10.1007/978-981-95-2901-8_22"],
			["Presented at", "RCAAI Conference"],
			["Status", "Presented and published"],
		]);
	});

	it("shows only what is known", (): void => {
		assert.deepStrictEqual(facts(PAGE.conferencePapers[0]), [
			["Presented at", "AICECS Conference"],
			["Status", "Presented"],
		]);
		assert.deepStrictEqual(facts(PAGE.publishedPatents[0]), [
			["Patent No.", "202541096708"],
			["Status", "Published"],
		]);
		assert.deepStrictEqual(facts(PAGE.filedPatents[13]), [
			["Application No.", "202541126452"],
			["Status", "CS Filed"],
			["Filing date", "13 December 2025"],
		]);
		const bare = buildResearchContent([], [{ _id: "x", title: "Bare", category: "filed" }]);
		assert.deepStrictEqual(facts(bare.filedPatents[0]), [
			["Application No.", MISSING],
			["Status", "Filed"],
		]);
	});
});
