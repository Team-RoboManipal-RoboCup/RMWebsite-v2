"use client";

import { Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useMemo, useState } from "react";

import TeamCategory from "@/components/Team/TeamCategory";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import useActiveTeamYear from "@/lib/hooks/useActiveTeamYear";
import useMembers from "@/lib/hooks/useMembers";
import { cn } from "@/lib/utils";

interface TeamDirectoryProps {
	initialMode?: "current" | "alumni";
}

function formatBatchLabel(year: number): string {
	return `${year}-${(year + 1).toString().slice(-2)}`;
}

function TeamDirectoryContent({ initialMode = "current" }: TeamDirectoryProps): React.JSX.Element {
	const searchParams = useSearchParams();
	const members = useMembers();
	const activeYear = useActiveTeamYear();

	const urlMode = searchParams.get("mode");
	const urlSubsystem = searchParams.get("subsystem");
	const urlYear = searchParams.get("year");

	const [mode, setMode] = useState<"current" | "alumni">(urlMode === "alumni" ? "alumni" : initialMode);
	const [selectedAlumniYear, setSelectedAlumniYear] = useState<number | undefined>(() => {
		const parsed = urlYear ? parseInt(urlYear, 10) : NaN;
		return !Number.isNaN(parsed) ? parsed : undefined;
	});
	const [subsystemFilter, setSubsystemFilter] = useState<string>(urlSubsystem ? urlSubsystem.toLowerCase() : "all");
	const [searchQuery, setSearchQuery] = useState<string>("");

	useEffect(() => {
		if (urlSubsystem) {
			setSubsystemFilter(urlSubsystem.toLowerCase());
		}
	}, [urlSubsystem]);

	useEffect(() => {
		if (urlMode === "alumni" || urlMode === "current") {
			setMode(urlMode);
		}
	}, [urlMode]);

	useEffect(() => {
		if (urlYear) {
			const parsed = parseInt(urlYear, 10);
			if (!Number.isNaN(parsed)) {
				setSelectedAlumniYear(parsed);
			}
		}
	}, [urlYear]);

	const alumniYears = useMemo(() => {
		if (activeYear === undefined) return [];
		return Object.keys(members)
			.map((year) => parseInt(year, 10))
			.filter((year) => !Number.isNaN(year) && year < activeYear)
			.sort((a, b) => b - a);
	}, [members, activeYear]);

	useEffect(() => {
		if (alumniYears.length === 0) return;
		if (selectedAlumniYear !== undefined && alumniYears.includes(selectedAlumniYear)) return;
		setSelectedAlumniYear(alumniYears[0]);
	}, [alumniYears, selectedAlumniYear]);

	const isLoading = activeYear === undefined || Object.keys(members).length === 0;

	const rosterForMode = useMemo(() => {
		if (activeYear === undefined) return [];
		if (mode === "current") {
			const list = members[String(activeYear)];
			return Array.isArray(list) ? list : [];
		}
		if (selectedAlumniYear === undefined) return [];
		const list = members[String(selectedAlumniYear)];
		return Array.isArray(list) ? list : [];
	}, [members, activeYear, mode, selectedAlumniYear]);

	const availableSubsystems = useMemo(() => {
		const set = new Set<string>();
		rosterForMode.forEach((m) => {
			if (m.subsystem) set.add(m.subsystem.toLowerCase());
		});
		return Array.from(set).sort();
	}, [rosterForMode]);

	const displayedMembers = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		const byQuery = !q
			? rosterForMode
			: rosterForMode.filter((m) => {
					const name = (m.name || "").toLowerCase();
					const role = (m.role || "").toLowerCase();
					const sub = (m.subsystem || "").toLowerCase();
					return name.includes(q) || role.includes(q) || sub.includes(q);
			  });

		const normFilter = subsystemFilter.toLowerCase();
		if (normFilter === "all") return byQuery;
		if (normFilter === "heads") {
			return byQuery.filter((m) => {
				const role = (m.role || "").toLowerCase();
				return (
					role.includes("head") || role.includes("team") || role.includes("tech lead") || role === "founder"
				);
			});
		}
		return byQuery.filter((m) => (m.subsystem || "").toLowerCase() === normFilter);
	}, [rosterForMode, searchQuery, subsystemFilter]);

	const fallbackAlumniMatchYear = useMemo(() => {
		if (subsystemFilter === "all" || subsystemFilter === "heads" || alumniYears.length === 0) return undefined;
		for (const yr of alumniYears) {
			const list = members[String(yr)];
			if (!Array.isArray(list)) continue;
			const hasMatch = list.some((m) => (m.subsystem || "").toLowerCase() === subsystemFilter);
			if (hasMatch) return yr;
		}
		return undefined;
	}, [subsystemFilter, alumniYears, members]);

	const resetFilters = (): void => {
		setSubsystemFilter("all");
		setSearchQuery("");
	};

	return (
		<div className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-24 pt-28 sm:px-8 lg:px-12">
			<div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-end">
				<div className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Team</h1>
					<p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
						{mode === "current"
							? `Active ${
									activeYear !== undefined ? formatBatchLabel(activeYear) : ""
							  } engineering roster across ${availableSubsystems.length || 5} technical subsystems.`
							: `Alumni directory${
									selectedAlumniYear ? ` · ${formatBatchLabel(selectedAlumniYear)} batch` : ""
							  }.`}
					</p>
				</div>

				<div className="flex flex-wrap items-center gap-4">
					<div
						role="tablist"
						aria-label="Team roster view"
						className="flex items-center gap-5 border-b border-white/10">
						<button
							type="button"
							role="tab"
							aria-selected={mode === "current"}
							onClick={(): void => {
								setMode("current");
								resetFilters();
							}}
							className={cn(
								"relative pb-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
								mode === "current" ? "text-white" : "text-muted-foreground hover:text-foreground"
							)}>
							Current{activeYear !== undefined ? ` (${formatBatchLabel(activeYear)})` : ""}
							{mode === "current" && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />}
						</button>
						<button
							type="button"
							role="tab"
							aria-selected={mode === "alumni"}
							onClick={(): void => {
								setMode("alumni");
								resetFilters();
							}}
							className={cn(
								"relative pb-2.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
								mode === "alumni" ? "text-white" : "text-muted-foreground hover:text-foreground"
							)}>
							Alumni
							{mode === "alumni" && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />}
						</button>
					</div>

					{mode === "alumni" && alumniYears.length > 0 && selectedAlumniYear !== undefined && (
						<Select
							value={String(selectedAlumniYear)}
							onValueChange={(val): void => {
								setSelectedAlumniYear(parseInt(val, 10));
								resetFilters();
							}}>
							<SelectTrigger
								aria-label="Select alumni batch"
								className="h-9 w-36 rounded-sm border-white/15 bg-card/70 font-mono text-xs">
								<SelectValue />
							</SelectTrigger>
							<SelectContent className="border-white/15 bg-card">
								{alumniYears.map((year) => (
									<SelectItem key={year} value={String(year)} className="font-mono text-xs">
										Batch {formatBatchLabel(year)}
									</SelectItem>
								))}
							</SelectContent>
						</Select>
					)}
				</div>
			</div>

			{!isLoading && rosterForMode.length > 0 && (
				<div className="flex flex-col justify-between gap-4 border-b border-white/10 py-3.5 md:flex-row md:items-center">
					<div className="flex flex-wrap items-center gap-x-6 gap-y-2">
						<button
							type="button"
							onClick={(): void => setSubsystemFilter("all")}
							className={cn(
								"font-mono text-xs uppercase tracking-wider transition-colors",
								subsystemFilter === "all"
									? "text-primary"
									: "text-muted-foreground hover:text-foreground"
							)}>
							All ({rosterForMode.length})
						</button>
						<button
							type="button"
							onClick={(): void => setSubsystemFilter("heads")}
							className={cn(
								"font-mono text-xs uppercase tracking-wider transition-colors",
								subsystemFilter === "heads"
									? "text-primary"
									: "text-muted-foreground hover:text-foreground"
							)}>
							Heads
						</button>
						{availableSubsystems.map((sub) => (
							<button
								key={sub}
								type="button"
								onClick={(): void => setSubsystemFilter(sub)}
								className={cn(
									"font-mono text-xs uppercase tracking-wider transition-colors",
									subsystemFilter === sub
										? "text-primary"
										: "text-muted-foreground hover:text-foreground"
								)}>
								{sub}
							</button>
						))}
					</div>

					<div className="relative w-full md:w-64">
						<Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
						<input
							id="team-member-search"
							type="text"
							value={searchQuery}
							onChange={(e): void => setSearchQuery(e.target.value)}
							placeholder="Search member or role..."
							aria-label="Search team members"
							className="h-8 w-full rounded-sm border border-white/15 bg-card/50 pl-8 pr-7 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
						/>
						{searchQuery && (
							<button
								type="button"
								onClick={(): void => setSearchQuery("")}
								aria-label="Clear search"
								className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white">
								<X className="h-3.5 w-3.5" />
							</button>
						)}
					</div>
				</div>
			)}

			<div className="mt-10">
				{isLoading ? (
					<div className="flex flex-wrap justify-center gap-5 sm:gap-6">
						{Array.from({ length: 8 }).map((_, idx) => (
							<div key={idx} className="w-[148px] space-y-3 xs:w-[158px] sm:w-[180px]">
								<div className="aspect-square w-full animate-pulse rounded-sm bg-card" />
								<div className="mx-auto h-4 w-2/3 animate-pulse rounded-sm bg-card" />
							</div>
						))}
					</div>
				) : displayedMembers.length === 0 ? (
					<div className="flex flex-col items-center gap-4 border border-white/10 bg-[#0b0b0e] px-6 py-12 text-center">
						<p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
							No team members match this filter.
						</p>
						<div className="flex flex-wrap items-center justify-center gap-3">
							<button
								type="button"
								onClick={resetFilters}
								className="rounded-sm border border-white/20 px-4 py-2 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-white hover:bg-white/5">
								Clear Filters
							</button>
							{fallbackAlumniMatchYear !== undefined && (
								<button
									type="button"
									onClick={(): void => {
										setMode("alumni");
										setSelectedAlumniYear(fallbackAlumniMatchYear);
										setSearchQuery("");
									}}
									className="rounded-sm bg-primary px-4 py-2 font-mono text-xs uppercase tracking-wider text-white transition-colors hover:bg-primary/90">
									View {subsystemFilter} in {formatBatchLabel(fallbackAlumniMatchYear)} Alumni →
								</button>
							)}
						</div>
					</div>
				) : (
					<TeamCategory details={displayedMembers} activeFilter={subsystemFilter} />
				)}
			</div>
		</div>
	);
}

export default function TeamDirectory({ initialMode = "current" }: TeamDirectoryProps): React.JSX.Element {
	return (
		<Suspense
			fallback={
				<div className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-24 pt-28 sm:px-8 lg:px-12">
					<div className="h-10 w-48 animate-pulse rounded-sm bg-card" />
				</div>
			}>
			<TeamDirectoryContent initialMode={initialMode} />
		</Suspense>
	);
}
