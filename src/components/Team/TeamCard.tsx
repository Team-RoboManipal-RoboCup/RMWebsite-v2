"use client";

import Link from "next/link";
import React from "react";
import { BiLogoGmail } from "react-icons/bi";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TeamMember } from "@/lib/models";
import { getSafeEmail, getSafeHttpUrl } from "@/lib/security";
import { cn } from "@/lib/utils";

const formatTitle = (original: string): string => {
	return original
		.trim()
		.toLowerCase()
		.split(/\s+/)
		.filter(Boolean)
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(" ");
};

interface TeamCardProps {
	member: TeamMember;
	featured?: boolean;
}

export default function TeamCard({ member, featured = false }: TeamCardProps): React.JSX.Element {
	const safeEmail = getSafeEmail(member.mail);
	const rawSafeLinkedin = getSafeHttpUrl(member.linkedin);
	const safeLinkedin =
		rawSafeLinkedin && !rawSafeLinkedin.toLowerCase().includes("linkedin.com/me") ? rawSafeLinkedin : null;
	const safeGithub = getSafeHttpUrl(member.github);
	const name = member.name ? formatTitle(member.name) : "Team Member";
	const role = member.role || "Member";
	const roleDisplay =
		role.toLowerCase().includes("head") && member.subsystem ? `${formatTitle(member.subsystem)} Head` : role;

	return (
		<article
			className={cn(
				"group flex flex-col items-center text-center",
				featured ? "w-[162px] sm:w-[196px]" : "w-[148px] xs:w-[158px] sm:w-[180px]"
			)}>
			<Avatar
				className={cn(
					"relative aspect-square h-auto w-full overflow-hidden rounded-sm border bg-card",
					featured ? "border-primary/40" : "border-white/10"
				)}>
				<AvatarImage
					loading="eager"
					className="h-full w-full rounded-none object-cover object-top grayscale-[20%] transition-all duration-300 group-hover:scale-[1.03] group-hover:grayscale-0"
					src={member.image as string}
					alt={name}
				/>
				<AvatarFallback className="flex h-full w-full items-center justify-center rounded-none bg-secondary font-mono text-base uppercase text-muted-foreground">
					{name.slice(0, 2)}
				</AvatarFallback>
				<span
					aria-hidden="true"
					className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/10 ring-1 ring-inset ring-white/10"
				/>
			</Avatar>

			<div className="mt-2.5 flex w-full flex-col items-center border-b border-white/10 pb-2.5">
				<div className="flex h-9 items-center justify-center">
					<h3 className="line-clamp-2 text-[13px] font-medium leading-tight text-foreground">{name}</h3>
				</div>
				<p
					className={cn(
						"mt-0.5 font-mono text-[10px] uppercase tracking-wider",
						featured || role.toLowerCase().includes("senior") || role.toLowerCase().includes("head")
							? "text-primary"
							: "text-muted-foreground"
					)}>
					{roleDisplay}
				</p>

				<div className="mt-2 flex min-h-[16px] items-center justify-center gap-3">
					{safeEmail && (
						<Link
							href={`mailto:${safeEmail}`}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`Email ${name}`}
							className="text-muted-foreground transition-colors hover:text-white">
							<BiLogoGmail className="h-3.5 w-3.5" />
						</Link>
					)}
					{safeLinkedin && (
						<Link
							href={safeLinkedin}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`${name} on LinkedIn`}
							className="text-muted-foreground transition-colors hover:text-white">
							<FaLinkedinIn className="h-3.5 w-3.5" />
						</Link>
					)}
					{safeGithub && (
						<Link
							href={safeGithub}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`${name} on GitHub`}
							className="text-muted-foreground transition-colors hover:text-white">
							<FaGithub className="h-3.5 w-3.5" />
						</Link>
					)}
				</div>
			</div>
		</article>
	);
}
