import type { ResearchContributorRecord } from "./researchPeople";

/**
 * People credited under more than one spelling, used while Sanity holds no published `researchContributor`.
 *
 * "R. Srikar Bharadwaj" and "Vaishnavi M. Nayak" are the publisher's spellings on a paper the team also lists. The
 * team confirmed on 26 December 2026 that "Srikar Bharadwaj" is Srikar Bharadwaj R and that "Yashwanth Reddy A" is
 * Yashwanth Reddy. Add a spelling only when the team confirms it: similar names are never joined by guesswork.
 */
export const RESEARCH_CONTRIBUTORS: readonly ResearchContributorRecord[] = [
	{
		_id: "contributor-srikar-bharadwaj-r",
		name: "Srikar Bharadwaj R",
		creditedAs: ["R. Srikar Bharadwaj", "Srikar Bharadwaj"],
		// As in the DOI registry for 10.1007/978-981-95-2901-8_22.
		familyName: "Srikar Bharadwaj",
		givenNames: "R.",
	},
	{
		_id: "contributor-vaishnavi-nayak",
		name: "Vaishnavi M. Nayak",
		creditedAs: ["Vaishnavi Nayak"],
	},
	{
		_id: "contributor-yashwanth-reddy",
		name: "Yashwanth Reddy",
		creditedAs: ["Yashwanth Reddy A"],
	},
];
