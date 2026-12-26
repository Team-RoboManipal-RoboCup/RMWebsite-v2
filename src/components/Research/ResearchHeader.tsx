import React from "react";

import { firstOf, type ResearchSection, type ResearchStatistic } from "@/lib/researchNavigation";

import styles from "./Research.module.css";
import { EntryLink, type Navigate } from "./ResearchLink";
import ThemeToggle from "./ThemeToggle";

/** Page title and the three totals. Each total opens the first entry of its section. */
export default function ResearchHeader({
	statistics,
	sections,
	navigate,
}: {
	readonly statistics: readonly ResearchStatistic[];
	readonly sections: readonly ResearchSection[];
	readonly navigate: Navigate;
}): React.JSX.Element {
	return (
		<header className={styles.header}>
			<div>
				<h1 className={styles.title}>Research</h1>
				<p className={styles.team}>Team RoboManipal</p>
			</div>
			<ul className={styles.statistics}>
				{statistics.map(({ section, label, count }) => {
					const target = firstOf(sections, section);
					const content = (
						<>
							<span className={styles.statisticCount}>{count}</span>{" "}
							<span className={styles.statisticLabel}>{label}</span>
						</>
					);
					return (
						<li key={section} className={styles.statistic}>
							{target ? (
								<EntryLink
									to={target}
									source="jump"
									navigate={navigate}
									className={styles.statisticLink}>
									{content}
								</EntryLink>
							) : (
								<span className={styles.statisticLink}>{content}</span>
							)}
						</li>
					);
				})}
			</ul>
			<ThemeToggle className={styles.headerToggle} />
		</header>
	);
}
