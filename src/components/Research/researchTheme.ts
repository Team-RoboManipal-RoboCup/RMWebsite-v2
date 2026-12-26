/**
 * Light or dark reading theme for /research only. The rest of the site has a single dark theme, so the choice
 * is kept in an attribute on <html> that only this page's stylesheet reads, and remembered in the browser.
 * Dark is the default, like the rest of the site.
 */

export type ResearchTheme = "dark" | "light";

const STORAGE_KEY = "research-theme";
const CHANGE_EVENT = "research-theme-change";

/** Runs before the page is painted, so a remembered light theme never flashes dark. */
export const RESEARCH_THEME_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="light")document.documentElement.dataset.researchTheme="light"}catch(e){}`;

function readStored(): ResearchTheme {
	try {
		return window.localStorage.getItem(STORAGE_KEY) === "light" ? "light" : "dark";
	} catch {
		return "dark";
	}
}

function apply(theme: ResearchTheme): void {
	document.documentElement.dataset.researchTheme = theme;
}

export function currentTheme(): ResearchTheme {
	return document.documentElement.dataset.researchTheme === "light" ? "light" : "dark";
}

export function serverTheme(): ResearchTheme {
	return "dark";
}

export function subscribeToTheme(onChange: () => void): () => void {
	const onStorage = (event: StorageEvent): void => {
		if (event.key !== STORAGE_KEY) return;
		apply(readStored());
		onChange();
	};
	// Arriving from another page of the site does not run the script above, so apply the stored theme here too.
	if (document.documentElement.dataset.researchTheme === undefined) apply(readStored());
	window.addEventListener(CHANGE_EVENT, onChange);
	window.addEventListener("storage", onStorage);
	return (): void => {
		window.removeEventListener(CHANGE_EVENT, onChange);
		window.removeEventListener("storage", onStorage);
	};
}

export function toggleTheme(): void {
	const next: ResearchTheme = currentTheme() === "light" ? "dark" : "light";
	apply(next);
	try {
		window.localStorage.setItem(STORAGE_KEY, next);
	} catch {
		// Private browsing can refuse storage; the theme still changes for this visit.
	}
	window.dispatchEvent(new Event(CHANGE_EVENT));
}
