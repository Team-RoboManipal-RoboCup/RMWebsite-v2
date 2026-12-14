"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import React, { useState } from "react";

import useExperience from "@/lib/hooks/useExperience";
import { Experience as ExperienceModel } from "@/lib/models";

const ExperienceRow = ({ experience }: { experience: ExperienceModel }): React.JSX.Element => {
	const images = Array.isArray(experience.images) ? experience.images.filter(Boolean) : [];
	const [imageIndex, setImageIndex] = useState(0);

	const handlePrev = (): void => {
		setImageIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
	};

	const handleNext = (): void => {
		setImageIndex((prev) => (prev + 1 < images.length ? prev + 1 : 0));
	};

	return (
		<article className="grid grid-cols-1 gap-6 py-8 lg:grid-cols-12 lg:items-start">
			<div className="flex items-center gap-3 lg:col-span-2">
				{experience.icon && (
					<div
						className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-white/15 bg-card"
						style={experience.iconBg ? { backgroundColor: experience.iconBg } : undefined}>
						<Image
							width={28}
							height={28}
							src={experience.icon as string}
							alt={`${experience.title} icon`}
							className="h-6 w-6 object-contain"
						/>
					</div>
				)}
				<p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">{experience.date}</p>
			</div>

			<div className={`space-y-3 ${images.length > 0 ? "lg:col-span-6" : "lg:col-span-10"}`}>
				<div className="space-y-1.5">
					<h3 className="text-xl font-semibold text-foreground">{experience.title}</h3>
					{experience.competition && (
						<p className="text-sm leading-relaxed text-foreground/80">{experience.competition}</p>
					)}
				</div>
				{Array.isArray(experience.points) && experience.points.length > 0 && (
					<ul className="space-y-2 pt-1 text-sm leading-relaxed text-muted-foreground">
						{experience.points.map((point, idx) => (
							<li key={idx} className="flex items-start gap-2.5">
								<span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
								<span>{point}</span>
							</li>
						))}
					</ul>
				)}
			</div>

			{images.length > 0 && (
				<div className="relative overflow-hidden rounded-sm border border-white/10 bg-[#050507] lg:col-span-4">
					<div className="relative h-64 w-full">
						<Image
							src={images[imageIndex] as string}
							alt={`${experience.title} — photo ${imageIndex + 1}`}
							fill
							sizes="(max-width: 1024px) 100vw, 400px"
							className="object-contain p-1.5"
						/>
						{images.length > 1 && (
							<>
								<button
									type="button"
									onClick={handlePrev}
									aria-label="Previous competition image"
									className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm border border-white/20 bg-black/75 text-white transition-colors hover:bg-primary">
									<ChevronLeft className="h-4 w-4" />
								</button>
								<button
									type="button"
									onClick={handleNext}
									aria-label="Next competition image"
									className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-sm border border-white/20 bg-black/75 text-white transition-colors hover:bg-primary">
									<ChevronRight className="h-4 w-4" />
								</button>
								<div className="absolute bottom-2 right-2 bg-black/80 px-2 py-0.5 font-mono text-[11px] tabular-nums text-white">
									{imageIndex + 1}/{images.length}
								</div>
							</>
						)}
					</div>
				</div>
			)}
		</article>
	);
};

export default function Experience(): React.JSX.Element {
	const experiences = useExperience();
	const [visibleCount, setVisibleCount] = useState<number>(4);

	return (
		<section className="space-y-6">
			<div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
				<h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
					Competition Timeline
				</h2>
				<p className="text-sm text-muted-foreground">
					Chronological archive of national and international robotics entries.
				</p>
			</div>

			{experiences.length === 0 ? (
				<div className="space-y-4">
					{[0, 1, 2].map((idx) => (
						<div key={idx} className="h-44 animate-pulse rounded-sm border border-white/10 bg-card/60" />
					))}
				</div>
			) : (
				<div className="divide-y divide-white/10 border-y border-white/10">
					{experiences.slice(0, visibleCount).map((experience) => (
						<ExperienceRow key={experience._id} experience={experience} />
					))}
				</div>
			)}

			{visibleCount < experiences.length && (
				<div className="flex justify-center pt-4">
					<button
						type="button"
						onClick={(): void => setVisibleCount((prev) => Math.min(prev + 4, experiences.length))}
						className="rounded-sm border border-white/15 bg-transparent px-5 py-2.5 font-mono text-xs uppercase tracking-wider text-foreground transition-colors hover:border-white hover:bg-white/5">
						Load More ({experiences.length - visibleCount} remaining)
					</button>
				</div>
			)}
		</section>
	);
}
