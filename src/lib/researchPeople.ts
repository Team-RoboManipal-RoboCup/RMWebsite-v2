/**
 * Authors and inventors on /research. Papers and patents store the names exactly as credited, in order. A
 * contributor record ties different spellings of one person together ("R. Srikar Bharadwaj" on a publisher's
 * page, "Srikar Bharadwaj R" in the team's list). Without a record only a leading title (Dr., Prof.) is
 * ignored, so people with similar names are never merged by guesswork.
 */

export interface ResearchContributorRecord {
	readonly _id: string;
	/** The person's usual name. */
	readonly name?: string | null;
	/** Other spellings under which the same person is credited. */
	readonly creditedAs?: readonly (string | null)[] | null;
	/** How citations write the name, when it cannot be read from the name itself. */
	readonly familyName?: string | null;
	readonly givenNames?: string | null;
}

export interface ResearchPerson {
	/** The contributor record's id, or a key made from the credited name. */
	readonly id: string;
	/** As credited on this entry. */
	readonly name: string;
}

export interface StructuredName {
	readonly family: string;
	readonly given: string;
}

const HONORIFIC = /^(?:(?:dr|prof|mr|ms|mrs)\.?\s+)+/i;

export function withoutTitle(name: string): string {
	return name.replace(/\s+/g, " ").trim().replace(HONORIFIC, "");
}

function nameKey(name: string): string {
	return withoutTitle(name).toLowerCase();
}

function spellings(record: ResearchContributorRecord): string[] {
	const others = Array.isArray(record.creditedAs) ? (record.creditedAs as readonly (string | null)[]) : [];
	return [record.name, ...others].filter((name): name is string => typeof name === "string" && name.trim() !== "");
}

export type PeopleIndex = ReadonlyMap<string, string>;

/** Every known spelling, with the contributor it belongs to. The first record to claim a spelling keeps it. */
export function buildPeopleIndex(records: readonly ResearchContributorRecord[]): PeopleIndex {
	const index = new Map<string, string>();
	records.forEach((record) =>
		spellings(record).forEach((name) => {
			const key = nameKey(name);
			if (!index.has(key)) index.set(key, record._id);
		})
	);
	return index;
}

/** Credited names in order, each person once. */
export function peopleOf(names: readonly string[], index: PeopleIndex): ResearchPerson[] {
	const people = names.map((name) => ({ id: index.get(nameKey(name)) ?? `name:${nameKey(name)}`, name }));
	return people.filter((person, position) => people.findIndex(({ id }) => id === person.id) === position);
}

/** "BS" or "R" after a name are initials, not a family name (Shreyas BS, Srikar Bharadwaj R). */
const TRAILING_INITIALS = /^(?:\p{Lu}\.?){1,3}$/u;

/** Splits a name for citations: from the contributor record when it says how, otherwise from the name itself. */
export function structuredName(name: string, records: readonly ResearchContributorRecord[]): StructuredName {
	const record = records.find((candidate) =>
		spellings(candidate).some((spelling) => nameKey(spelling) === nameKey(name))
	);
	const family = record?.familyName?.trim();
	if (family) return { family, given: record?.givenNames?.trim() ?? "" };

	const words = withoutTitle(name).split(" ");
	const last = words[words.length - 1];
	if (words.length > 1 && TRAILING_INITIALS.test(last)) {
		const initials = last.replace(/\./g, "").split("");
		return { family: words.slice(0, -1).join(" "), given: initials.map((letter) => `${letter}.`).join(" ") };
	}
	return { family: last, given: words.slice(0, -1).join(" ") };
}
