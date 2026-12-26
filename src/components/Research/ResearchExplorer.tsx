"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ResearchContent } from "@/lib/research";
import {
	addressOf,
	buildResearchSections,
	entrySelection,
	listKey,
	locate,
	openGroupsFor,
	parseAddress,
	type ResearchAddress,
	type ResearchList,
	type ResearchSection,
	type ResearchSelection,
	researchStatistics,
	sameSelection,
	sectionKey,
} from "@/lib/researchNavigation";

import styles from "./Research.module.css";
import ResearchArticle, { type ReturnPoint } from "./ResearchArticle";
import ResearchContents from "./ResearchContents";
import ResearchHeader from "./ResearchHeader";
import type { NavigationSource } from "./ResearchLink";

/** Height of the site's fixed navigation bar plus a little air. */
const TOP_OFFSET = 88;
const FOLD_MS = 240;
const ADDRESS_EVENT = "research-address-change";

function browserAddress(): ResearchAddress {
	const params = new URLSearchParams(window.location.search);
	return { section: params.get("section"), item: params.get("item"), ref: params.get("ref") };
}

let announcing = false;

/**
 * Browsers report Back and Forward but not address changes made by scripts, such as Next.js following the
 * site menu's link to this page. This adds an event for those. It is set up once and stays, because other
 * scripts (Vercel Analytics) wrap the same two functions and must not be undone.
 */
function announceAddressChanges(): void {
	if (announcing) return;
	announcing = true;
	const { history } = window;
	const push = history.pushState.bind(history);
	const replace = history.replaceState.bind(history);
	const announce = (): void => {
		window.setTimeout(() => window.dispatchEvent(new Event(ADDRESS_EVENT)), 0);
	};
	history.pushState = (...args: Parameters<History["pushState"]>): void => {
		push(...args);
		announce();
	};
	history.replaceState = (...args: Parameters<History["replaceState"]>): void => {
		replace(...args);
		announce();
	};
}

/** Moves the page only when the element is hidden under the navigation bar or low on the screen. */
function bringIntoView(element: HTMLElement, instant: boolean): void {
	const { top } = element.getBoundingClientRect();
	if (top >= TOP_OFFSET - 24 && top <= window.innerHeight * 0.6) return;
	const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
	window.scrollTo({ top: top + window.scrollY - TOP_OFFSET, behavior: instant || reduce ? "instant" : "smooth" });
}

/** Scrolls the Contents sidebar, never the page, so the selected entry is visible in it. */
function revealInContents(nav: HTMLElement): void {
	const current = nav.querySelector<HTMLElement>('[aria-current="page"]');
	if (!current || nav.scrollHeight <= nav.clientHeight) return;
	const box = nav.getBoundingClientRect();
	const row = current.getBoundingClientRect();
	if (row.top < box.top || row.bottom > box.bottom) nav.scrollTop += row.top - box.top - box.height / 3;
}

/**
 * /research as an explorer: title and totals, the Contents list, and one selected entry at a time.
 *
 * The selected entry is the page address (?section=...&item=...). The server renders whichever entry the
 * address names; after that, choosing another changes the entry and the address here, without a page load,
 * and Back and Forward move between the entries visited.
 */
export default function ResearchExplorer({
	content,
	address,
}: {
	readonly content: ResearchContent;
	readonly address: ResearchAddress;
}): React.JSX.Element {
	const sections = useMemo(() => buildResearchSections(content), [content]);
	const statistics = useMemo(() => researchStatistics(content), [content]);
	const [selection, setSelection] = useState(() => parseAddress(sections, address));
	const [openGroups, setOpenGroups] = useState<readonly string[]>(() => openGroupsFor(sections, selection));
	const [menuOpen, setMenuOpen] = useState(false);
	/** Closing on selection skips the animation, so the entry is already in place when it is scrolled to. */
	const [menuInstant, setMenuInstant] = useState(false);
	const [initial, setInitial] = useState(true);
	const [returnTo, setReturnTo] = useState<ReturnPoint | undefined>(undefined);
	const selectionRef = useRef(selection);
	const pending = useRef<NavigationSource | null>(null);
	const navRef = useRef<HTMLElement>(null);
	const readerRef = useRef<HTMLDivElement>(null);
	/** Counts selections, so following the same citation twice points the reference out again. */
	const [visit, setVisit] = useState(0);

	const show = useCallback(
		(next: ResearchSelection, source: NavigationSource | null): void => {
			const previous = selectionRef.current;
			if (previous && previous.list !== "references" && next.list === "references") {
				const from = locate(sections, previous);
				if (from) setReturnTo({ selection: previous, title: from.item.title });
			}
			selectionRef.current = next;
			pending.current = source;
			setSelection(next);
			setVisit((count) => count + 1);
			setInitial(false);
			const needed = openGroupsFor(sections, next);
			setOpenGroups((open) => {
				if (needed.every((key) => open.includes(key))) return open;
				// Within the list being read, only add; a jump elsewhere leaves just the new entry's groups open.
				return source === "contents" || source === "arrow" ? [...new Set([...open, ...needed])] : needed;
			});
		},
		[sections]
	);

	const navigate = useCallback(
		(next: ResearchSelection, source: NavigationSource): void => {
			if (!sameSelection(next, selectionRef.current)) {
				// Next.js keeps its own router data in the history state and needs it to handle Back and Forward.
				window.history.pushState(window.history.state, "", addressOf(next));
			}
			setMenuInstant(true);
			setMenuOpen(false);
			show(next, source);
		},
		[show]
	);

	// Follow address changes made elsewhere: Back and Forward, and the site menu's own link to /research.
	useEffect(() => {
		const sync = (): void => {
			if (window.location.pathname !== "/research") return;
			const next = parseAddress(sections, browserAddress());
			if (next && !sameSelection(next, selectionRef.current)) show(next, null);
		};
		announceAddressChanges();
		window.addEventListener(ADDRESS_EVENT, sync);
		window.addEventListener("popstate", sync);
		// Coming back from another page restores this one as it was first loaded; the address is what counts.
		sync();
		return (): void => {
			window.removeEventListener(ADDRESS_EVENT, sync);
			window.removeEventListener("popstate", sync);
		};
	}, [sections, show]);

	// After an entry changes: bring it into view and put the keyboard where the reader now is.
	useEffect(() => {
		const source = pending.current;
		pending.current = null;
		const reader = readerRef.current;
		if (visit === 0 && !selection?.reference) return undefined;
		const cited = selection?.reference ? document.getElementById(selection.reference) : null;
		const heading = document.getElementById("research-entry");
		if (cited) {
			bringIntoView(cited, true);
			if (source) cited.focus({ preventScroll: true });
		} else if (source && reader) {
			bringIntoView(reader, source !== "arrow");
			// From the sidebar or the arrows the keyboard stays put, so entries can be stepped through. The folding
			// menu of smaller screens closes on selection, so there the reader moves on to the entry.
			const menuToggle = navRef.current?.querySelector<HTMLElement>("[data-menu-toggle]");
			const folding = !!menuToggle && menuToggle.offsetParent !== null;
			if (source === "jump" || (source === "contents" && folding)) heading?.focus({ preventScroll: true });
		}
		const timer = window.setTimeout(() => navRef.current && revealInContents(navRef.current), FOLD_MS);
		return (): void => window.clearTimeout(timer);
	}, [selection, visit]);

	const toggleSection = useCallback((section: ResearchSection): void => {
		const key = sectionKey(section.id);
		setOpenGroups((open) => {
			if (open.includes(key)) return open.filter((item) => item !== key);
			// A section opens onto entries, not onto more closed headings.
			const lists = section.lists.map((list) => listKey(list.id));
			return [...open, key, ...(lists.some((list) => open.includes(list)) ? [] : lists.slice(0, 1))];
		});
	}, []);

	const toggleList = useCallback((list: ResearchList): void => {
		const key = listKey(list.id);
		setOpenGroups((open) => (open.includes(key) ? open.filter((item) => item !== key) : [...open, key]));
	}, []);

	const location = selection ? locate(sections, selection) : undefined;
	return (
		<div className={styles.page}>
			<ResearchHeader statistics={statistics} sections={sections} navigate={navigate} />
			<div className={styles.explorer}>
				<ResearchContents
					sections={sections}
					selection={selection}
					openGroups={openGroups}
					toggleSection={toggleSection}
					toggleList={toggleList}
					menuOpen={menuOpen}
					menuInstant={menuInstant}
					toggleMenu={(): void => {
						setMenuInstant(false);
						setMenuOpen((open) => !open);
					}}
					navigate={navigate}
					navRef={navRef}
				/>
				<div ref={readerRef} className={styles.reader}>
					{location && (
						<ResearchArticle
							visit={visit}
							sections={sections}
							location={location}
							reference={selection?.reference}
							returnTo={returnTo ?? defaultReturn(sections, location, selection)}
							navigate={navigate}
							initial={initial}
						/>
					)}
				</div>
			</div>
		</div>
	);
}

/** When a reference is opened by its address, there is no earlier entry; offer the one it cites. */
function defaultReturn(
	sections: readonly ResearchSection[],
	location: NonNullable<ReturnType<typeof locate>>,
	selection: ResearchSelection | undefined
): ReturnPoint | undefined {
	const { target } = location.item;
	if (target.kind !== "references" || !selection?.reference) return undefined;
	const entry = target.group.entries.find((candidate) => candidate.referenceAnchor === selection.reference);
	const cited = entry ? entrySelection(sections, entry.id) : undefined;
	return entry && cited ? { selection: cited, title: entry.title } : undefined;
}
