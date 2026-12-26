import { createContext, useContext } from "react";

import type { ResearchEntry } from "@/lib/research";
import type { ResearchItem, ResearchView } from "@/lib/researchNavigation";
import type { ResearchPerson } from "@/lib/researchPeople";

/** The dialog that is open over the page, if any. */
export type JournalDialogState =
	| { readonly kind: "references" }
	| { readonly kind: "directory" }
	| { readonly kind: "next"; readonly item: ResearchItem }
	| { readonly kind: "cite"; readonly entry: ResearchEntry }
	| { readonly kind: "person"; readonly person: ResearchPerson };

/** What any part of the page can ask for. */
export interface JournalActions {
	/** A real address for a view, so every link can be copied or opened in a new tab. */
	readonly hrefOf: (view: ResearchView) => string;
	/** Selects an entry of the current list (its index, contents or counter). */
	readonly select: (view: ResearchView) => void;
	readonly step: (by: 1 | -1) => void;
	readonly turnPage: (by: 1 | -1) => void;
	/** Follows a reference to a record anywhere on the page, keeping a way back. */
	readonly jump: (id: string) => void;
	readonly openDialog: (dialog: JournalDialogState) => void;
}

export const JournalContext = createContext<JournalActions | null>(null);

export function useJournal(): JournalActions {
	const actions = useContext(JournalContext);
	if (!actions) throw new Error("useJournal must be used inside ResearchJournal");
	return actions;
}
