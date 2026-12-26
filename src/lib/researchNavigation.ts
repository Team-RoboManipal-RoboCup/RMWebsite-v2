import {
	citationRange,
	type ReferenceGroup,
	type ResearchContent,
	type ResearchEntry,
	type ResearchProjectEntry,
} from "./research";

/**
 * Navigation model for /research: the Contents tree, the selected entry and its address.
 *
 * Contents has four sections. Papers and patents each hold two lists, so a paper that was published and
 * presented appears in both and keeps its place in whichever list it was opened from. Every entry has an
 * address such as /research?section=projects&item=farmbot; the previous and next arrows move within one list.
 */

export type ResearchSectionId = "projects" | "papers" | "patents" | "references";
export type ResearchListId = "projects" | "papers" | "presentations" | "patents" | "filed-patents" | "references";

export type ResearchTarget =
	| { readonly kind: "project"; readonly project: ResearchProjectEntry }
	| { readonly kind: "entry"; readonly entry: ResearchEntry }
	| { readonly kind: "references"; readonly group: ReferenceGroup };

export interface ResearchNavItem {
	/** Name used in the address, unique within its list. */
	readonly slug: string;
	readonly title: string;
	/** Muted text beside the title, e.g. the citation range of a reference group. */
	readonly meta?: string;
	readonly target: ResearchTarget;
}

export interface ResearchList {
	readonly id: ResearchListId;
	/** Subsection heading; empty for a section with a single list. */
	readonly label: string;
	/** One entry of this list, for the arrows' accessible names, e.g. "filed patent". */
	readonly itemName: string;
	readonly items: readonly ResearchNavItem[];
}

export interface ResearchSection {
	readonly id: ResearchSectionId;
	readonly numeral: string;
	readonly label: string;
	readonly lists: readonly ResearchList[];
}

export interface ResearchSelection {
	readonly list: ResearchListId;
	readonly item: string;
	/** References only: the reference to point out, as its entry's anchor. */
	readonly reference?: string;
}

/** The address parameters as they arrive, on the server or in the browser. */
export interface ResearchAddress {
	readonly section?: string | null;
	readonly item?: string | null;
	readonly ref?: string | null;
}

export interface ResearchStatistic {
	readonly section: ResearchSectionId;
	readonly label: string;
	readonly count: number;
}

/** Two documents may share a slug by mistake; the later ones get a suffix so each keeps its own address. */
function withUniqueSlugs(items: readonly ResearchNavItem[]): ResearchNavItem[] {
	const used = new Set<string>();
	return items.map((item) => {
		let slug = item.slug;
		for (let copy = 2; used.has(slug); copy += 1) slug = `${item.slug}-${copy}`;
		used.add(slug);
		return slug === item.slug ? item : { ...item, slug };
	});
}

function entryItems(entries: readonly ResearchEntry[]): ResearchNavItem[] {
	return withUniqueSlugs(
		entries.map((entry) => ({ slug: entry.slug, title: entry.title, target: { kind: "entry", entry } }))
	);
}

/** The Contents tree, in page order. Empty lists and sections are left out. */
export function buildResearchSections(content: ResearchContent): ResearchSection[] {
	const sections: ResearchSection[] = [
		{
			id: "projects",
			numeral: "I",
			label: "Research Projects",
			lists: [
				{
					id: "projects",
					label: "",
					itemName: "project",
					items: withUniqueSlugs(
						content.projects.map((project) => ({
							slug: project.slug,
							title: project.title,
							target: { kind: "project", project },
						}))
					),
				},
			],
		},
		{
			id: "papers",
			numeral: "II",
			label: "Research Papers",
			lists: [
				{
					id: "papers",
					label: "Published Papers",
					itemName: "published paper",
					items: entryItems(content.publishedPapers),
				},
				{
					id: "presentations",
					label: "Papers Presented at Conferences",
					itemName: "conference paper",
					items: entryItems(content.conferencePapers),
				},
			],
		},
		{
			id: "patents",
			numeral: "III",
			label: "Patents",
			lists: [
				{
					id: "patents",
					label: "Published Patents",
					itemName: "published patent",
					items: entryItems(content.publishedPatents),
				},
				{
					id: "filed-patents",
					label: "Filed Patents",
					itemName: "filed patent",
					items: entryItems(content.filedPatents),
				},
			],
		},
		{
			id: "references",
			numeral: "IV",
			label: "References",
			lists: [
				{
					id: "references",
					label: "",
					itemName: "reference list",
					items: content.referenceGroups.map((group) => ({
						slug: group.id,
						title: group.label,
						meta: citationRange(group.entries),
						target: { kind: "references", group },
					})),
				},
			],
		},
	];
	return sections
		.map((section) => ({ ...section, lists: section.lists.filter((list) => list.items.length > 0) }))
		.filter((section) => section.lists.length > 0);
}

/** Totals for the page header, each record counted once however many lists it appears in. */
export function researchStatistics(content: ResearchContent): ResearchStatistic[] {
	const unique = (entries: readonly { readonly id: string }[]): number =>
		new Set(entries.map((entry) => entry.id)).size;
	return [
		{ section: "projects", label: "Projects", count: unique(content.projects) },
		{
			section: "papers",
			label: "Papers",
			count: unique([...content.publishedPapers, ...content.conferencePapers]),
		},
		{
			section: "patents",
			label: "Patents",
			count: unique([...content.publishedPatents, ...content.filedPatents]),
		},
	];
}

export interface ResearchLocation {
	readonly section: ResearchSection;
	readonly list: ResearchList;
	readonly index: number;
	readonly item: ResearchNavItem;
}

export function locate(
	sections: readonly ResearchSection[],
	selection: Pick<ResearchSelection, "list" | "item">
): ResearchLocation | undefined {
	for (const section of sections) {
		const list = section.lists.find((candidate) => candidate.id === selection.list);
		const index = list ? list.items.findIndex((item) => item.slug === selection.item) : -1;
		if (list && index >= 0) return { section, list, index, item: list.items[index] };
	}
	return undefined;
}

/** The first entry of a section, or of the whole page (the first research project) when none is given. */
export function firstOf(
	sections: readonly ResearchSection[],
	id?: ResearchSectionId | ResearchListId
): ResearchSelection | undefined {
	const list =
		sections.flatMap((section) => section.lists).find((candidate) => candidate.id === id) ??
		sections.find((section) => section.id === id)?.lists[0] ??
		(id === undefined ? sections[0]?.lists[0] : undefined);
	return list ? { list: list.id, item: list.items[0].slug } : undefined;
}

/** The reference list that holds a citation, with that reference pointed out. */
export function referenceSelection(
	sections: readonly ResearchSection[],
	anchor: string
): ResearchSelection | undefined {
	const items = sections.find((section) => section.id === "references")?.lists[0]?.items ?? [];
	const holder = items.find(
		({ target }) =>
			target.kind === "references" && target.group.entries.some((entry) => entry.referenceAnchor === anchor)
	);
	return holder ? { list: "references", item: holder.slug, reference: anchor } : undefined;
}

/** Where an entry is first listed; used to go from a reference to what it cites. */
export function entrySelection(sections: readonly ResearchSection[], entryId: string): ResearchSelection | undefined {
	for (const list of sections.flatMap((section) => section.lists)) {
		const item = list.items.find(({ target }) => target.kind === "entry" && target.entry.id === entryId);
		if (item) return { list: list.id, item: item.slug };
	}
	return undefined;
}

/**
 * Reads an address. An entry that has moved to another list (a filed patent that is now published) is still
 * found; an unknown entry opens the first of its section, and anything else opens the first project.
 */
export function parseAddress(
	sections: readonly ResearchSection[],
	address: ResearchAddress
): ResearchSelection | undefined {
	const lists = sections.flatMap((section) => section.lists);
	const wanted = lists.find((list) => list.id === address.section);
	if (address.section === "references" && address.ref) {
		const cited = referenceSelection(sections, `ref-${address.ref}`);
		if (cited) return cited;
	}
	const { item } = address;
	if (item) {
		const holder = [...(wanted ? [wanted] : []), ...lists].find((list) =>
			list.items.some((candidate) => candidate.slug === item)
		);
		if (holder) return { list: holder.id, item };
	}
	return (wanted ? firstOf(sections, wanted.id) : undefined) ?? firstOf(sections);
}

export function addressOf(selection: ResearchSelection): string {
	const params = new URLSearchParams({ section: selection.list, item: selection.item });
	if (selection.reference) params.set("ref", selection.reference.replace(/^ref-/, ""));
	return `/research?${params.toString()}`;
}

export function sameSelection(a: ResearchSelection | undefined, b: ResearchSelection | undefined): boolean {
	return a?.list === b?.list && a?.item === b?.item && a?.reference === b?.reference;
}

/** The entry before or after this one in its list, wrapping round; undefined when it is the only one. */
export function neighbour(location: ResearchLocation, step: 1 | -1): ResearchNavItem | undefined {
	const { items } = location.list;
	return items.length > 1 ? items[(location.index + step + items.length) % items.length] : undefined;
}

/** Contents groups are keyed by kind, because a section and its first list can share an id. */
export function sectionKey(id: ResearchSectionId): string {
	return `section-${id}`;
}

export function listKey(id: ResearchListId): string {
	return `list-${id}`;
}

/** The Contents groups that must be open for the selected entry to be visible. */
export function openGroupsFor(
	sections: readonly ResearchSection[],
	selection: ResearchSelection | undefined
): string[] {
	const location = selection ? locate(sections, selection) : undefined;
	return location ? [sectionKey(location.section.id), listKey(location.list.id)] : [];
}
