"use client";

import { ChevronDown, ChevronLeft, ChevronRight, FileText, Play, X } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

import useRoboCupVideos from "@/lib/hooks/useRoboCupVideos";
import { cn } from "@/lib/utils";

export default function HeroSection(): React.JSX.Element {
	const [isVideoOpen, setIsVideoOpen] = useState(false);
	const [isDropdownOpen, setIsDropdownOpen] = useState(false);
	const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
	const videos = useRoboCupVideos();
	const dropdownRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const handleClickOutside = (event: MouseEvent): void => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
				setIsDropdownOpen(false);
			}
		};

		if (isDropdownOpen) {
			document.addEventListener("mousedown", handleClickOutside);
		}
		return (): void => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, [isDropdownOpen]);

	useEffect(() => {
		if (!isVideoOpen) return;
		const handleKeyDown = (e: KeyboardEvent): void => {
			if (e.key === "Escape") setIsVideoOpen(false);
			if (e.key === "ArrowRight") {
				setCurrentVideoIndex((prev) => (prev + 1 < videos.length ? prev + 1 : prev));
			}
			if (e.key === "ArrowLeft") {
				setCurrentVideoIndex((prev) => (prev - 1 >= 0 ? prev - 1 : prev));
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return (): void => window.removeEventListener("keydown", handleKeyDown);
	}, [isVideoOpen, videos.length]);

	const handleNextVideo = (): void => {
		setCurrentVideoIndex((prev) => (prev + 1 < videos.length ? prev + 1 : prev));
	};

	const handlePrevVideo = (): void => {
		setCurrentVideoIndex((prev) => (prev - 1 >= 0 ? prev - 1 : prev));
	};

	return (
		<section className="grid items-center gap-10 border-b border-white/10 pb-14 lg:grid-cols-12">
			<div className="space-y-6 lg:col-span-7">
				<div className="space-y-2">
					<p className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
						International League
					</p>
					<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
						RoboCup<span className="text-primary">@Work</span>
					</h2>
				</div>

				<p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
					RoboCup@Work targets autonomous mobile manipulation in industrial and logistical environments —
					combining object recognition, precision grasping, and dynamic navigation.
				</p>

				<div className="flex flex-wrap items-center gap-3">
					<div ref={dropdownRef} className="relative">
						<button
							type="button"
							onClick={(): void => setIsDropdownOpen((prev) => !prev)}
							aria-expanded={isDropdownOpen}
							className="inline-flex items-center gap-2 rounded-sm bg-white px-4 py-2.5 text-sm font-medium text-black transition-colors hover:bg-primary hover:text-white">
							<FileText className="h-4 w-4" />
							<span>Team Description Paper</span>
							<ChevronDown
								className={cn("h-4 w-4 transition-transform", isDropdownOpen && "rotate-180")}
							/>
						</button>
						{isDropdownOpen && (
							<div className="absolute left-0 top-full z-20 mt-1.5 w-52 overflow-hidden rounded-sm border border-white/15 bg-card shadow-lg">
								<a
									href="/RoboCup-TDP-2026.pdf"
									target="_blank"
									rel="noopener noreferrer"
									onClick={(): void => setIsDropdownOpen(false)}
									className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-white/5">
									<span>TDP 2026</span>
									<span className="font-mono text-xs text-primary">PDF ↗</span>
								</a>
								<a
									href="/RoboCup-TDP-2025.pdf"
									target="_blank"
									rel="noopener noreferrer"
									onClick={(): void => setIsDropdownOpen(false)}
									className="flex w-full items-center justify-between border-t border-white/10 px-4 py-2.5 text-left text-sm text-foreground transition-colors hover:bg-white/5">
									<span>TDP 2025</span>
									<span className="font-mono text-xs text-primary">PDF ↗</span>
								</a>
							</div>
						)}
					</div>

					<button
						type="button"
						onClick={(): void => setIsVideoOpen(true)}
						disabled={videos.length === 0}
						className="inline-flex items-center gap-2 rounded-sm border border-white/20 bg-transparent px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-white hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40">
						<Play className="h-4 w-4 text-primary" />
						<span>Watch Videos{videos.length > 0 ? ` (${videos.length})` : ""}</span>
					</button>
				</div>
			</div>

			<div className="flex justify-center lg:col-span-5">
				<div className="relative flex h-44 w-full max-w-xs items-center justify-center overflow-hidden rounded-sm border border-white/15 bg-zinc-200/95 p-5 sm:h-52">
					<Image
						src="/rcup_logo.jpg"
						alt="RoboCup@Work Logo"
						fill
						sizes="(max-width: 1024px) 100vw, 320px"
						className="object-contain p-4 mix-blend-multiply"
						priority
					/>
				</div>
			</div>

			{isVideoOpen && videos.length > 0 && (
				<div
					className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
					onClick={(): void => setIsVideoOpen(false)}
					role="dialog"
					aria-modal="true"
					aria-label="RoboCup video player">
					<div
						className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-white/15 bg-card"
						onClick={(e): void => e.stopPropagation()}>
						<div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
							<p className="text-sm font-medium text-foreground">
								{videos[currentVideoIndex]?.caption || videos[currentVideoIndex]?.title}
							</p>
							<button
								type="button"
								onClick={(): void => setIsVideoOpen(false)}
								className="rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-white/10 hover:text-foreground"
								aria-label="Close video modal">
								<X className="h-5 w-5" />
							</button>
						</div>

						<div className="bg-black">
							<video
								key={currentVideoIndex}
								src={videos[currentVideoIndex]?.video}
								controls
								autoPlay
								className="max-h-[70vh] w-full object-contain"
							/>
						</div>

						{videos.length > 1 && (
							<div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
								<button
									type="button"
									onClick={handlePrevVideo}
									disabled={currentVideoIndex === 0}
									className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-40">
									<ChevronLeft className="h-4 w-4" />
									Previous
								</button>
								<span className="font-mono text-xs tabular-nums text-muted-foreground">
									{currentVideoIndex + 1} / {videos.length}
								</span>
								<button
									type="button"
									onClick={handleNextVideo}
									disabled={currentVideoIndex === videos.length - 1}
									className="inline-flex items-center gap-1.5 rounded-sm border border-white/15 px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-white/40 disabled:cursor-not-allowed disabled:opacity-40">
									Next
									<ChevronRight className="h-4 w-4" />
								</button>
							</div>
						)}
					</div>
				</div>
			)}
		</section>
	);
}
