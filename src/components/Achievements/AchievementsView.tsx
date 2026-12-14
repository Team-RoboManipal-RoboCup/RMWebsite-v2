"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";

import { AchievementItem, achievementsData } from "@/lib/constants";
import { cn } from "@/lib/utils";

type CategoryFilter = "All" | AchievementItem["category"];

export default function AchievementsView(): React.JSX.Element {
	const [category, setCategory] = useState<CategoryFilter>("All");

	const filtered = useMemo(() => {
		return achievementsData
			.filter((item) => category === "All" || item.category === category)
			.sort((a, b) => b.year - a.year);
	}, [category]);

	return (
		<div className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-24 pt-28 sm:px-8 lg:px-12">
			<div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
				<div className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Achievements</h1>
					<p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
						National and international podium finishes across autonomous robotics, industrial automation,
						and technical design competitions.
					</p>
				</div>

				<Link
					href="/competitions"
					className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-white">
					Competition Timeline →
				</Link>
			</div>

			<div className="mt-6 flex flex-col gap-3 border-b border-white/10 sm:flex-row sm:items-center sm:justify-between">
				<div className="flex items-center justify-between gap-2 sm:justify-start sm:gap-6">
					{(["All", "International", "National", "Technical"] as CategoryFilter[]).map((item) => {
						const active = category === item;
						return (
							<button
								key={item}
								type="button"
								onClick={(): void => setCategory(item)}
								className={cn(
									"relative shrink-0 pb-3 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors sm:text-xs sm:tracking-[0.14em]",
									active ? "text-white" : "text-muted-foreground hover:text-foreground"
								)}>
								{item}
								{active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />}
							</button>
						);
					})}
				</div>
				<span className="hidden shrink-0 pb-3 font-mono text-xs tabular-nums text-muted-foreground sm:inline">
					{filtered.length} RECORD{filtered.length === 1 ? "" : "S"}
				</span>
			</div>

			<div className="divide-y divide-white/10 border-b border-white/10">
				{filtered.map((item) => {
					const isTopHighlight =
						item.category === "International" || item.placement.includes("1") || item.placement === "AIR 2";
					return (
						<article
							key={item.id}
							className="group grid grid-cols-1 gap-4 border-l-2 border-l-transparent py-6 pl-3 transition-colors hover:border-l-primary hover:bg-white/[0.015] md:grid-cols-12 md:items-center md:gap-6">
							<div className="font-mono text-xs uppercase tracking-wider text-muted-foreground md:col-span-2">
								<span className="text-foreground">{item.year}</span> · {item.category}
							</div>

							<div className="md:col-span-4">
								<p
									className={cn(
										"text-2xl font-bold uppercase tabular-nums tracking-tight transition-colors sm:text-3xl",
										isTopHighlight
											? "text-white group-hover:text-primary"
											: "text-white/80 group-hover:text-white"
									)}>
									{item.placement}
								</p>
								<p className="mt-0.5 text-sm font-medium text-muted-foreground">{item.title}</p>
							</div>

							<div className="space-y-1 md:col-span-6">
								<h2 className="text-base font-semibold text-foreground">{item.event}</h2>
								<p className="text-sm leading-relaxed text-muted-foreground">{item.summary}</p>
							</div>
						</article>
					);
				})}
			</div>
		</div>
	);
}
