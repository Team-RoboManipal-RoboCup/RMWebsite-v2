"use client";

import moment from "moment";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { RiExternalLinkLine } from "react-icons/ri";

import { Work } from "@/lib/models";
import { getSafeHttpUrl } from "@/lib/security";

import { WorkDetailModal } from "./WorkDetailModal";

interface WorkCardProps {
	work: Work;
	onOpenModal?: () => void;
}

export default function WorkCard({ work, onOpenModal }: WorkCardProps): React.JSX.Element {
	const [loading, setLoading] = useState(true);
	const [localModalOpen, setLocalModalOpen] = useState(false);
	const rawStatus = work.status as string | undefined;
	const status = rawStatus && rawStatus.length > 0 ? rawStatus : "In Progress";
	const hasDate = Boolean(work.date as Date | undefined);
	const safeWorkLink = getSafeHttpUrl(work.link);

	const handleOpen = (): void => {
		if (onOpenModal) {
			onOpenModal();
		} else {
			setLocalModalOpen(true);
		}
	};

	const isCadDiagram = work.title.trim().toLowerCase().includes("a.r.n.a.v");

	return (
		<>
			<article className="group flex h-full flex-col justify-between border-b border-white/10 pb-5">
				<div>
					<button
						type="button"
						className="relative block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-sm border border-white/10 bg-[#050507] text-left"
						onClick={handleOpen}
						aria-label={`View specs for ${work.title}`}>
						<Image
							src={work.image as string}
							alt={work.title}
							fill
							sizes="(max-width: 768px) 100vw, 480px"
							className={`object-contain p-2 transition-transform duration-300 group-hover:scale-[1.03] ${
								isCadDiagram ? "brightness-95 contrast-125 hue-rotate-180 invert" : ""
							} ${loading ? "animate-pulse bg-secondary" : ""}`}
							onLoadingComplete={(): void => setLoading(false)}
						/>
					</button>

					<div className="mt-4 flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
						<span className={status === "Completed" ? "text-emerald-400" : "text-primary"}>{status}</span>
						{hasDate && <span>{moment(work.date).format("MMM YYYY")}</span>}
					</div>

					<h4 className="mt-1.5 text-lg font-semibold text-foreground">{work.title}</h4>
					<p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
						{work.description}
					</p>
				</div>

				<div className="mt-4 flex items-center justify-between pt-2">
					<button
						type="button"
						onClick={handleOpen}
						className="font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:text-primary">
						Read Specs →
					</button>
					{safeWorkLink && (
						<Link
							href={safeWorkLink}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={`Open external link for ${work.title}`}
							className="text-muted-foreground transition-colors hover:text-white">
							<RiExternalLinkLine className="h-4 w-4" />
						</Link>
					)}
				</div>
			</article>

			{!onOpenModal && (
				<WorkDetailModal work={work} isOpen={localModalOpen} onClose={(): void => setLocalModalOpen(false)} />
			)}
		</>
	);
}
