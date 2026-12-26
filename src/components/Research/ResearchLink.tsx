import { ArrowUpRight } from "lucide-react";
import React from "react";

import type { ResearchView } from "@/lib/researchNavigation";

import { useJournal } from "./journalContext";
import styles from "./Research.module.css";

interface ViewLinkProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "onClick"> {
	readonly to: ResearchView;
	readonly onOpen: () => void;
}

/**
 * A link to another view of this page. It has a real address, so it can be copied or opened in a new tab; a
 * plain click changes the view in place without loading the page again.
 */
export function ViewLink({ to, onOpen, children, ...rest }: ViewLinkProps): React.JSX.Element {
	const { hrefOf } = useJournal();
	const onClick = (event: React.MouseEvent<HTMLAnchorElement>): void => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		onOpen();
	};
	return (
		<a {...rest} href={hrefOf(to)} onClick={onClick}>
			{children}
		</a>
	);
}

/** An outside link: opens in a new tab, with the site's arrow icon. */
export function ExternalLink({
	url,
	children,
}: {
	readonly url: string;
	readonly children: React.ReactNode;
}): React.JSX.Element {
	return (
		<a href={url} target="_blank" rel="noopener noreferrer" className={styles.external}>
			{children}
			<ArrowUpRight className={styles.externalIcon} aria-hidden="true" focusable="false" />
			<span className={styles.srOnly}> (opens in a new tab)</span>
		</a>
	);
}
