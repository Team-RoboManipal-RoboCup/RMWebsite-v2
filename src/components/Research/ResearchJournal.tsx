"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ResearchContent } from "@/lib/research";
import {
	addressOf,
	buildResearchSections,
	defaultView,
	filterView,
	indexPage,
	locate,
	parseAddress,
	type ReadingState,
	type ResearchAddress,
	type ResearchSectionId,
	type ResearchView,
	sameView,
	step as stepView,
	turnPage as turnedPage,
	viewOf,
} from "@/lib/researchNavigation";

import { currentVisit, onAddressChange, pushAddress, replaceAddress } from "./addressChanges";
import { CitationPreviewProvider } from "./CitationPreview";
import CompactHeader from "./CompactHeader";
import { ArrowOutIcon, ArrowUpIcon, ReturnIcon } from "./icons";
import { PaperIndex, PaperReader, PatentSplit } from "./IndexViews";
import { type JournalActions, JournalContext, type JournalDialogState } from "./journalContext";
import JournalDialog from "./JournalDialog";
import JournalHeader from "./JournalHeader";
import ProjectChapter from "./ProjectChapter";
import { loadReading, storeReading } from "./readingMemory";
import styles from "./Research.module.css";
import { ViewLink } from "./ResearchLink";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";
import { useReadingProgress } from "./useReadingProgress";

const PATH = "/research";
const TRAIL_LIMIT = 20;
const CHAPTER_MS = 220;
const CHAPTER_SHIFT = 10;
const EASING = "cubic-bezier(0.22, 0.68, 0.36, 1)";

/** A place to go back to after following a reference. */
interface TrailPoint extends ReadingState {
	readonly title: string;
}

interface JournalState {
	readonly view: ResearchView;
	readonly direction: 1 | -1;
	/** Counts navigations. */
	readonly move: number;
	/** Counts restored positions, so the margin note that was open is opened again. */
	readonly restored: number;
	readonly note?: number;
	readonly trail: readonly TrailPoint[];
}

/** What happens on screen once the new view is in place. */
interface Arrival {
	/** `entry` moves only the entry; `stage` everything below the divider; `fade` is a change of section. */
	readonly motion: "entry" | "stage" | "fade" | "none";
	/** The index rows changed too. */
	readonly rows?: boolean;
	/**
	 * `start` returns to the beginning of the section, but only when the reader is past it. `entry` does the same,
	 * except that a patent on a phone, which follows its index, is brought up.
	 */
	readonly scroll: "start" | "entry" | "stay" | number;
	readonly focus?: string;
}

interface GoOptions {
	readonly arrival: Arrival;
	readonly direction?: 1 | -1;
	readonly trail?: readonly TrailPoint[];
	readonly note?: number;
	/** Set for Back and Forward: the history entry already exists. */
	readonly visit?: number;
}

function browserAddress(): ResearchAddress {
	const params = new URLSearchParams(window.location.search);
	return {
		section: params.get("section"),
		item: params.get("item"),
		page: params.get("page"),
		ref: params.get("ref"),
	};
}

function reducedMotion(): boolean {
	return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The site has smooth scrolling on; moving to a new entry must not travel through the old one. */
function scrollToY(top: number): void {
	window.scrollTo({ top, behavior: "instant" });
}

function backToTop(): void {
	window.scrollTo({ top: 0, behavior: reducedMotion() ? "instant" : "smooth" });
}

/**
 * /research as an interactive journal: three sections, one entry at a time.
 *
 * The view is the page address. The server renders whichever entry the address names; after that, moving
 * between entries changes the view and the address here without a page load. Each section remembers where it
 * was left, for as long as the browser tab is open.
 */
export default function ResearchJournal({
	content,
	address,
}: {
	readonly content: ResearchContent;
	readonly address: ResearchAddress;
}): React.JSX.Element {
	const sections = useMemo(() => buildResearchSections(content), [content]);
	const [state, setState] = useState<JournalState>(() => ({
		view: parseAddress(sections, address),
		direction: 1,
		move: 0,
		restored: 0,
		trail: [],
	}));
	const [dialog, setDialog] = useState<JournalDialogState | null>(null);
	const latest = useRef(state);
	const arrival = useRef<Arrival | null>(null);
	const note = useRef<number | undefined>(undefined);
	const readings = useRef<Partial<Record<ResearchSectionId, ReadingState>>>({});
	const indexY = useRef(0);
	const visit = useRef(0);
	/** Position and trail of each history entry of this visit, for Back and Forward. */
	const visits = useRef(
		new Map<number, { readonly y: number; readonly note?: number; readonly trail: readonly TrailPoint[] }>()
	);
	const animations = useRef<Animation[]>([]);
	const headRef = useRef<HTMLElement>(null);
	const stageRef = useRef<HTMLDivElement>(null);
	const progressRef = useRef<HTMLDivElement>(null);

	const { view, direction, move, restored, trail } = state;
	const location = useMemo(() => locate(sections, view), [sections, view]);
	const { compact, lastY, measure } = useReadingProgress(headRef, stageRef, progressRef);

	/** Notes where the current section stands. */
	const bookmark = useCallback((y: number): void => {
		const { view: current } = latest.current;
		readings.current[current.section] = { view: current, y, note: note.current };
		if (current.section === "papers" && !current.reading) indexY.current = y;
	}, []);

	const go = useCallback(
		(next: ResearchView, options: GoOptions): void => {
			const from = latest.current;
			bookmark(window.scrollY);
			visits.current.set(visit.current, { y: window.scrollY, note: note.current, trail: from.trail });
			if (options.visit !== undefined) {
				visit.current = options.visit;
			} else if (!sameView(next, from.view)) {
				visit.current = Date.now() + from.move / 1000;
				pushAddress(addressOf(sections, next), visit.current);
			}
			arrival.current = options.arrival;
			note.current = options.note;
			const updated: JournalState = {
				view: next,
				direction: options.direction ?? 1,
				move: from.move + 1,
				restored: options.note === undefined ? from.restored : from.restored + 1,
				note: options.note,
				trail: options.trail ?? from.trail,
			};
			latest.current = updated;
			setState(updated);
			setDialog(null);
		},
		[bookmark, sections]
	);

	// Runs once the new view is on the page and before it is painted.
	useIsomorphicLayoutEffect(() => {
		const stage = stageRef.current;
		const next = arrival.current;
		arrival.current = null;
		if (!stage || !next) return;
		animations.current.forEach((animation) => animation.cancel());
		animations.current = [];

		if (next.focus) stage.querySelector<HTMLElement>(next.focus)?.focus({ preventScroll: true });
		if (typeof next.scroll === "number") {
			scrollToY(next.scroll);
		} else if (next.scroll !== "stay") {
			const phone = next.scroll === "entry" && window.matchMedia("(max-width: 760px)").matches;
			const record = phone ? stage.querySelector<HTMLElement>("[data-record]") : null;
			const rule = document.querySelector<HTMLElement>("[data-journal-rule]");
			const chrome = rule ? parseFloat(getComputedStyle(rule).top) + rule.offsetHeight : 0;
			const start = Math.max(0, (record ?? stage).getBoundingClientRect().top + window.scrollY - chrome);
			if (record || window.scrollY > start) scrollToY(start);
		}
		measure();

		if (next.motion === "none" || reducedMotion()) return;
		const targets =
			next.motion === "entry"
				? [...stage.querySelectorAll(next.rows ? "[data-chapter], [data-rows]" : "[data-chapter]")]
				: [stage];
		const from =
			next.motion === "fade"
				? { opacity: 0 }
				: { opacity: 0.25, transform: `translateX(${latest.current.direction * CHAPTER_SHIFT}px)` };
		const to = next.motion === "fade" ? { opacity: 1 } : { opacity: 1, transform: "none" };
		animations.current = targets.map((target) =>
			target.animate([from, to], { duration: CHAPTER_MS, easing: EASING })
		);
	}, [measure, move]);

	// ---------- Arriving, leaving, Back and Forward ----------

	useEffect(() => {
		const { history } = window;
		const previousRestoration = history.scrollRestoration;
		history.scrollRestoration = "manual";
		visit.current = currentVisit() ?? 0;

		const saved = loadReading(sections);
		if (saved) {
			readings.current = { ...saved.sections };
			indexY.current = saved.indexY;
			const bare = window.location.search === "";
			const { view: arrived } = latest.current;
			const reading = saved.sections[bare ? saved.current : arrived.section];
			// The address wins; without one, the reader carries on where they were.
			if (reading && (bare || sameView(reading.view, arrived))) {
				const updated: JournalState = {
					...latest.current,
					view: reading.view,
					move: latest.current.move + 1,
					restored: 1,
					note: reading.note,
				};
				note.current = reading.note;
				lastY.current = reading.y;
				latest.current = updated;
				arrival.current = { motion: "none", scroll: reading.y };
				if (bare) replaceAddress(addressOf(sections, reading.view), visit.current);
				setState(updated);
			}
		}

		const save = (): void => {
			bookmark(lastY.current);
			storeReading({
				current: latest.current.view.section,
				sections: readings.current,
				indexY: indexY.current,
			});
		};
		window.addEventListener("pagehide", save);
		return (): void => {
			window.removeEventListener("pagehide", save);
			save();
			history.scrollRestoration = previousRestoration;
		};
	}, [bookmark, lastY, sections]);

	useEffect(
		() =>
			onAddressChange((traversed) => {
				if (window.location.pathname !== PATH) return;
				const next = parseAddress(sections, browserAddress());
				const current = latest.current.view;
				if (traversed) {
					const target = currentVisit() ?? 0;
					const known = visits.current.get(target);
					if (target === visit.current && sameView(next, current)) return;
					go(next, {
						visit: target,
						direction: target < visit.current ? -1 : 1,
						arrival: {
							motion: next.section === current.section ? "stage" : "fade",
							scroll: known?.y ?? "start",
						},
						note: known?.note,
						trail: known?.trail ?? [],
					});
				} else if (addressOf(sections, next) !== addressOf(sections, current)) {
					// The site menu's own Research link was followed: back to the beginning.
					go(next, {
						visit: currentVisit() ?? Date.now(),
						arrival: { motion: "fade", scroll: 0 },
						trail: [],
					});
				}
			}),
		[go, sections]
	);

	// ---------- Moving about ----------

	const samePage = useCallback(
		(a: ResearchView, b: ResearchView): boolean => {
			const [from, to] = [locate(sections, a), locate(sections, b)];
			return indexPage(from.filter, from.index).page === indexPage(to.filter, to.index).page;
		},
		[sections]
	);

	/** Shows another entry of the current list, or opens a paper from its index. */
	const showEntry = useCallback(
		(next: ResearchView, towards: 1 | -1): void => {
			const current = latest.current.view;
			const opening = next.reading !== current.reading;
			go(next, {
				direction: towards,
				arrival: {
					motion: opening ? "stage" : "entry",
					rows: next.section === "patents" && !samePage(current, next),
					scroll: "entry",
					focus: opening ? "[data-entry-heading]" : undefined,
				},
			});
		},
		[go, samePage]
	);

	const actions = useMemo((): JournalActions => {
		const select = (next: ResearchView): void => {
			const current = latest.current.view;
			const [from, to] = [locate(sections, current), locate(sections, next)];
			showEntry(next, current.reading === next.reading && to.index < from.index ? -1 : 1);
		};
		return {
			hrefOf: (next): string => addressOf(sections, next),
			select,
			step: (by): void => {
				const next = stepView(sections, latest.current.view, by);
				if (next) showEntry(next, by);
			},
			turnPage: (by): void => {
				const next = turnedPage(sections, latest.current.view, by);
				if (!next) return;
				go(next, { direction: by, arrival: { motion: "entry", rows: true, scroll: "stay" } });
			},
			jump: (id): void => {
				const { view: current, trail: past } = latest.current;
				const next = viewOf(sections, id, current);
				if (!next || sameView(next, current)) {
					setDialog(null);
					return;
				}
				const here = locate(sections, current);
				const point: TrailPoint = {
					view: current,
					y: window.scrollY,
					note: note.current,
					title: current.reading ? here.item?.title ?? here.section.label : "Paper index",
				};
				go(next, {
					arrival: {
						motion: next.section === current.section ? "stage" : "fade",
						scroll: "entry",
						focus: "[data-entry-heading]",
					},
					trail: [...past, point].slice(-TRAIL_LIMIT),
				});
			},
			openDialog: setDialog,
		};
	}, [go, sections, showEntry]);

	const goBack = (): void => {
		const point = trail[trail.length - 1] as TrailPoint | undefined;
		if (!point) return;
		go(point.view, {
			direction: -1,
			arrival: {
				motion: point.view.section === view.section ? "stage" : "fade",
				scroll: point.y,
				focus: point.view.reading ? "[data-entry-heading]" : `[data-row="${point.view.item ?? ""}"]`,
			},
			note: point.note,
			trail: trail.slice(0, -1),
		});
	};

	const backToIndex = (): void =>
		go(
			{ ...view, reading: false },
			{
				direction: -1,
				arrival: { motion: "stage", scroll: indexY.current, focus: `[data-row="${view.item ?? ""}"]` },
				trail: [],
			}
		);

	const viewForSection = (id: ResearchSectionId): ResearchView => {
		if (id === view.section) return id === "papers" ? { ...view, reading: false } : view;
		return readings.current[id]?.view ?? defaultView(sections, id);
	};

	const openSection = (id: ResearchSectionId): void => {
		if (id === view.section) {
			if (id === "papers" && view.reading) backToIndex();
			else backToTop();
			return;
		}
		const reading = readings.current[id];
		go(reading?.view ?? defaultView(sections, id), {
			arrival: { motion: "fade", scroll: reading?.y ?? "start" },
			note: reading?.note,
			trail: [],
		});
	};

	// The entries either side of this one load their images early, so stepping does not show an empty frame.
	useEffect(() => {
		if (!view.reading) return undefined;
		const timer = window.setTimeout(() => {
			([1, -1] as const).forEach((by) => {
				const next = stepView(sections, view, by);
				const item = next && locate(sections, next).item;
				const figures = item?.project?.figures ?? (item?.entry?.figure ? [item.entry.figure] : []);
				figures.forEach(({ src }) => {
					new window.Image().src = src;
				});
			});
		}, 600);
		return (): void => window.clearTimeout(timer);
	}, [sections, view]);

	const onPin = useCallback((number: number | undefined): void => {
		note.current = number;
	}, []);

	// ---------- Page ----------

	const last = trail[trail.length - 1] as TrailPoint | undefined;
	const returnLink = last && (
		<ViewLink to={last.view} onOpen={goBack} className={styles.returnLink}>
			<ReturnIcon /> <span>Back to {last.title}</span>
		</ViewLink>
	);
	const entryProps = { view, location, direction, restored, initialNote: state.note, onPin };
	const empty = location.filter.items.length === 0;
	const announcement =
		move === 0
			? ""
			: view.reading
			? location.item?.title
			: `Paper index, page ${indexPage(location.filter, location.index).page}`;

	return (
		<JournalContext.Provider value={actions}>
			<CitationPreviewProvider view={`${move}-${dialog?.kind ?? ""}`}>
				<div className={styles.journal}>
					<JournalHeader
						headRef={headRef}
						sections={sections}
						current={view.section}
						viewFor={viewForSection}
						onSelect={openSection}
					/>
					<CompactHeader
						view={view}
						location={location}
						direction={direction}
						visible={compact}
						onTop={backToTop}
					/>
					<div className={styles.rule} data-journal-rule>
						<div
							ref={progressRef}
							className={styles.progress}
							role="progressbar"
							aria-label="Reading progress"
							aria-valuemin={0}
							aria-valuemax={100}
						/>
					</div>

					<div className={styles.navRow}>
						{location.section.filters.length > 1 ? (
							<nav className={styles.filters} aria-label={`${location.section.shortLabel} by status`}>
								{location.section.filters.map((filter) => (
									<ViewLink
										key={filter.id}
										to={filterView(view.section, filter)}
										onOpen={(): void => {
											indexY.current = 0;
											go(filterView(view.section, filter), {
												arrival: { motion: "fade", scroll: "stay" },
												trail: [],
											});
										}}
										aria-current={filter.id === view.filter ? "true" : undefined}>
										{filter.label} {filter.items.length}
									</ViewLink>
								))}
							</nav>
						) : (
							<p className={styles.label}>
								{location.section.numeral}. {location.section.label}
							</p>
						)}
						<button
							type="button"
							className={styles.quiet}
							aria-haspopup="dialog"
							onClick={(): void => setDialog({ kind: "references" })}>
							References <ArrowOutIcon />
						</button>
					</div>

					<div ref={stageRef}>
						{view.section !== "patents" && returnLink}
						{empty ? (
							<p className={styles.empty}>No entries yet.</p>
						) : view.section === "projects" ? (
							<ProjectChapter {...entryProps} references={content.references} />
						) : view.section === "patents" ? (
							<PatentSplit {...entryProps} returnLink={returnLink} />
						) : view.reading ? (
							<PaperReader {...entryProps} onBack={backToIndex} />
						) : (
							<PaperIndex view={view} location={location} direction={direction} />
						)}
					</div>
					<p className={styles.srOnly} role="status">
						{announcement}
					</p>

					<div className={styles.foot}>
						<button
							type="button"
							aria-haspopup="dialog"
							onClick={(): void => setDialog({ kind: "references" })}>
							References <ArrowOutIcon />
						</button>
						<button type="button" onClick={backToTop}>
							Back to top <ArrowUpIcon />
						</button>
					</div>
					<nav className={styles.footTabs} aria-label="Switch sections">
						{sections.map(({ id, shortLabel }) => (
							<ViewLink
								key={id}
								to={viewForSection(id)}
								onOpen={(): void => openSection(id)}
								aria-current={id === view.section ? "true" : undefined}>
								{shortLabel}
							</ViewLink>
						))}
					</nav>
				</div>
				<JournalDialog
					dialog={dialog}
					location={location}
					references={content.references}
					onClose={(): void => setDialog(null)}
					onSelect={(item): void => actions.select({ ...view, item: item.id, reading: true })}
					onJump={actions.jump}
				/>
			</CitationPreviewProvider>
		</JournalContext.Provider>
	);
}
