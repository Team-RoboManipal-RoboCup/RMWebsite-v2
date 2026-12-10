import { getTeamYearOptions } from "./teamYears";

export default {
	name: "teamSettings",
	title: "Team Settings",
	type: "document",
	description: "Controls which academic year is shown as the current team",
	fields: [
		{
			name: "activeYear",
			title: "Active Team Year",
			description:
				"Academic year displayed on /team/current (e.g. 2025 for 2025-26, 2026 for 2026-27). All earlier years appear under /team/alumni.",
			type: "string",
			options: {
				list: getTeamYearOptions(),
			},
		},
	],
};
