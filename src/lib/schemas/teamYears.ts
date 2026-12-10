export interface TeamYearOption {
	title: string;
	value: string;
}

export function getTeamYearOptions(): TeamYearOption[] {
	const currentYear = new Date().getFullYear();
	const startYear = 2010;
	const endYear = currentYear + 1;

	return Array.from({ length: endYear - startYear + 1 })
		.map((_, i) => {
			const y = startYear + i;
			return { title: String(y), value: String(y) };
		})
		.reverse();
}
