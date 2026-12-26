import { ChevronDown, List } from "lucide-react";
import React from "react";

import {
	listKey,
	type ResearchList,
	type ResearchSection,
	type ResearchSelection,
	sectionKey,
} from "@/lib/researchNavigation";

import styles from "./Research.module.css";
import { EntryLink, type Navigate } from "./ResearchLink";

interface ContentsProps {
	readonly sections: readonly ResearchSection[];
	readonly selection: ResearchSelection | undefined;
	readonly openGroups: readonly string[];
	readonly toggleSection: (section: ResearchSection) => void;
	readonly toggleList: (list: ResearchList) => void;
	/** Phones and tablets only: whether the Contents list is unfolded. */
	readonly menuOpen: boolean;
	readonly menuInstant: boolean;
	readonly toggleMenu: () => void;
	readonly navigate: Navigate;
	readonly navRef: React.RefObject<HTMLElement>;
}

function GroupToggle({
	id,
	open,
	onToggle,
	className,
	children,
}: {
	readonly id: string;
	readonly open: boolean;
	readonly onToggle: () => void;
	readonly className: string;
	readonly children: React.ReactNode;
}): React.JSX.Element {
	return (
		<button
			type="button"
			className={className}
			aria-expanded={open}
			aria-controls={`contents-${id}`}
			onClick={onToggle}>
			<span>{children}</span>
			<ChevronDown className={styles.chevron} strokeWidth={2} aria-hidden="true" focusable="false" />
		</button>
	);
}

/** Folds its children away; folded content is hidden from the keyboard and from screen readers too. */
function Fold({
	id,
	open,
	children,
}: {
	readonly id: string;
	readonly open: boolean;
	readonly children: React.ReactNode;
}): React.JSX.Element {
	return (
		<div id={`contents-${id}`} className={styles.fold} data-open={open ? "true" : "false"}>
			<div className={styles.foldInner}>{children}</div>
		</div>
	);
}

function Items({
	list,
	selection,
	navigate,
	compact,
}: {
	readonly list: ResearchList;
	readonly selection: ResearchSelection | undefined;
	readonly navigate: Navigate;
	/** Long paper and patent titles are set smaller than project names. */
	readonly compact: boolean;
}): React.JSX.Element {
	return (
		<ul className={compact ? `${styles.items} ${styles.itemsCompact}` : styles.items}>
			{list.items.map((item) => (
				<li key={item.slug}>
					<EntryLink
						to={{ list: list.id, item: item.slug }}
						source="contents"
						navigate={navigate}
						className={styles.item}
						current={selection?.list === list.id && selection.item === item.slug}>
						{item.title}
						{item.meta && <span className={styles.itemMeta}> {item.meta}</span>}
					</EntryLink>
				</li>
			))}
		</ul>
	);
}

/**
 * The Contents list: a permanent sidebar beside the entry on wide screens, and a single row that unfolds
 * above the entry on smaller ones. Both are this one list; only the stylesheet differs.
 */
export default function ResearchContents({
	sections,
	selection,
	openGroups,
	toggleSection,
	toggleList,
	menuOpen,
	menuInstant,
	toggleMenu,
	navigate,
	navRef,
}: ContentsProps): React.JSX.Element {
	return (
		<nav ref={navRef} className={styles.contents} aria-label="Research contents">
			<p className={styles.contentsHeading} aria-hidden="true">
				Contents
			</p>
			<button
				type="button"
				className={styles.menuToggle}
				data-menu-toggle=""
				aria-expanded={menuOpen}
				aria-controls="contents-menu"
				onClick={toggleMenu}>
				<List className={styles.menuIcon} strokeWidth={1.5} aria-hidden="true" focusable="false" />
				<span>Contents</span>
				<ChevronDown className={styles.chevron} strokeWidth={2} aria-hidden="true" focusable="false" />
			</button>
			<div
				id="contents-menu"
				className={styles.menu}
				data-open={menuOpen ? "true" : "false"}
				data-instant={menuInstant ? "true" : "false"}>
				<div className={styles.foldInner}>
					{sections.map((section) => {
						const key = sectionKey(section.id);
						const open = openGroups.includes(key);
						return (
							<div key={key} className={styles.group}>
								<GroupToggle
									id={key}
									open={open}
									onToggle={(): void => toggleSection(section)}
									className={styles.groupToggle}>
									{section.label}
								</GroupToggle>
								<Fold id={key} open={open}>
									{section.lists.map((list) => {
										if (!list.label) {
											return (
												<Items
													key={list.id}
													list={list}
													selection={selection}
													navigate={navigate}
													compact={section.id !== "projects"}
												/>
											);
										}
										const subKey = listKey(list.id);
										const subOpen = openGroups.includes(subKey);
										return (
											<div key={list.id} className={styles.subgroup}>
												<GroupToggle
													id={subKey}
													open={subOpen}
													onToggle={(): void => toggleList(list)}
													className={styles.subgroupToggle}>
													{list.label}{" "}
													<span className={styles.itemMeta}>{list.items.length}</span>
												</GroupToggle>
												<Fold id={subKey} open={subOpen}>
													<Items
														list={list}
														selection={selection}
														navigate={navigate}
														compact
													/>
												</Fold>
											</div>
										);
									})}
								</Fold>
							</div>
						);
					})}
				</div>
			</div>
		</nav>
	);
}
