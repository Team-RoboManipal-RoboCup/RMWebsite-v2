"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";

import { AntaFont } from "@/lib/font";
import useHeroMedia from "@/lib/hooks/useHeroMedia";
import { cn } from "@/lib/utils";

interface HeroProps {
	videoSrc?: string;
	posterSrc?: string;
}

interface HeroReelSlide {
	id: string;
	code: string;
	label: string;
	src: string;
	alt: string;
}

const HERO_SLIDES: HeroReelSlide[] = [
	{
		id: "vision-gripper",
		code: "CAM_01",
		label: "PERCEPTION // ZED + GRIPPER",
		src: "/karma3.jpg",
		alt: "ZED stereo camera, custom PCBs, and 3D-printed end effector on test bench",
	},
	{
		id: "robocon-arena",
		code: "CAM_02",
		label: "ARENA // ABU ROBOCON",
		src: "/about_2.jpg",
		alt: "Team RoboManipal with competition robots at ABU ROBOCON",
	},
];

export default function Hero({ videoSrc, posterSrc }: HeroProps): React.JSX.Element {
	const [activeIndex, setActiveIndex] = useState(0);
	const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
	const [videoReady, setVideoReady] = useState(false);
	const [isPaused, setIsPaused] = useState(false);
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const sanityMedia = useHeroMedia();

	// Keep studio stage dark until Sanity resolves so we avoid double downloads or flashing fallback photos
	const activeVideoSrc = sanityMedia.loaded ? sanityMedia.videoUrl ?? videoSrc : undefined;
	const activePosterSrc = sanityMedia.posterUrl ?? posterSrc;
	const activeReelLabel = sanityMedia.reelLabel ?? "KARMA // 6-DOF REEL";
	const showVideoStage = !sanityMedia.loaded || Boolean(activeVideoSrc ?? activePosterSrc);

	useEffect(() => {
		if (!activeVideoSrc) return;

		const prefersReduced =
			typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const video = videoRef.current;
		if (!video) return;

		if (video.readyState >= 2) {
			setVideoReady(true);
		} else {
			setVideoReady(false);
		}

		if (prefersReduced) {
			video.pause();
			setIsPaused(true);
			return;
		}

		setIsPaused(false);
		void video.play().catch(() => {
			setIsPaused(true);
		});
	}, [activeVideoSrc]);

	useEffect(() => {
		if (showVideoStage) return;
		const timer = setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % HERO_SLIDES.length);
		}, 6000);
		return (): void => clearInterval(timer);
	}, [showVideoStage]);

	const togglePlayback = (): void => {
		const video = videoRef.current;
		if (!video) return;
		if (video.paused) {
			void video.play();
			setIsPaused(false);
		} else {
			video.pause();
			setIsPaused(true);
		}
	};

	const handleMouseMove = (e: React.MouseEvent<HTMLElement>): void => {
		const rect = e.currentTarget.getBoundingClientRect();
		setCursorPos({
			x: e.clientX - rect.left,
			y: e.clientY - rect.top,
		});
	};

	const activeSlide = HERO_SLIDES[activeIndex];

	return (
		<section
			onMouseMove={handleMouseMove}
			onMouseLeave={(): void => setCursorPos(null)}
			className="relative flex min-h-screen w-full items-end overflow-hidden bg-[#050507]">
			{/* Background media slot: prefers Sanity heroMedia, falls back to local video/poster or workshop reels */}
			<div className="absolute inset-0 z-0">
				{showVideoStage ? (
					<div className="relative h-full w-full overflow-hidden">
						{activePosterSrc && (
							<Image
								src={activePosterSrc}
								alt="KARMA 6-DOF autonomous mobile manipulator in studio"
								fill
								priority
								sizes="100vw"
								className="object-cover object-center brightness-[0.82] contrast-[1.06]"
							/>
						)}
						{activeVideoSrc && (
							<video
								ref={videoRef}
								className={cn(
									"relative h-full w-full object-cover object-center brightness-[0.84] contrast-[1.08] saturate-[0.95] transition-opacity duration-700 ease-out",
									videoReady ? "opacity-100" : "opacity-0"
								)}
								src={activeVideoSrc}
								poster={activePosterSrc}
								preload="auto"
								autoPlay
								muted
								loop
								playsInline
								onLoadedData={(): void => setVideoReady(true)}
								onCanPlay={(): void => setVideoReady(true)}
							/>
						)}
					</div>
				) : (
					HERO_SLIDES.map((slide, idx) => (
						<div
							key={slide.id}
							className={cn(
								"absolute inset-0 transition-opacity duration-1000 ease-out",
								idx === activeIndex ? "opacity-100" : "opacity-0"
							)}>
							<Image
								src={slide.src}
								alt={slide.alt}
								fill
								priority={idx === 0}
								sizes="100vw"
								style={{ transitionDuration: "7000ms" }}
								className={cn(
									"object-cover object-center brightness-[0.5] contrast-[1.08] saturate-[0.85] transition-transform ease-linear",
									idx === activeIndex ? "scale-[1.04]" : "scale-100"
								)}
							/>
						</div>
					))
				)}

				{/* Subtle cursor-tracked blueprint grid overlay */}
				<div
					className="pointer-events-none absolute inset-0 hidden opacity-35 transition-opacity duration-300 md:block"
					style={{
						backgroundImage:
							"linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
						backgroundSize: "64px 64px",
						WebkitMaskImage: cursorPos
							? `radial-gradient(320px circle at ${cursorPos.x}px ${cursorPos.y}px, black 0%, transparent 100%)`
							: "radial-gradient(0px circle at 50% 50%, black 0%, transparent 100%)",
						maskImage: cursorPos
							? `radial-gradient(320px circle at ${cursorPos.x}px ${cursorPos.y}px, black 0%, transparent 100%)`
							: "radial-gradient(0px circle at 50% 50%, black 0%, transparent 100%)",
					}}
				/>

				{/* Masked atmospheric depth-blur behind lower-third & left copy zone — keeps robot focal area sharp */}
				<div
					className="pointer-events-none absolute inset-0 backdrop-blur-[8px]"
					style={{
						WebkitMaskImage:
							"linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 22%, rgba(0,0,0,0.28) 44%, transparent 66%)",
						maskImage:
							"linear-gradient(to top, black 0%, rgba(0,0,0,0.85) 22%, rgba(0,0,0,0.28) 44%, transparent 66%)",
					}}
				/>
				<div
					className="pointer-events-none absolute inset-0 hidden backdrop-blur-[6px] md:block"
					style={{
						WebkitMaskImage:
							"linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 30%, transparent 56%)",
						maskImage:
							"linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.45) 30%, transparent 56%)",
					}}
				/>

				{/* Softened lower-right corner lens falloff */}
				<div
					className="pointer-events-none absolute bottom-0 right-0 h-56 w-80 backdrop-blur-[10px]"
					style={{
						background:
							"radial-gradient(ellipse 300px 200px at 100% 100%, rgba(8,8,10,0.92) 0%, rgba(8,8,10,0.45) 55%, transparent 100%)",
						WebkitMaskImage:
							"radial-gradient(ellipse 300px 200px at 100% 100%, black 0%, rgba(0,0,0,0.5) 58%, transparent 100%)",
						maskImage:
							"radial-gradient(ellipse 300px 200px at 100% 100%, black 0%, rgba(0,0,0,0.5) 58%, transparent 100%)",
					}}
				/>

				{/* Directional obsidian scrims & subtle studio vignette */}
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/75 via-transparent to-background" />
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />
				<div
					className="pointer-events-none absolute inset-0"
					style={{
						background:
							"radial-gradient(ellipse 85% 75% at 55% 45%, transparent 45%, rgba(5,5,7,0.72) 100%)",
					}}
				/>
			</div>

			{/* Corner calibration ticks */}
			<div className="pointer-events-none absolute left-4 top-20 z-10 hidden h-4 w-4 border-l border-t border-white/25 sm:left-8 md:block lg:left-12" />
			<div className="pointer-events-none absolute right-4 top-20 z-10 hidden h-4 w-4 border-r border-t border-white/25 sm:right-8 md:block lg:right-12" />

			<div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col justify-between gap-8 px-4 pb-12 pt-32 sm:px-8 md:pb-16 lg:px-12">
				<div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
					<div className="max-w-2xl space-y-3">
						<p className="font-mono text-xs uppercase tracking-[0.2em] text-white/60">
							MIT Manipal // Est. 2010
						</p>
						<h1
							className={`${AntaFont.className} text-5xl uppercase tracking-tight text-white sm:text-7xl lg:text-8xl`}>
							RoboManipal
						</h1>
						<p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
							Engineering autonomous robots, custom actuators, and applied robotics research — built
							in-house by Manipal&apos;s student robotics team.
						</p>
					</div>

					<div className="flex flex-col items-start gap-5 md:items-end">
						<div className="flex flex-wrap items-center gap-3">
							<Link
								href="/competitions"
								className="inline-flex items-center gap-2 rounded-sm bg-white px-5 py-2.5 text-sm font-medium text-black transition-colors duration-150 hover:bg-primary hover:text-white">
								<span>Competitions &amp; KARMA</span>
								<ArrowUpRight className="h-4 w-4" />
							</Link>
							<Link
								href="/research"
								className="inline-flex items-center gap-1.5 rounded-sm border border-white/25 bg-black/45 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-sm transition-colors duration-150 hover:border-white hover:bg-white/10">
								<span>Research</span>
								<ArrowUpRight className="h-4 w-4" />
							</Link>
						</div>

						{activeVideoSrc ? (
							<div className="flex items-center gap-3 border-t border-white/15 pt-3">
								<span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
									{activeReelLabel}
								</span>
								<button
									type="button"
									onClick={togglePlayback}
									aria-label={isPaused ? "Play background video" : "Pause background video"}
									className="inline-flex items-center gap-1.5 rounded-sm border border-white/20 bg-black/50 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-white/80 backdrop-blur-sm transition-colors duration-150 hover:border-white/50 hover:text-white">
									{isPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
									<span>{isPaused ? "Play" : "Pause"}</span>
								</button>
							</div>
						) : !showVideoStage ? (
							<div className="flex items-center gap-3 border-t border-white/15 pt-3">
								<span className="font-mono text-[11px] uppercase tracking-wider text-white/60">
									{activeSlide.code} · {activeSlide.label}
								</span>
								<div className="flex items-center gap-1.5">
									{HERO_SLIDES.map((slide, idx) => (
										<button
											key={slide.id}
											type="button"
											onClick={(): void => setActiveIndex(idx)}
											aria-label={`Show ${slide.label}`}
											className={cn(
												"h-1.5 transition-all duration-200",
												idx === activeIndex
													? "w-6 bg-primary"
													: "w-2.5 bg-white/30 hover:bg-white/60"
											)}
										/>
									))}
								</div>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</section>
	);
}
