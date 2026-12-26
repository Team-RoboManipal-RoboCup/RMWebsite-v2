import { ArrowUpRight } from "lucide-react";
import React from "react";

import { addressOf, type ResearchSelection } from "@/lib/researchNavigation";

import styles from "./Research.module.css";

/** How the page was asked to change entry, which decides where focus goes and which Contents groups are open. */
export type NavigationSource = "contents" | "arrow" | "jump";

export type Navigate = (selection: ResearchSelection, source: NavigationSource) => void;

interface EntryLinkProps {
	readonly to: ResearchSelection;
	readonly source: NavigationSource;
	readonly navigate: Navigate;
	readonly className?: string;
	readonly current?: boolean;
	readonly ariaLabel?: string;
	readonly children: React.ReactNode;
}

/**
 * A link to another entry of this page. It has a real address, so it can be copied or opened in a new tab;
 * a plain click changes the entry in place without loading the page again.
 */
export function EntryLink({
	to,
	source,
	navigate,
	className,
	current,
	ariaLabel,
	children,
}: EntryLinkProps): React.JSX.Element {
	const onClick = (event: React.MouseEvent<HTMLAnchorElement>): void => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		navigate(to, source);
	};
	return (
		<a
			href={addressOf(to)}
			className={className}
			aria-current={current ? "page" : undefined}
			aria-label={ariaLabel}
			onClick={onClick}>
			{children}
		</a>
	);
}

/** An outside link in the site's style: opens in a new tab, with the site's arrow icon. */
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
