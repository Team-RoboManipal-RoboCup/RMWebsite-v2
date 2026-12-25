/** Fired on a collapsed ExpandableEntry to open it at once, e.g. before jumping to a reference inside it. */
export const REVEAL_EVENT = "research:reveal";

/**
 * Opens the collapsed entry that hides `target`, if any. ExpandableEntry handles the event synchronously
 * and without animation, so the browser can scroll to the target immediately afterwards.
 */
export function revealContaining(target: Element): void {
	const region = target.closest("[data-reveal]");
	const holder = region?.closest<HTMLElement>("[data-expandable]");
	if (holder && holder.dataset.open !== "true") holder.dispatchEvent(new Event(REVEAL_EVENT));
}
