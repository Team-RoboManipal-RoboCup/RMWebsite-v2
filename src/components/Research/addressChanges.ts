const ADDRESS_EVENT = "research-address-change";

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

/** Calls back after any address change; `traversed` is true for Back and Forward. */
export function onAddressChange(callback: (traversed: boolean) => void): () => void {
	const changed = (): void => callback(false);
	const traversed = (): void => callback(true);
	announceAddressChanges();
	window.addEventListener(ADDRESS_EVENT, changed);
	window.addEventListener("popstate", traversed);
	return (): void => {
		window.removeEventListener(ADDRESS_EVENT, changed);
		window.removeEventListener("popstate", traversed);
	};
}

/** Next.js keeps its own router data in the history state and needs it, so ours is added beside it. */
function stateWith(visit: number): Record<string, unknown> {
	return { ...(window.history.state as Record<string, unknown> | null), researchVisit: visit };
}

/** Adds a history entry. `visit` identifies it, so its reading position can be found again on Back. */
export function pushAddress(address: string, visit: number): void {
	window.history.pushState(stateWith(visit), "", address);
}

export function replaceAddress(address: string, visit: number): void {
	window.history.replaceState(stateWith(visit), "", address);
}

export function currentVisit(): number | undefined {
	const visit = (window.history.state as { researchVisit?: unknown } | null)?.researchVisit;
	return typeof visit === "number" ? visit : undefined;
}
