"use client";

import { useMemo } from "react";

import { subsystemText } from "@/lib/constants";
import { TeamMember } from "@/lib/models";

import TeamCard from "./TeamCard";

const SUBSYSTEM_ORDER = ["coding", "electronics", "mechanical", "research", "simulation", "management"];
const LEAD_ORDER = ["team leader", "tech lead", "team manager", "founder"];

const SubSystemSection = ({
	subsystem,
	details,
	includeSubsystemHeads = false,
}: {
	subsystem: string;
	details: TeamMember[];
	includeSubsystemHeads?: boolean;
}): React.JSX.Element | null => {
	const { subsystemHeads, seniorMembers, regularMembers } = useMemo(() => {
		const subMembers = details.filter(
			(member) => Boolean(member.subsystem) && member.subsystem.toLowerCase() === subsystem.toLowerCase()
		);

		const heads = includeSubsystemHeads
			? subMembers
					.filter((m) => {
						const role = (m.role || "").toLowerCase();
						return role.includes("head") && !role.includes("team") && !role.includes("tech lead");
					})
					.sort((a, b) => (a.name || "").localeCompare(b.name || ""))
			: [];

		const seniors = subMembers
			.filter((m) => (m.role || "").toLowerCase() === "senior member")
			.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

		const regulars = subMembers
			.filter((m) => (m.role || "").toLowerCase() === "member")
			.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

		return { subsystemHeads: heads, seniorMembers: seniors, regularMembers: regulars };
	}, [details, subsystem, includeSubsystemHeads]);

	if (subsystemHeads.length === 0 && seniorMembers.length === 0 && regularMembers.length === 0) return null;

	const subKey = subsystem.toLowerCase();
	const subText = subsystemText[subKey];
	const [tagline, description] = subText
		? subText
				.split("\n")
				.map((s) => s.trim())
				.filter(Boolean)
		: ["", ""];

	return (
		<section className="w-full space-y-8 border-t border-white/10 pt-12">
			<div className="mx-auto max-w-2xl space-y-2 text-center">
				<h2 className="text-2xl font-semibold uppercase tracking-tight text-foreground sm:text-3xl">
					{subsystem}
				</h2>
				{tagline && <p className="text-sm font-medium text-primary/90">{tagline}</p>}
				{description && <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>}
			</div>

			{subsystemHeads.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center justify-center gap-3">
						<span className="h-px w-8 bg-white/15" />
						<h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
							Subsystem Head{subsystemHeads.length > 1 ? "s" : ""}
						</h3>
						<span className="h-px w-8 bg-white/15" />
					</div>
					<div className="flex flex-wrap justify-center gap-5 sm:gap-6">
						{subsystemHeads.map((member) => (
							<TeamCard key={member._id} member={member} featured />
						))}
					</div>
				</div>
			)}

			{seniorMembers.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center justify-center gap-3">
						<span className="h-px w-8 bg-white/15" />
						<h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
							Senior Members
						</h3>
						<span className="h-px w-8 bg-white/15" />
					</div>
					<div className="flex flex-wrap justify-center gap-5 sm:gap-6">
						{seniorMembers.map((member) => (
							<TeamCard key={member._id} member={member} />
						))}
					</div>
				</div>
			)}

			{regularMembers.length > 0 && (
				<div className="space-y-4">
					{(seniorMembers.length > 0 || subsystemHeads.length > 0) && (
						<div className="flex items-center justify-center gap-3 pt-2">
							<span className="h-px w-8 bg-white/15" />
							<h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
								Members
							</h3>
							<span className="h-px w-8 bg-white/15" />
						</div>
					)}
					<div className="flex flex-wrap justify-center gap-5 sm:gap-6">
						{regularMembers.map((member) => (
							<TeamCard key={member._id} member={member} />
						))}
					</div>
				</div>
			)}
		</section>
	);
};

const HeadDetails = ({ details }: { details: TeamMember[] }): React.JSX.Element | null => {
	const managers = useMemo(
		() =>
			details
				.filter((member) => {
					const role = (member.role || "").toLowerCase();
					return role.includes("team") || role.includes("tech lead") || role === "founder";
				})
				.sort((a, b) => {
					const ra = LEAD_ORDER.indexOf((a.role || "").toLowerCase());
					const rb = LEAD_ORDER.indexOf((b.role || "").toLowerCase());
					if (ra !== rb) {
						return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
					}
					return (a.name || "").localeCompare(b.name || "");
				}),
		[details]
	);
	const heads = useMemo(
		() =>
			details
				.filter((member) => {
					const role = (member.role || "").toLowerCase();
					return role.includes("head") && !role.includes("team") && !role.includes("tech lead");
				})
				.sort((a, b) => (a.subsystem || "").localeCompare(b.subsystem || "")),
		[details]
	);

	if (managers.length === 0 && heads.length === 0) return null;

	return (
		<section className="w-full space-y-10">
			<div className="mx-auto max-w-2xl space-y-2 text-center">
				<h2 className="text-2xl font-semibold uppercase tracking-tight text-foreground sm:text-3xl">
					Team Leadership
				</h2>
				<p className="text-sm leading-relaxed text-muted-foreground">
					Team leaders, managers, and subsystem heads guiding design, fabrication, and competition readiness.
				</p>
			</div>

			{managers.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center justify-center gap-3">
						<span className="h-px w-8 bg-white/15" />
						<h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary">
							Team Leads &amp; Management
						</h3>
						<span className="h-px w-8 bg-white/15" />
					</div>
					<div className="flex flex-wrap justify-center gap-6 sm:gap-8">
						{managers.map((member) => (
							<TeamCard key={member._id} member={member} featured />
						))}
					</div>
				</div>
			)}

			{heads.length > 0 && (
				<div className="space-y-4">
					<div className="flex items-center justify-center gap-3">
						<span className="h-px w-8 bg-white/15" />
						<h3 className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
							Subsystem Heads
						</h3>
						<span className="h-px w-8 bg-white/15" />
					</div>
					<div className="flex flex-wrap justify-center gap-5 sm:gap-6">
						{heads.map((member) => (
							<TeamCard key={member._id} member={member} />
						))}
					</div>
				</div>
			)}
		</section>
	);
};

export default function TeamCategory({
	details,
	activeFilter = "all",
}: {
	details: TeamMember[];
	activeFilter?: string;
}): React.ReactElement {
	const subsystems = useMemo(() => {
		const present = new Set<string>();
		details.forEach((member) => {
			if (member.subsystem) present.add(member.subsystem.toLowerCase());
		});
		return Array.from(present).sort((a, b) => {
			const ia = SUBSYSTEM_ORDER.indexOf(a);
			const ib = SUBSYSTEM_ORDER.indexOf(b);
			if (ia === -1 && ib === -1) return a.localeCompare(b);
			if (ia === -1) return 1;
			if (ib === -1) return -1;
			return ia - ib;
		});
	}, [details]);

	const normalizedFilter = activeFilter.toLowerCase();
	const isSingleSubsystemView = normalizedFilter !== "all" && normalizedFilter !== "heads";

	return (
		<div className="w-full space-y-14">
			{(normalizedFilter === "all" || normalizedFilter === "heads") && <HeadDetails details={details} />}
			{subsystems
				.filter((sub) => normalizedFilter === "all" || normalizedFilter === sub)
				.map((subsystem) => (
					<SubSystemSection
						key={subsystem}
						subsystem={subsystem}
						details={details}
						includeSubsystemHeads={isSingleSubsystemView}
					/>
				))}
		</div>
	);
}
