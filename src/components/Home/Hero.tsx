"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";

import { AntaFont } from "@/lib/font";
import { cn } from "@/lib/utils";

interface HeroProps {
	videoSrc?: string;
	posterSrc?: string;
	reelLabel?: string;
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

export default function Hero({
	videoSrc,
	posterSrc,
	reelLabel = "KARMA V2 // 6-DOF REEL",
}: HeroProps): React.JSX.Element {
	const [activeIndex, setActiveIndex] = useState(0);
	const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(null);
	const [videoReady, setVideoReady] = useState(false);
	const [isPaused, setIsPaused] = useState(false);
	const videoRef = useRef<HTMLVideoElement | null>(null);

	const activeVideoSrc = videoSrc;
	const activePosterSrc = posterSrc;
	const activeReelLabel = reelLabel;
	const showVideoStage = Boolean(activeVideoSrc ?? activePosterSrc);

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
			{/* Background media slot: renders static edge-cached video/poster immediately when supplied */}
			<div className="absolute inset-0 z-0">
				{showVideoStage ? (
					<div className="relative h-full w-full overflow-hidden">
						{activePosterSrc && (
							<Image
								src={activePosterSrc}
								alt="KARMA V2 6-DOF autonomous mobile manipulator in studio"
								fill
								priority
								sizes="100vw"
								className="object-cover object-center brightness-[0.88] contrast-[1.04]"
							/>
						)}
						{activeVideoSrc && (
							<video
								ref={videoRef}
								className={cn(
									"relative h-full w-full object-cover object-center brightness-[0.90] contrast-[1.06] saturate-[0.98] transition-opacity duration-700 ease-out",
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

				{/* Masked atmospheric depth-blur behind lower-third & left copy zone — keeps robot focal area crisp */}
				<div
					className="pointer-events-none absolute inset-0 backdrop-blur-[7px]"
					style={{
						WebkitMaskImage:
							"linear-gradient(to top, black 0%, rgba(0,0,0,0.82) 20%, rgba(0,0,0,0.25) 42%, transparent 64%)",
						maskImage:
							"linear-gradient(to top, black 0%, rgba(0,0,0,0.82) 20%, rgba(0,0,0,0.25) 42%, transparent 64%)",
					}}
				/>
				<div
					className="pointer-events-none absolute inset-0 hidden backdrop-blur-[6px] md:block"
					style={{
						WebkitMaskImage:
							"linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.42) 28%, transparent 52%)",
						maskImage:
							"linear-gradient(to right, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.42) 28%, transparent 52%)",
					}}
				/>

				{/* Directional obsidian scrims & subtle optical vignette */}
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-background" />
				<div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-background/85 via-background/25 to-transparent" />
				<div
					className="pointer-events-none absolute inset-0"
					style={{
						background:
							"radial-gradient(ellipse 88% 78% at 54% 46%, transparent 48%, rgba(5,5,7,0.68) 100%)",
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
