import React from "react";

import { indexPage, type ResearchLocation, type ResearchView, twoDigits } from "@/lib/researchNavigation";

import { EntryCounter } from "./EntryTurns";
import { useJournal } from "./journalContext";
import styles from "./Research.module.css";
import RollingNumber from "./RollingNumber";

/**
 * Phones only: a slim bar under the site's navigation once the page title has scrolled away. The title returns
 * to the top of the page; the number opens the index. While hidden it cannot be focused.
 */
export default function CompactHeader({
	view,
	location,
	direction,
	visible,
	onTop,
}: {
	readonly view: ResearchView;
	readonly location: ResearchLocation;
	readonly direction: 1 | -1;
	readonly visible: boolean;
	readonly onTop: () => void;
}): React.JSX.Element {
	const { openDialog } = useJournal();
	const { page, pages } = indexPage(location.filter, location.index);
	return (
		<div className={styles.compact} data-visible={visible ? "true" : "false"} aria-hidden={!visible}>
			<div className={styles.compactRow}>
				<button type="button" className={styles.running} onClick={onTop}>
					<span className={styles.srOnly}>Back to the Research sections. Now reading: </span>
					<span className={styles.runningSection}>{location.section.shortLabel}</span>{" "}
					<b>{view.reading ? location.item?.title : "Paper index"}</b>
				</button>
				{view.reading ? (
					<EntryCounter location={location} direction={direction} className={styles.compactCount} />
				) : (
					<button
						type="button"
						className={styles.compactCount}
						aria-haspopup="dialog"
						onClick={(): void => openDialog({ kind: "directory" })}>
						<span className={styles.srOnly}>Open the papers index, page </span>
						<RollingNumber value={twoDigits(page)} direction={direction} />
						<span>/</span>
						<span>{twoDigits(pages)}</span>
					</button>
				)}
			</div>
		</div>
	);
}
