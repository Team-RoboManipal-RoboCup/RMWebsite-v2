import { readSaved, type ResearchSection, type SavedReading } from "@/lib/researchNavigation";

const STORAGE_KEY = "research-reading";

/** Where each section was left, for this browser tab only. */
export function loadReading(sections: readonly ResearchSection[]): SavedReading | undefined {
	try {
		return readSaved(sections, window.sessionStorage.getItem(STORAGE_KEY));
	} catch {
		return undefined;
	}
}

export function storeReading(saved: SavedReading): void {
	try {
		window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
	} catch {
		// Private browsing can refuse storage; positions are then kept only while the page is open.
	}
}
