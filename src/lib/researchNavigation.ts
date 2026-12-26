import type { ResearchContent, ResearchEntry, ResearchProjectEntry } from "./research";

/**
 * Navigation model for /research: three sections (projects, papers, patents), the filters inside them, the
 * entry being read and its address.
 *
 * A filter is a list of its own: Previous and Next, the page numbers and the "03 / 14" counter all stay inside it. A
 * paper that was presented and then published is one entry; it appears under both filters and is counted once.
 */

export type ResearchSectionId = "projects" | "papers" | "patents";
export type ResearchFilterId = "all" | "published" | "presented" | "filed";

export interface ResearchItem {
	/** Document id: stable however entries are renamed or reordered. */
	readonly id: string;
	/** Name used in the address, unique within its section. */
	readonly slug: string;
	readonly title: string;
	readonly project?: ResearchProjectEntry;
	readonly entry?: ResearchEntry;
}

export interface ResearchFilter {
	readonly id: ResearchFilterId;
	/** "All", "Published", ...; also the word before "Patents" in the index heading. */
	readonly label: string;
	readonly items: readonly ResearchItem[];
}

export interface ResearchSection {
	readonly id: ResearchSectionId;
	readonly numeral: string;
	/** "Research Projects" */
	readonly label: string;
	/** "Projects" */
	readonly shortLabel: string;
	/** Each record once, however many filters it appears under. */
	readonly count: number;
	readonly filters: readonly ResearchFilter[];
}

export interface ResearchView {
	readonly section: ResearchSectionId;
	readonly filter: ResearchFilterId;
	/** The selected entry (document id); undefined when the filter is empty. */
	readonly item?: string;
	/** Papers only: true while a paper is open, false on the paper index. Always true elsewhere. */
	readonly reading: boolean;
}

/** The address parameters as they arrive, on the server or in the browser. */
export interface ResearchAddress {
	readonly section?: string | null;
	readonly item?: string | null;
	readonly page?: string | null;
	readonly ref?: string | null;
}

/** Entries on one page of the paper and patent indexes. */
export const INDEX_PAGE_SIZE = 4;

/** Two documents may share a slug by mistake; the later ones get a suffix so each keeps its own address. */
function withUniqueSlugs(items: readonly ResearchItem[]): ResearchItem[] {
	const used = new Set<string>();
	return items.map((item) => {
		let slug = item.slug;
		for (let copy = 2; used.has(slug); copy += 1) slug = `${item.slug}-${copy}`;
		used.add(slug);
		return slug === item.slug ? item : { ...item, slug };
	});
}

/** The given entries as the items already made for the section, each record once. */
function pick(items: readonly ResearchItem[], entries: readonly ResearchEntry[]): ResearchItem[] {
	return [...new Set(entries.map(({ id }) => id))]
		.map((id) => items.find((item) => item.id === id))
		.filter((item): item is ResearchItem => item !== undefined);
}

export function buildResearchSections(content: ResearchContent): ResearchSection[] {
	const projects = withUniqueSlugs(
		content.projects.map((project) => ({ id: project.id, slug: project.slug, title: project.title, project }))
	);
	const itemsOf = (kind: ResearchEntry["kind"]): ResearchItem[] =>
		withUniqueSlugs(
			content.references
				.filter((entry) => entry.kind === kind)
				.map((entry) => ({ id: entry.id, slug: entry.slug, title: entry.title, entry }))
		);
	const papers = itemsOf("paper");
	const patents = itemsOf("patent");
	return [
		{
			id: "projects",
			numeral: "I",
			label: "Research Projects",
			shortLabel: "Projects",
			count: projects.length,
			filters: [{ id: "all", label: "All", items: projects }],
		},
		{
			id: "papers",
			numeral: "II",
			label: "Research Papers",
			shortLabel: "Papers",
			count: papers.length,
			filters: [
				{ id: "all", label: "All", items: papers },
				{ id: "published", label: "Published", items: pick(papers, content.publishedPapers) },
				{ id: "presented", label: "Presented", items: pick(papers, content.conferencePapers) },
			],
		},
		{
			id: "patents",
			numeral: "III",
			label: "Patents",
			shortLabel: "Patents",
			count: patents.length,
			filters: [
				{ id: "published", label: "Published", items: pick(patents, content.publishedPatents) },
				{ id: "filed", label: "Filed", items: pick(patents, content.filedPatents) },
			],
		},
	];
}

export function sectionOf(sections: readonly ResearchSection[], id: ResearchSectionId): ResearchSection {
	return sections.find((section) => section.id === id) ?? sections[0];
}

export interface ResearchLocation {
	readonly section: ResearchSection;
	readonly filter: ResearchFilter;
	/** Position in the filter; -1 when it is empty. */
	readonly index: number;
	readonly item?: ResearchItem;
}

export function locate(sections: readonly ResearchSection[], view: ResearchView): ResearchLocation {
	const section = sectionOf(sections, view.section);
	const filter = section.filters.find(({ id }) => id === view.filter) ?? section.filters[0];
	const index = filter.items.findIndex(({ id }) => id === view.item);
	return { section, filter, index, item: filter.items[index] };
}

/** Where a section starts: its first filter with entries, on the first entry (the index, for papers). */
export function defaultView(sections: readonly ResearchSection[], id: ResearchSectionId): ResearchView {
	const { filters } = sectionOf(sections, id);
	const filter = filters.find(({ items }) => items.length > 0) ?? filters[0];
	return filterView(id, filter);
}

export function filterView(section: ResearchSectionId, filter: ResearchFilter): ResearchView {
	return { section, filter: filter.id, item: filter.items[0]?.id, reading: section !== "papers" };
}

/** Opens a record from anywhere, staying in the current filter when it is listed there. */
export function viewOf(
	sections: readonly ResearchSection[],
	id: string,
	current?: ResearchView
): ResearchView | undefined {
	for (const section of sections) {
		const holders = section.filters.filter(({ items }) => items.some((item) => item.id === id));
		if (holders.length > 0) {
			const preferred =
				current?.section === section.id ? holders.find((f) => f.id === current.filter) : undefined;
			return { section: section.id, filter: (preferred ?? holders[0]).id, item: id, reading: true };
		}
	}
	return undefined;
}

/** The entry before or after the selected one in its filter, wrapping round; undefined when there is no other. */
export function step(sections: readonly ResearchSection[], view: ResearchView, by: 1 | -1): ResearchView | undefined {
	const { filter, index } = locate(sections, view);
	const { length } = filter.items;
	if (length < 2) return undefined;
	return { ...view, item: filter.items[(Math.max(index, 0) + by + length) % length].id };
}

export interface IndexPage {
	readonly items: readonly ResearchItem[];
	/** Position of the page's first entry in the filter. */
	readonly start: number;
	/** 1-based. */
	readonly page: number;
	readonly pages: number;
}

export function indexPage(filter: ResearchFilter, index: number): IndexPage {
	const start = Math.floor(Math.max(index, 0) / INDEX_PAGE_SIZE) * INDEX_PAGE_SIZE;
	return {
		items: filter.items.slice(start, start + INDEX_PAGE_SIZE),
		start,
		page: start / INDEX_PAGE_SIZE + 1,
		pages: Math.max(1, Math.ceil(filter.items.length / INDEX_PAGE_SIZE)),
	};
}

/** The view after turning the index one page; undefined at either end. */
export function turnPage(
	sections: readonly ResearchSection[],
	view: ResearchView,
	by: 1 | -1
): ResearchView | undefined {
	const { filter, index } = locate(sections, view);
	const target = filter.items[indexPage(filter, index).start + by * INDEX_PAGE_SIZE] as ResearchItem | undefined;
	return target ? { ...view, item: target.id } : undefined;
}

// ---------- Addresses ----------

/** The `section` value of each filter's address. Addresses shared from earlier versions of the page still work. */
const ADDRESS_NAMES: readonly (readonly [string, ResearchSectionId, ResearchFilterId])[] = [
	["projects", "projects", "all"],
	["papers", "papers", "all"],
	["published-papers", "papers", "published"],
	["presentations", "papers", "presented"],
	["patents", "patents", "published"],
	["filed-patents", "patents", "filed"],
];

export function addressOf(sections: readonly ResearchSection[], view: ResearchView): string {
	const { filter, index, item } = locate(sections, view);
	const name = ADDRESS_NAMES.find(([, section, id]) => section === view.section && id === filter.id);
	const params = new URLSearchParams({ section: name?.[0] ?? view.section });
	if (view.reading) {
		if (item) params.set("item", item.slug);
	} else {
		const { page } = indexPage(filter, index);
		if (page > 1) params.set("page", String(page));
	}
	return `/research?${params.toString()}`;
}

/**
 * Reads an address. An entry that has moved to another filter (a filed patent that is now published) is still
 * found; an unknown entry opens its section, and anything else opens the first project.
 */
export function parseAddress(sections: readonly ResearchSection[], address: ResearchAddress): ResearchView {
	const named = ADDRESS_NAMES.find(([name]) => name === address.section);
	const cited = address.section === "references" && address.ref ? `ref-${address.ref}` : undefined;
	// The named section first, in case entries of two sections share a name.
	const ordered = [...sections].sort((a, b) => Number(b.id === named?.[1]) - Number(a.id === named?.[1]));
	for (const section of ordered) {
		for (const { items } of section.filters) {
			const item = items.find(({ slug, entry }) =>
				cited ? entry?.referenceAnchor === cited : !!address.item && slug === address.item
			);
			if (!item) continue;
			const wanted = named && {
				section: named[1],
				filter: named[2],
				reading: true,
			};
			return viewOf(sections, item.id, wanted) ?? defaultView(sections, "projects");
		}
	}
	if (!named) return defaultView(sections, "projects");
	const [, id, filterId] = named;
	const filter = sectionOf(sections, id).filters.find((candidate) => candidate.id === filterId);
	if (!filter || filter.items.length === 0) return defaultView(sections, id);
	const page = Number(address.page);
	const start = id !== "projects" && Number.isInteger(page) && page > 1 ? (page - 1) * INDEX_PAGE_SIZE : 0;
	const first = filterView(id, filter);
	return { ...first, item: (filter.items[start] as ResearchItem | undefined)?.id ?? first.item };
}

export function sameView(a: ResearchView, b: ResearchView): boolean {
	return a.section === b.section && a.filter === b.filter && a.item === b.item && a.reading === b.reading;
}

// ---------- Remembered reading position ----------

/** Where the reader was: the view, how far down, and the margin note left open. */
export interface ReadingState {
	readonly view: ResearchView;
	readonly y: number;
	readonly note?: number;
}

export interface SavedReading {
	readonly current: ResearchSectionId;
	readonly sections: Readonly<Partial<Record<ResearchSectionId, ReadingState>>>;
	/** Scroll position of the paper index, for returning from a paper. */
	readonly indexY: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}

function validReading(
	sections: readonly ResearchSection[],
	id: ResearchSectionId,
	raw: unknown
): ReadingState | undefined {
	if (!isRecord(raw) || !isRecord(raw.view)) return undefined;
	const { filter: filterId, item, reading } = raw.view;
	const filter = sectionOf(sections, id).filters.find((candidate) => candidate.id === filterId);
	// The entry was removed or moved elsewhere: the section opens at its start instead.
	if (!filter?.items.some((candidate) => candidate.id === item)) return undefined;
	return {
		view: {
			section: id,
			filter: filter.id,
			item: String(item),
			reading: id === "papers" ? reading === true : true,
		},
		y: typeof raw.y === "number" && Number.isFinite(raw.y) ? Math.max(0, raw.y) : 0,
		...(typeof raw.note === "number" ? { note: raw.note } : {}),
	};
}

/** Reads what sessionStorage kept, dropping anything that no longer matches the content. */
export function readSaved(sections: readonly ResearchSection[], raw: string | null): SavedReading | undefined {
	if (!raw) return undefined;
	let data: unknown;
	try {
		data = JSON.parse(raw);
	} catch {
		return undefined;
	}
	if (!isRecord(data) || !isRecord(data.sections)) return undefined;
	const stored = data.sections;
	const states: Partial<Record<ResearchSectionId, ReadingState>> = {};
	sections.forEach(({ id }) => {
		const state = validReading(sections, id, stored[id]);
		if (state) states[id] = state;
	});
	const current = sections.find(({ id }) => id === data.current)?.id;
	if (!current) return undefined;
	const indexY = typeof data.indexY === "number" && Number.isFinite(data.indexY) ? Math.max(0, data.indexY) : 0;
	return { current, sections: states, indexY };
}

// ---------- References and contributors ----------

/** Papers and patents matching every word of a search: title, person, [number], patent number, DOI or venue. */
export function searchReferences(references: readonly ResearchEntry[], query: string): ResearchEntry[] {
	const words = query.toLowerCase().split(/\s+/).filter(Boolean);
	return references.filter((entry) => {
		const text = [
			`[${entry.number}]`,
			entry.title,
			...[...entry.people, ...entry.teamPeople].map(({ name }) => name),
			entry.status,
			...entry.facts.map(({ value }) => value),
		]
			.join(" ")
			.toLowerCase();
		return words.every((word) => text.includes(word));
	});
}

export interface Contributions {
	readonly papers: readonly ResearchEntry[];
	readonly patents: readonly ResearchEntry[];
}

/** Everything a person is credited on, in citation order. */
export function contributionsOf(references: readonly ResearchEntry[], personId: string): Contributions {
	const credited = references.filter((entry) =>
		[...entry.people, ...entry.teamPeople].some(({ id }) => id === personId)
	);
	return {
		papers: credited.filter(({ kind }) => kind === "paper"),
		patents: credited.filter(({ kind }) => kind === "patent"),
	};
}

/** Two digits, like the prototype's counters: 01, 02, ... 14. */
export function twoDigits(value: number): string {
	return String(value).padStart(2, "0");
}
