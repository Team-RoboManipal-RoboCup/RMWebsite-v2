"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";

import type { ResearchEntry } from "@/lib/research";
import { CITATION_FORMATS, type CitationFormat, formatCitations, missingDetails } from "@/lib/researchCitation";
import {
	contributionsOf,
	type ResearchItem,
	type ResearchLocation,
	searchReferences,
	twoDigits,
} from "@/lib/researchNavigation";
import type { ResearchPerson } from "@/lib/researchPeople";

import { ArrowRightIcon, CloseIcon } from "./icons";
import type { JournalDialogState } from "./journalContext";
import styles from "./Research.module.css";
import { ExternalLink } from "./ResearchLink";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

const COPIED_MS = 1700;

interface DialogProps {
	readonly dialog: JournalDialogState | null;
	readonly location: ResearchLocation;
	readonly references: readonly ResearchEntry[];
	readonly onClose: () => void;
	/** Opens an entry of the current list. */
	readonly onSelect: (item: ResearchItem) => void;
	/** Follows a reference to any record. */
	readonly onJump: (id: string) => void;
}

function detailLine(entry: ResearchEntry): string {
	const known = entry.facts
		.filter(({ label }) => ["Published in", "Presented at", "Patent No.", "Application No."].includes(label))
		.map(({ value }) => value);
	return [entry.status, ...known].join(" · ");
}

/** Searchable list of every paper and patent. */
function References({ references, onJump }: Pick<DialogProps, "references" | "onJump">): React.JSX.Element {
	const [query, setQuery] = useState("");
	const results = useMemo(() => searchReferences(references, query), [references, query]);
	const field = useRef<HTMLInputElement>(null);
	useEffect(() => field.current?.focus(), []);
	return (
		<>
			<input
				ref={field}
				type="search"
				className={styles.search}
				aria-label="Search references"
				placeholder="Search titles, names or numbers"
				value={query}
				onChange={(event): void => setQuery(event.target.value)}
			/>
			<p className={styles.srOnly} role="status">
				{results.length} {results.length === 1 ? "reference" : "references"}
			</p>
			<ul className={styles.directory}>
				{results.map((entry) => (
					<li key={entry.id}>
						<button type="button" onClick={(): void => onJump(entry.id)}>
							<span>[{entry.number}]</span>
							<span>
								{entry.title}
								<small>
									{entry.reference.contributors} · {detailLine(entry)}
								</small>
							</span>
						</button>
					</li>
				))}
			</ul>
			{results.length === 0 && <p className={styles.subtext}>No matches</p>}
		</>
	);
}

/** Everything in the current section and filter; opened from the entry counter. */
function Directory({ location, onSelect }: Pick<DialogProps, "location" | "onSelect">): React.JSX.Element {
	const selected = useRef<HTMLButtonElement>(null);
	useEffect(() => {
		selected.current?.scrollIntoView({ block: "center", behavior: "instant" });
		selected.current?.focus({ preventScroll: true });
	}, []);
	return (
		<ul className={styles.directory}>
			{location.filter.items.map((item, index) => (
				<li key={item.id}>
					<button
						type="button"
						ref={index === location.index ? selected : undefined}
						aria-current={index === location.index ? "true" : undefined}
						onClick={(): void => onSelect(item)}>
						<span>{twoDigits(index + 1)}</span>
						<span>{item.title}</span>
					</button>
				</li>
			))}
		</ul>
	);
}

function Person({
	person,
	location,
	references,
	onJump,
}: Pick<DialogProps, "location" | "references" | "onJump"> & {
	readonly person: ResearchPerson;
}): React.JSX.Element {
	const { papers, patents } = contributionsOf(references, person.id);
	const total = papers.length + patents.length;
	const groups = [
		{ label: "Papers", entries: papers },
		{ label: "Patents", entries: patents },
	].filter(({ entries }) => entries.length > 0);
	return (
		<>
			<p className={styles.subtext}>
				Credited on {total} {total === 1 ? "entry" : "entries"} in this journal
			</p>
			<div className={styles.directory}>
				{groups.map(({ label, entries }) => (
					<section key={label}>
						<h3>
							{label} · {entries.length}
						</h3>
						<ul>
							{entries.map((entry) => (
								<li key={entry.id}>
									<button
										type="button"
										aria-current={entry.id === location.item?.id ? "true" : undefined}
										onClick={(): void => onJump(entry.id)}>
										<span>[{entry.number}]</span>
										<span>
											{entry.title}
											<small>{detailLine(entry)}</small>
										</span>
									</button>
								</li>
							))}
						</ul>
					</section>
				))}
			</div>
		</>
	);
}

/** Asks the browser to copy the selected text; the older way, for when clipboard access is refused. */
function copySelection(field: HTMLTextAreaElement): boolean {
	field.focus();
	field.select();
	field.setSelectionRange(0, field.value.length);
	try {
		return document.execCommand("copy");
	} catch {
		return false;
	}
}

function Cite({ entry }: { readonly entry: ResearchEntry }): React.JSX.Element | null {
	const { citation } = entry;
	const outputs = useMemo(() => (citation ? formatCitations(citation) : []), [citation]);
	const [format, setFormat] = useState<CitationFormat>(CITATION_FORMATS[0]);
	const [state, setState] = useState<"ready" | "copied" | "manual">("ready");
	const field = useRef<HTMLTextAreaElement>(null);
	const timer = useRef<number | undefined>(undefined);
	const wanted = useRef(format);
	useEffect(() => (): void => window.clearTimeout(timer.current), []);
	if (!citation) return null;

	const text = outputs.find((output) => output.format === format)?.text ?? "";
	const missing = missingDetails(citation);
	const choose = (next: CitationFormat): void => {
		window.clearTimeout(timer.current);
		wanted.current = next;
		setFormat(next);
		setState("ready");
		if (field.current) field.current.scrollTop = 0;
	};
	const copy = async (): Promise<void> => {
		let copied = false;
		try {
			await navigator.clipboard.writeText(text);
			copied = true;
		} catch {
			copied = field.current ? copySelection(field.current) : false;
		}
		// Another format was chosen while the browser was asking for permission.
		if (wanted.current !== format) return;
		setState(copied ? "copied" : "manual");
		window.clearTimeout(timer.current);
		if (copied) timer.current = window.setTimeout(() => setState("ready"), COPIED_MS);
	};

	const link = entry.publicationLink;
	const notes = [
		missing.length > 0 ? `Incomplete citation: ${missing.join(" and ")} not recorded yet.` : undefined,
		!citation.publication ? "Written from the presentation details the team has recorded." : undefined,
		entry.teamPeople.length > 0 ? "Authors follow the publication's own list, not the team's credit." : undefined,
	].filter(Boolean);
	return (
		<>
			<p className={styles.dialogEntry}>{entry.title}</p>
			<div className={styles.formats} role="group" aria-label="Citation style">
				{outputs.map((output) => (
					<button
						key={output.format}
						type="button"
						aria-pressed={output.format === format}
						onClick={(): void => choose(output.format)}>
						{output.format}
					</button>
				))}
			</div>
			<textarea
				ref={field}
				className={styles.citationText}
				data-code={format === "BibTeX" ? "true" : "false"}
				aria-label={`${format} citation`}
				rows={6}
				readOnly
				value={text}
			/>
			<div className={styles.copyRow}>
				<span role="status">
					{state === "copied" && "Copied to clipboard"}
					{state === "manual" && "Text selected. Use your device's Copy command."}
				</span>
				<button
					type="button"
					className={styles.copy}
					disabled={state === "copied"}
					onClick={(): void => {
						void copy();
					}}>
					{state === "copied"
						? "✓ Copied"
						: `Copy ${format === "IEEE" || format === "APA" ? "citation" : format}`}
				</button>
			</div>
			<p className={styles.subtext}>
				{notes.join(" ")} {link && <ExternalLink url={link.url}>Publication record</ExternalLink>}
			</p>
		</>
	);
}

const TITLES: Readonly<Record<Exclude<JournalDialogState["kind"], "directory" | "person">, string>> = {
	references: "References",
	next: "Up next",
	cite: "Cite this paper",
};

/**
 * The page's one dialog: references, section index, a person's work, citation export and the next-entry preview.
 * A native modal dialog, so focus stays inside it and returns to what opened it.
 */
export default function JournalDialog(props: DialogProps): React.JSX.Element {
	const { dialog, location, onClose } = props;
	const ref = useRef<HTMLDialogElement>(null);
	const isOpen = dialog !== null;

	// Before paint, and before the page moves focus: nothing outside an open modal dialog can be focused.
	useIsomorphicLayoutEffect(() => {
		const element = ref.current;
		if (!element || !isOpen) return undefined;
		if (!element.open) element.showModal();
		document.documentElement.classList.add(styles.viewerOpen);
		return (): void => {
			document.documentElement.classList.remove(styles.viewerOpen);
			if (element.open) element.close();
		};
	}, [isOpen]);

	const title =
		dialog?.kind === "directory"
			? `${location.section.shortLabel} index`
			: dialog?.kind === "person"
			? dialog.person.name
			: dialog
			? TITLES[dialog.kind]
			: "";

	const onClick = (event: React.MouseEvent<HTMLDialogElement>): void => {
		if (event.target !== event.currentTarget) return;
		const box = event.currentTarget.getBoundingClientRect();
		const inside =
			event.clientX >= box.left &&
			event.clientX <= box.right &&
			event.clientY >= box.top &&
			event.clientY <= box.bottom;
		if (!inside) onClose();
	};

	return (
		<dialog
			ref={ref}
			className={styles.dialog}
			aria-labelledby="research-dialog-title"
			onClose={onClose}
			onClick={onClick}>
			{dialog && (
				<>
					<div className={styles.dialogHead}>
						<h2 id="research-dialog-title">{title}</h2>
						<button type="button" className={styles.iconButton} aria-label="Close" onClick={onClose}>
							<CloseIcon />
						</button>
					</div>
					<DialogBody {...props} dialog={dialog} />
				</>
			)}
		</dialog>
	);
}

function DialogBody({
	dialog,
	location,
	references,
	onSelect,
	onJump,
}: DialogProps & { readonly dialog: JournalDialogState }): React.JSX.Element {
	switch (dialog.kind) {
		case "references":
			return <References references={references} onJump={onJump} />;
		case "directory":
			return <Directory location={location} onSelect={onSelect} />;
		case "person":
			return <Person person={dialog.person} location={location} references={references} onJump={onJump} />;
		case "cite":
			return <Cite key={dialog.entry.id} entry={dialog.entry} />;
		case "next": {
			const { item } = dialog;
			const summary = item.project?.summary ?? (item.entry?.hasSummary ? textOf(item.entry) : undefined);
			return (
				<>
					<p className={styles.dialogEntry}>{item.title}</p>
					<p className={styles.subtext}>{summary ?? item.entry?.reference.contributors}</p>
					<button type="button" className={styles.openNext} onClick={(): void => onSelect(item)}>
						Open entry <ArrowRightIcon />
					</button>
				</>
			);
		}
	}
}

function textOf(entry: ResearchEntry): string {
	return entry.annotated.parts.map(({ text }) => text).join("");
}
