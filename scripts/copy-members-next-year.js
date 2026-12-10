const { createClient } = require("@sanity/client");
require("dotenv").config({ path: ".env.local" });

const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const SANITY_TOKEN = process.env.SANITY_API_TOKEN;

const SOURCE_YEAR = process.env.SOURCE_YEAR || "2025";
const sourceYearNum = Number(SOURCE_YEAR);
if (Number.isNaN(sourceYearNum)) {
	console.error("Invalid SOURCE_YEAR:", SOURCE_YEAR);
	process.exit(1);
}
const TARGET_YEAR = String(sourceYearNum + 1);
const DRY_RUN = process.env.DRY_RUN !== "false";
const INCLUDE_ALL_ROLES = process.env.INCLUDE_ALL_ROLES === "true";

if (!SANITY_PROJECT_ID) {
	console.error("NEXT_PUBLIC_SANITY_PROJECT_ID not set in .env.local");
	process.exit(1);
}

const client = createClient({
	projectId: SANITY_PROJECT_ID,
	dataset: SANITY_DATASET,
	apiVersion: "2024-01-01",
	token: SANITY_TOKEN,
	useCdn: false,
});

async function run() {
	console.log("=== Copy Team Members to Next Year ===");
	console.log("Source Year:", SOURCE_YEAR, "-> Target Year:", TARGET_YEAR);
	console.log("Filter:", INCLUDE_ALL_ROLES ? "All roles" : 'role == "Member" only');
	console.log("Mode:", DRY_RUN ? "DRY RUN (no changes written)" : "APPLY (writing to Sanity)");

	const roleFilter = INCLUDE_ALL_ROLES ? "" : `&& role == "Member"`;
	const sourceDocs = await client.fetch(
		`*[_type == "teamMember" && year == $sourceYear ${roleFilter}] | order(subsystem asc, name asc){
			_id,
			name,
			image,
			github,
			linkedin,
			mail,
			subsystem,
			role
		}`,
		{ sourceYear: SOURCE_YEAR }
	);

	const existingTargetDocs = await client.fetch(`*[_type == "teamMember" && year == $targetYear]{ name }`, {
		targetYear: TARGET_YEAR,
	});
	const existingNames = new Set(
		existingTargetDocs
			.map((d) =>
				String(d.name || "")
					.trim()
					.toLowerCase()
			)
			.filter(Boolean)
	);

	console.log(`Found ${sourceDocs.length} source members in ${SOURCE_YEAR}.`);
	console.log(`Found ${existingTargetDocs.length} existing members in ${TARGET_YEAR}.`);

	let copiedCount = 0;
	let skippedCount = 0;

	for (const doc of sourceDocs) {
		const normalizedName = String(doc.name || "")
			.trim()
			.toLowerCase();
		if (existingNames.has(normalizedName)) {
			console.log(`[SKIP] ${doc.name} (already exists in ${TARGET_YEAR})`);
			skippedCount++;
			continue;
		}

		const newDoc = {
			_type: "teamMember",
			name: doc.name,
			year: TARGET_YEAR,
			role: "Senior Member",
			...(doc.subsystem ? { subsystem: doc.subsystem } : {}),
			...(doc.image ? { image: doc.image } : {}),
			...(doc.github ? { github: doc.github } : {}),
			...(doc.linkedin ? { linkedin: doc.linkedin } : {}),
			...(doc.mail ? { mail: doc.mail } : {}),
		};

		if (DRY_RUN) {
			console.log(
				`[DRY RUN] Would copy: ${doc.name} (${doc.subsystem || "none"}) | ${
					doc.role
				} -> Senior Member (${TARGET_YEAR})`
			);
			copiedCount++;
			continue;
		}

		if (!SANITY_TOKEN) {
			console.error("SANITY_API_TOKEN required to apply changes. Set it in .env.local");
			process.exit(1);
		}

		try {
			const created = await client.create(newDoc);
			console.log(`[CREATED] ${doc.name} -> ${created._id} (${TARGET_YEAR}, Senior Member)`);
			existingNames.add(normalizedName);
			copiedCount++;
		} catch (err) {
			console.error(`[ERROR] Failed to copy ${doc.name}:`, err.message || err);
		}
	}

	console.log("=== Summary ===");
	console.log(`Copied/To Copy: ${copiedCount}, Skipped: ${skippedCount}`);
}

run().catch((err) => {
	console.error(err);
	process.exit(1);
});
