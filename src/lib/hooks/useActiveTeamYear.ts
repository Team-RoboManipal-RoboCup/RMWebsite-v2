"use client";

import { useEffect, useState } from "react";

import { DEFAULT_ACTIVE_TEAM_YEAR } from "../constants";
import { previewClient } from "../sanity/lib/client";

export default function useActiveTeamYear(): number | undefined {
	const [activeYear, setActiveYear] = useState<number | undefined>(undefined);

	useEffect(() => {
		async function fetchActiveYear(): Promise<void> {
			try {
				const query = `*[_type == "teamSettings"][0].activeYear`;
				const result = await previewClient.fetch<string | null>(query);
				const parsed = result ? parseInt(String(result), 10) : NaN;
				setActiveYear(!Number.isNaN(parsed) ? parsed : DEFAULT_ACTIVE_TEAM_YEAR);
			} catch (error) {
				console.error("Failed to fetch active team year from Sanity:", error);
				setActiveYear(DEFAULT_ACTIVE_TEAM_YEAR);
			}
		}

		void fetchActiveYear();
	}, []);

	return activeYear;
}
