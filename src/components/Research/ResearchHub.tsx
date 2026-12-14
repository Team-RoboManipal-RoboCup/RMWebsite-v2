"use client";

import Link from "next/link";
import React, { useMemo, useState } from "react";

import WorkCard from "@/components/Work/WorkCard";
import { WorkDetailModal } from "@/components/Work/WorkDetailModal";
import useWork from "@/lib/hooks/useWorks";
import { Work } from "@/lib/models";
import { cn } from "@/lib/utils";

type ResearchTab = "all" | "projects" | "papers" | "patents";

const STATUS_DESCRIPTIONS: Record<string, string | undefined> = {
	"In Progress": "Active hardware and autonomy systems currently under development and validation.",
	Completed: "Validated systems and hardware iterations deployed across competitions and research demos.",
	Upcoming: "Planned next-generation research initiatives and architectural concepts.",
};

export default function ResearchHub(): React.JSX.Element {
	const works = useWork();
	const [activeTab, setActiveTab] = useState<ResearchTab>("all");
	const [selectedWorkIndex, setSelectedWorkIndex] = useState<number | null>(null);

	const groupedWorks = useMemo(() => {
		const groups: Record<string, Work[]> = {};
		works.forEach((work) => {
			const rawStatus = work.status as string | undefined;
			const key = rawStatus && rawStatus.length > 0 ? rawStatus : "In Progress";
			const existing = groups[key] as Work[] | undefined;
			if (existing) {
				existing.push(work);
			} else {
				groups[key] = [work];
			}
		});
		return groups;
	}, [works]);

	const statusKeys = useMemo(() => {
		const order = ["In Progress", "Completed", "Upcoming"];
		return Object.keys(groupedWorks).sort((a, b) => {
			const ia = order.indexOf(a);
			const ib = order.indexOf(b);
			if (ia === -1 && ib === -1) return a.localeCompare(b);
			if (ia === -1) return 1;
			if (ib === -1) return -1;
			return ia - ib;
		});
	}, [groupedWorks]);

	const orderedWorks = useMemo(() => {
		return statusKeys.flatMap((key) => groupedWorks[key]);
	}, [statusKeys, groupedWorks]);

	const activeWork = selectedWorkIndex !== null ? orderedWorks[selectedWorkIndex] : undefined;

	return (
		<div className="mx-auto min-h-screen w-full max-w-7xl space-y-16 px-4 pb-24 pt-28 sm:px-8 lg:px-12">
			<div className="space-y-6 border-b border-white/10 pb-8">
				<div className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Research</h1>
					<p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
						In-house robotics engineering projects, research publications, and patent filings by Team
						RoboManipal.
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-6 border-t border-white/10 pt-5">
					{(
						[
							{ id: "all", label: "All" },
							{ id: "projects", label: "Projects" },
							{ id: "papers", label: "Papers" },
							{ id: "patents", label: "Patents" },
						] as { id: ResearchTab; label: string }[]
					).map((tab) => {
						const active = activeTab === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								onClick={(): void => setActiveTab(tab.id)}
								className={cn(
									"relative pb-1.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
									active ? "text-white" : "text-muted-foreground hover:text-foreground"
								)}>
								{tab.label}
								{active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />}
							</button>
						);
					})}
				</div>
			</div>

			{(activeTab === "all" || activeTab === "projects") && (
				<section className="space-y-12">
					<h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
						Engineering Projects
					</h2>

					{works.length === 0 ? (
						<div className="grid grid-cols-1 gap-8 md:grid-cols-2">
							{[0, 1, 2, 3].map((idx) => (
								<div key={idx} className="space-y-3">
									<div className="aspect-[16/10] w-full animate-pulse rounded-sm bg-card" />
									<div className="h-4 w-1/2 animate-pulse rounded-sm bg-card" />
								</div>
							))}
						</div>
					) : (
						statusKeys.map((statusKey) => {
							const group = groupedWorks[statusKey];
							const useTwoColGrid = group.length === 2 || group.length === 4;
							return (
								<div key={statusKey} className="space-y-6">
									<div className="flex flex-col justify-between gap-1 border-b border-white/10 pb-3 sm:flex-row sm:items-baseline">
										<h3 className="font-mono text-sm uppercase tracking-[0.14em] text-foreground">
											{statusKey}
										</h3>
										<p className="text-sm text-muted-foreground">
											{STATUS_DESCRIPTIONS[statusKey] ??
												"Engineering systems and prototypes developed by our research and hardware teams."}
										</p>
									</div>
									<div
										className={cn(
											"grid grid-cols-1 gap-8 md:grid-cols-2",
											!useTwoColGrid && "lg:grid-cols-3"
										)}>
										{group.map((work) => {
											const indexInOrdered = orderedWorks.findIndex((w) => w._id === work._id);
											return (
												<WorkCard
													key={work._id || work.title}
													work={work}
													onOpenModal={(): void =>
														setSelectedWorkIndex(indexInOrdered >= 0 ? indexInOrdered : 0)
													}
												/>
											);
										})}
									</div>
								</div>
							);
						})
					)}
				</section>
			)}

			{(activeTab === "all" || activeTab === "papers") && (
				<section className="space-y-4 border-t border-white/10 pt-10">
					<div className="grid gap-6 md:grid-cols-12 md:items-baseline">
						<div className="space-y-1 md:col-span-4">
							<h2 className="text-2xl font-semibold tracking-tight text-foreground">Research Papers</h2>
							<p className="font-mono text-xs uppercase tracking-wider text-primary">Archive Updating</p>
						</div>
						<div className="space-y-3 md:col-span-8">
							<p className="text-sm leading-relaxed text-muted-foreground">
								RoboManipal&apos;s peer-reviewed IEEE/conference papers and technical manuscripts
								covering autonomous navigation, manipulation, and custom actuator control are currently
								being compiled for public indexing.
							</p>
							<Link
								href="/#contact"
								className="inline-block font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:text-primary">
								Request Preprints or Collaborate →
							</Link>
						</div>
					</div>
				</section>
			)}

			{(activeTab === "all" || activeTab === "patents") && (
				<section className="space-y-4 border-t border-white/10 pt-10">
					<div className="grid gap-6 md:grid-cols-12 md:items-baseline">
						<div className="space-y-1 md:col-span-4">
							<h2 className="text-2xl font-semibold tracking-tight text-foreground">Patents</h2>
							<p className="font-mono text-xs uppercase tracking-wider text-primary">
								IP Registry Updating
							</p>
						</div>
						<div className="space-y-3 md:col-span-8">
							<p className="text-sm leading-relaxed text-muted-foreground">
								Hardware mechanisms, custom motor driver architectures, and electromechanical filings
								developed in-house are being prepared for publication in this IP registry.
							</p>
							<Link
								href="/#contact"
								className="inline-block font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:text-primary">
								Technical Inquiries →
							</Link>
						</div>
					</div>
				</section>
			)}

			{activeWork && selectedWorkIndex !== null && (
				<WorkDetailModal
					work={activeWork}
					isOpen={true}
					onClose={(): void => setSelectedWorkIndex(null)}
					currentIndex={selectedWorkIndex}
					totalCount={orderedWorks.length}
					onNext={(): void =>
						setSelectedWorkIndex((prev) => (prev !== null ? (prev + 1) % orderedWorks.length : 0))
					}
					onPrev={(): void =>
						setSelectedWorkIndex((prev) =>
							prev !== null ? (prev - 1 + orderedWorks.length) % orderedWorks.length : 0
						)
					}
				/>
			)}
		</div>
	);
}
