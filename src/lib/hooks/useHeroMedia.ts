"use client";

import { useEffect, useState } from "react";

import { client } from "../sanity/lib/client";

export interface HeroMediaData {
	videoUrl: string | null;
	posterUrl: string | null;
	reelLabel: string | null;
	loaded: boolean;
}

export default function useHeroMedia(): HeroMediaData {
	const [media, setMedia] = useState<HeroMediaData>({
		videoUrl: null,
		posterUrl: null,
		reelLabel: null,
		loaded: false,
	});

	useEffect(() => {
		let cancelled = false;

		async function fetchHeroMedia(): Promise<void> {
			try {
				const query = `*[_type == "heroMedia"][0]{
					"videoUrl": video.asset->url,
					"posterUrl": poster.asset->url,
					reelLabel
				}`;
				const result = await client.fetch<Partial<HeroMediaData> | null>(query);
				if (!cancelled) {
					setMedia({
						videoUrl: result?.videoUrl ?? null,
						posterUrl: result?.posterUrl ?? null,
						reelLabel: result?.reelLabel ?? null,
						loaded: true,
					});
				}
			} catch (error) {
				console.error("Failed to fetch hero media from Sanity:", error);
				if (!cancelled) {
					setMedia((prev) => ({ ...prev, loaded: true }));
				}
			}
		}

		void fetchHeroMedia();
		return (): void => {
			cancelled = true;
		};
	}, []);

	return media;
}
