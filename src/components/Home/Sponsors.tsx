"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";

import useSponsors from "@/lib/hooks/useSponsors";
import { getSafeHttpUrl } from "@/lib/security";

import SectionWrapper from "../wrappers/SectionWrapper";

const LOGO_OVERRIDES: Record<string, string | undefined> = {
	OnlyScrews: "/sponsors/OnlyScrews.png",
	"Fracktal Works": "/sponsors/FracktalWorks.png",
	Altium: "/sponsors/Altium.png",
	Ansys: "/sponsors/Ansys.png",
};

const TRACKING_PARAMS = new Set([
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"utm_term",
	"utm_content",
	"gad_source",
	"gclid",
	"gbraid",
	"wbraid",
	"fbclid",
	"adgroupid",
	"campaignid",
]);

function cleanSponsorUrl(rawUrl: string | undefined | null): string | null {
	const safe = getSafeHttpUrl(rawUrl);
	if (!safe) return null;
	try {
		const parsed = new URL(safe);
		for (const key of Array.from(parsed.searchParams.keys())) {
			if (TRACKING_PARAMS.has(key.toLowerCase()) || key.toLowerCase().startsWith("utm_")) {
				parsed.searchParams.delete(key);
			}
		}
		return parsed.toString();
	} catch {
		return safe;
	}
}

export function Sponsors(): React.JSX.Element {
	const sponsors = useSponsors();

	return (
		<div className="space-y-6 border-t border-white/10 pt-8 sm:space-y-8 sm:pt-10">
			<div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
				<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Sponsors</h2>
				<p className="max-w-md text-sm text-muted-foreground">
					Industry partners backing our machining, PCB manufacturing, simulation, and competition travel.
				</p>
			</div>

			{sponsors.length === 0 ? (
				<div className="flex flex-wrap justify-center gap-3 sm:gap-4">
					{Array.from({ length: 6 }).map((_, idx) => (
						<div
							key={idx}
							className="h-24 w-36 animate-pulse rounded-sm border border-white/10 bg-card/60 sm:h-28 sm:w-52"
						/>
					))}
				</div>
			) : (
				<div className="flex flex-wrap justify-center gap-3 sm:gap-4">
					{sponsors.map((sponsor, index) => {
						const safeSponsorUrl = cleanSponsorUrl(sponsor.url);
						const logoSrc = LOGO_OVERRIDES[sponsor.name] ?? (sponsor.image as string);

						const cardInner = (
							<div className="group flex w-[154px] flex-col gap-2 border border-white/10 bg-[#0b0b0e] p-2 transition-colors hover:border-white/30 sm:w-[210px] sm:p-2.5">
								<div className="flex h-20 w-full items-center justify-center rounded-sm bg-zinc-200/95 px-3 py-2.5 transition-colors group-hover:bg-white sm:h-24 sm:px-4 sm:py-3">
									<Image
										src={logoSrc}
										alt={sponsor.name}
										width={180}
										height={80}
										loading="eager"
										className="max-h-12 w-auto object-contain sm:max-h-14"
									/>
								</div>
								<p className="truncate text-center font-mono text-[10px] uppercase tracking-wider text-muted-foreground group-hover:text-foreground">
									{sponsor.name}
								</p>
							</div>
						);

						return safeSponsorUrl ? (
							<Link
								key={sponsor._id || index}
								href={safeSponsorUrl}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`Visit ${sponsor.name}`}>
								{cardInner}
							</Link>
						) : (
							<div key={sponsor._id || index}>{cardInner}</div>
						);
					})}
				</div>
			)}
		</div>
	);
}

export default SectionWrapper(Sponsors, "Sponsors");
