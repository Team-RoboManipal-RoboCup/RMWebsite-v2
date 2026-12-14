const fs = require("fs");
const path = require("path");
const { createClient } = require("@sanity/client");
require("dotenv").config({ path: ".env.local" });

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || "production";
const token = process.env.SANITY_API_TOKEN;

const videoPath = path.resolve(process.env.VIDEO_PATH || "public/videos/hero.mp4");
const posterPath = path.resolve(process.env.POSTER_PATH || "public/videos/hero-poster.jpg");
const reelLabel = process.env.REEL_LABEL || "KARMA // 6-DOF REEL";

if (!projectId) {
	console.error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID in .env.local");
	process.exit(1);
}

if (!token) {
	console.error("Missing SANITY_API_TOKEN in .env.local (needs Editor/Administrator permissions to upload assets).");
	process.exit(1);
}

if (!fs.existsSync(videoPath)) {
	console.error("Video file not found:", videoPath);
	process.exit(1);
}

if (!fs.existsSync(posterPath)) {
	console.error("Poster image not found:", posterPath);
	process.exit(1);
}

const client = createClient({
	projectId,
	dataset,
	apiVersion: "2024-01-01",
	token,
	useCdn: false,
});

async function run() {
	console.log(`Uploading hero video (${path.basename(videoPath)}) to ${projectId}/${dataset}...`);
	const videoAsset = await client.assets.upload("file", fs.createReadStream(videoPath), {
		filename: path.basename(videoPath),
		contentType: "video/mp4",
	});
	console.log("Uploaded video asset:", videoAsset._id);

	console.log(`Uploading hero poster (${path.basename(posterPath)})...`);
	const posterAsset = await client.assets.upload("image", fs.createReadStream(posterPath), {
		filename: path.basename(posterPath),
		contentType: "image/jpeg",
	});
	console.log("Uploaded poster asset:", posterAsset._id);

	const doc = await client.createOrReplace({
		_id: "heroMedia",
		_type: "heroMedia",
		video: {
			_type: "file",
			asset: {
				_type: "reference",
				_ref: videoAsset._id,
			},
		},
		poster: {
			_type: "image",
			asset: {
				_type: "reference",
				_ref: posterAsset._id,
			},
		},
		reelLabel,
	});

	console.log("Published heroMedia singleton:", doc._id);
}

run().catch((err) => {
	console.error("Upload failed:", err.message || err);
	process.exit(1);
});
