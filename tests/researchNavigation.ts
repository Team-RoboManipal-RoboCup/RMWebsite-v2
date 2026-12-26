import "mocha";

import * as assert from "assert";

import { buildResearchContent } from "../src/lib/research";
import { RESEARCH_CONTRIBUTORS } from "../src/lib/researchContributors";
import {
	addressOf,
	buildResearchSections,
	contributionsOf,
	defaultView,
	filterView,
	INDEX_PAGE_SIZE,
	indexPage,
	locate,
	parseAddress,
	readSaved,
	type ResearchAddress,
	type ResearchFilterId,
	type ResearchSectionId,
	type ResearchView,
	searchReferences,
	step,
	turnPage,
	viewOf,
} from "../src/lib/researchNavigation";
import { RESEARCH_PAPERS } from "../src/lib/researchPapers";
import { RESEARCH_PATENTS } from "../src/lib/researchPatents";
import { RESEARCH_PROJECTS } from "../src/lib/researchProjects";

const PAGE = buildResearchContent(RESEARCH_PAPERS, RESEARCH_PATENTS, RESEARCH_PROJECTS, RESEARCH_CONTRIBUTORS);
const SECTIONS = buildResearchSections(PAGE);

function first(section: ResearchSectionId, filter: ResearchFilterId): ResearchView {
	const found = SECTIONS.find(({ id }) => id === section)?.filters.find(({ id }) => id === filter);
	assert.ok(found, `${section}/${filter}`);
	return filterView(section, found);
}

function read(address: string): ResearchView {
	const params = new URLSearchParams(address.split("?")[1]);
	const value: ResearchAddress = {
		section: params.get("section"),
		item: params.get("item"),
		page: params.get("page"),
		ref: params.get("ref"),
	};
	return parseAddress(SECTIONS, value);
}

describe("research sections and filters", (): void => {
	it("counts each record once, however many filters list it", (): void => {
		assert.deepStrictEqual(
			SECTIONS.map(({ id, count, filters }) => [id, count, filters.map(({ id: f, items }) => [f, items.length])]),
			[
				["projects", 5, [["all", 5]]],
				[
					"papers",
					10,
					[
						["all", 10],
						["published", 3],
						["presented", 9],
					],
				],
				[
					"patents",
					22,
					[
						["published", 8],
						["filed", 14],
					],
				],
			]
		);
	});

	it("includes a new record everywhere without other changes", (): void => {
		const page = buildResearchContent(
			[
				...RESEARCH_PAPERS,
				{ _id: "new", title: "New Paper", authors: ["Riya Tilekar"], presentations: [{ conference: "ICRA" }] },
			],
			RESEARCH_PATENTS,
			RESEARCH_PROJECTS
		);
		const papers = buildResearchSections(page)[1];
		assert.deepStrictEqual([papers.count, papers.filters.map(({ items }) => items.length)], [11, [11, 3, 10]]);
		const found = searchReferences(page.references, "icra riya");
		assert.deepStrictEqual(
			found.map(({ id }) => id),
			["new"]
		);
		assert.strictEqual(contributionsOf(page.references, found[0].people[0].id).papers.length, 1);
	});

	it("copes with an empty dataset", (): void => {
		const sections = buildResearchSections(buildResearchContent([], [], []));
		sections.forEach(({ id }) => {
			const view = defaultView(sections, id);
			assert.strictEqual(view.item, undefined);
			assert.strictEqual(step(sections, view, 1), undefined);
			assert.strictEqual(turnPage(sections, view, 1), undefined);
			assert.deepStrictEqual(parseAddress(sections, { section: id, item: "gone" }), view);
		});
	});

	it("gives entries that share a slug their own addresses", (): void => {
		const twins = ["a", "b"].map((id) => ({ _id: id, title: "Rover", slug: "rover" }));
		const sections = buildResearchSections(buildResearchContent([], [], twins));
		assert.deepStrictEqual(
			sections[0].filters[0].items.map(({ slug }) => slug),
			["rover", "rover-2"]
		);
	});
});

describe("research stepping and pages", (): void => {
	it("walks each filter in order and wraps at both ends without leaving it", (): void => {
		SECTIONS.forEach(({ id, filters }) =>
			filters.forEach((filter) => {
				let view: ResearchView = { ...filterView(id, filter), reading: true };
				const seen = filter.items.map(() => {
					const { item } = view;
					view = step(SECTIONS, view, 1) ?? view;
					return item;
				});
				assert.deepStrictEqual(
					seen,
					filter.items.map((item) => item.id)
				);
				assert.strictEqual(view.item, filter.items[0].id);
				assert.strictEqual(step(SECTIONS, view, -1)?.item, filter.items[filter.items.length - 1].id);
			})
		);
	});

	it("turns index pages of four and stops at the ends", (): void => {
		assert.strictEqual(INDEX_PAGE_SIZE, 4);
		let view: ResearchView | undefined = first("patents", "filed");
		assert.strictEqual(turnPage(SECTIONS, view, -1), undefined);
		const starts: number[] = [];
		while (view) {
			const { filter, index } = locate(SECTIONS, view);
			const page = indexPage(filter, index);
			assert.strictEqual(page.pages, 4);
			starts.push(page.start, page.items.length);
			view = turnPage(SECTIONS, view, 1);
		}
		assert.deepStrictEqual(starts, [0, 4, 4, 4, 8, 4, 12, 2]);
	});
});

describe("research addresses", (): void => {
	it("gives every view its own address and reads it back", (): void => {
		const seen = new Set<string>();
		SECTIONS.forEach(({ id, filters }) =>
			filters.forEach((filter) =>
				filter.items.forEach((item) => {
					const view: ResearchView = { section: id, filter: filter.id, item: item.id, reading: true };
					const address = addressOf(SECTIONS, view);
					assert.ok(!seen.has(address), address);
					seen.add(address);
					assert.deepStrictEqual(read(address), view);
				})
			)
		);
	});

	it("keeps the paper index page in the address", (): void => {
		const second = turnPage(SECTIONS, first("papers", "all"), 1);
		assert.ok(second);
		assert.strictEqual(addressOf(SECTIONS, second), "/research?section=papers&page=2");
		assert.deepStrictEqual(read("/research?section=papers&page=2"), second);
		assert.deepStrictEqual(read("/research?section=papers&page=99"), first("papers", "all"));
	});

	it("still opens addresses shared from the earlier page", (): void => {
		const cited = PAGE.references[11];
		const address = `/research?section=references&ref=${cited.referenceAnchor.replace(/^ref-/, "")}`;
		assert.strictEqual(read(address).item, cited.id);
		assert.strictEqual(read(address).section, "patents");
		assert.strictEqual(read("/research?section=presentations").filter, "presented");
	});

	it("follows a patent that has moved to the other category", (): void => {
		const filed = locate(SECTIONS, first("patents", "filed")).item;
		assert.ok(filed);
		assert.deepStrictEqual(read(`/research?section=patents&item=${filed.slug}`), {
			section: "patents",
			filter: "filed",
			item: filed.id,
			reading: true,
		});
	});

	it("opens the first project for anything unknown", (): void => {
		["/research", "/research?section=nope", "/research?item=nope", "/research?section=references&ref=nope"].forEach(
			(address) => assert.deepStrictEqual(read(address), defaultView(SECTIONS, "projects"), address)
		);
	});

	it("stays in the current filter when it lists the record, and leaves it otherwise", (): void => {
		const shared = locate(SECTIONS, first("papers", "published")).filter.items[1].id;
		assert.strictEqual(viewOf(SECTIONS, shared, first("papers", "presented"))?.filter, "presented");
		assert.strictEqual(viewOf(SECTIONS, shared, first("patents", "filed"))?.filter, "all");
		assert.strictEqual(viewOf(SECTIONS, "gone"), undefined);
	});
});

describe("remembered reading position", (): void => {
	const patent = locate(SECTIONS, first("patents", "filed")).filter.items[13];
	const saved = {
		current: "patents",
		sections: {
			patents: { view: { section: "patents", filter: "filed", item: patent.id, reading: true }, y: 640, note: 1 },
			papers: { view: { section: "papers", filter: "published", item: "deleted-paper", reading: true }, y: 90 },
		},
		indexY: 210,
	};

	it("restores positions by document id and drops entries that no longer exist", (): void => {
		const restored = readSaved(SECTIONS, JSON.stringify(saved));
		assert.strictEqual(restored?.current, "patents");
		assert.strictEqual(restored.sections.patents?.view.item, patent.id);
		assert.strictEqual(restored.sections.patents.y, 640);
		assert.strictEqual(restored.sections.patents.note, 1);
		assert.strictEqual(restored.sections.papers, undefined);
		assert.strictEqual(restored.indexY, 210);
	});

	it("ignores anything unreadable", (): void => {
		[null, "", "{", "[]", "7", '{"current":"patents"}', '{"current":"x","sections":{}}'].forEach((raw) =>
			assert.strictEqual(readSaved(SECTIONS, raw), undefined, String(raw))
		);
	});
});

describe("reference search", (): void => {
	const ids = (query: string): number[] => searchReferences(PAGE.references, query).map(({ number }) => number);

	it("finds references by title, person, number, patent number, DOI and venue", (): void => {
		assert.strictEqual(ids("").length, 32);
		assert.deepStrictEqual(ids("[12]"), [12]);
		assert.deepStrictEqual(ids("462752-001"), [12]);
		assert.deepStrictEqual(ids("10.1109/access"), [1]);
		assert.deepStrictEqual(ids("ieee access"), [1]);
		assert.deepStrictEqual(ids("linear  INDUCTION"), [2]);
		assert.ok(ids("nayana prabhu").includes(1));
		assert.deepStrictEqual(ids("zzz"), []);
	});
});
