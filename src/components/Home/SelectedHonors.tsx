import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import React from "react";

import { achievementsData } from "@/lib/constants";

import SectionWrapper from "../wrappers/SectionWrapper";

export function SelectedHonors(): React.JSX.Element {
	const highlights = achievementsData.slice(0, 4);

	return (
		<div className="space-y-8 border-t border-white/10 pt-10">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
				<div className="space-y-1.5">
					<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
						Recent Honours
					</h2>
					<p className="text-sm text-muted-foreground">
						Selected national and international podiums from recent competition seasons.
					</p>
				</div>
				<Link
					href="/achievements"
					className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-white transition-colors hover:text-primary">
					<span>All Achievements ({achievementsData.length})</span>
					<ArrowUpRight className="h-3.5 w-3.5" />
				</Link>
			</div>

			<div className="divide-y divide-white/10 border-y border-white/10">
				{highlights.map((item) => (
					<Link
						key={item.id}
						href="/achievements"
						className="group grid grid-cols-1 gap-2 py-5 transition-colors hover:bg-white/[0.02] md:grid-cols-12 md:items-baseline md:gap-6">
						<span className="font-mono text-xs uppercase tracking-wider text-muted-foreground md:col-span-2">
							{item.year} · {item.category}
						</span>
						<span className="font-mono text-sm font-semibold uppercase tracking-wider text-primary md:col-span-3">
							{item.placement}
						</span>
						<span className="text-base font-medium text-foreground transition-colors group-hover:text-white md:col-span-4">
							{item.event}
						</span>
						<span className="text-sm text-muted-foreground md:col-span-3 md:text-right">{item.title}</span>
					</Link>
				))}
			</div>
		</div>
	);
}

export default SectionWrapper(SelectedHonors, "Honors");
