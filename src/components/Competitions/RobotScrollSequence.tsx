"use client";

import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface RobotScrollSequenceProps {
	frames?: string[];
	title?: string;
}

interface OrbitAngle {
	angleLabel: string;
	src: string;
	caption: string;
}

interface PinCoordinate {
	x: number;
	y: number;
}

interface HotspotItem {
	id: string;
	code: string;
	label: string;
	spec: string;
	detail: string;
	coordsByAngle: PinCoordinate[];
	orbitIndex: number;
	realPhotoSrc: string;
	realPhotoAlt: string;
}

const CAD_ORBIT_ANGLES: OrbitAngle[] = [
	{ angleLabel: "000° · TOP-LEFT", src: "/rcup1.png", caption: "Top-left CAD elevation — arm stow & deck layout" },
	{ angleLabel: "072° · SIDE-DECK", src: "/karma1.jpg", caption: "Lateral chassis & 3-slot payload bay geometry" },
	{ angleLabel: "144° · ISO-ARM", src: "/rcup2.png", caption: "Extended arm reach & vertical shoulder mount" },
	{ angleLabel: "216° · ISO-REAR", src: "/karma4.jpg", caption: "Rear actuator housing & dual-axis wrist linkage" },
	{ angleLabel: "288° · FRONT-ISO", src: "/rcup3.png", caption: "Front isometric perspective & gripper alignment" },
];

const HOTSPOTS: HotspotItem[] = [
	{
		id: "arm",
		code: "01",
		label: "6-DOF Manipulator Arm",
		spec: "Custom Links · Carbon + Aluminum",
		detail: "Articulated 6-degree-of-freedom arm engineered for tabletop pick-and-place and shelf manipulation.",
		coordsByAngle: [
			{ x: 48, y: 24 },
			{ x: 64, y: 24 },
			{ x: 56, y: 24 },
			{ x: 46, y: 22 },
			{ x: 52, y: 22 },
		],
		orbitIndex: 2,
		realPhotoSrc: "/karma2_edited.jpg",
		realPhotoAlt: "KARMA 6-DOF articulated arm assembly in workshop",
	},
	{
		id: "vision",
		code: "02",
		label: "ZED Vision & 3D Gripper",
		spec: "Stereo Depth · Parallel Jaw",
		detail: "Wrist-mounted stereo vision paired with a custom gear-driven parallel gripper for 6D pose estimation.",
		coordsByAngle: [
			{ x: 68, y: 39 },
			{ x: 86, y: 50 },
			{ x: 39, y: 13 },
			{ x: 57, y: 49 },
			{ x: 40, y: 14 },
		],
		orbitIndex: 4,
		realPhotoSrc: "/karma3.jpg",
		realPhotoAlt: "ZED stereo camera and custom 3D-printed parallel jaw gripper",
	},
	{
		id: "actuators",
		code: "03",
		label: "BLDC Joint Actuators",
		spec: "CAN Bus · Custom Gearboxes",
		detail: "High-torque brushless actuators with custom planetary reduction replacing open-loop steppers.",
		coordsByAngle: [
			{ x: 26, y: 43 },
			{ x: 53, y: 35 },
			{ x: 73, y: 47 },
			{ x: 34, y: 38 },
			{ x: 64, y: 44 },
		],
		orbitIndex: 3,
		realPhotoSrc: "/karma2_edited.jpg",
		realPhotoAlt: "Custom joint actuation and drivetrain assembly on KARMA",
	},
	{
		id: "base",
		code: "04",
		label: "Omnidirectional Chassis",
		spec: "4× Mecanum · Dead-Wheel Odom",
		detail: "Low-center-of-gravity aluminum deck with mecanum rollers, battery bays, and dead-wheel encoders.",
		coordsByAngle: [
			{ x: 45, y: 72 },
			{ x: 36, y: 75 },
			{ x: 38, y: 68 },
			{ x: 46, y: 73 },
			{ x: 45, y: 73 },
		],
		orbitIndex: 0,
		realPhotoSrc: "/karma2_edited.jpg",
		realPhotoAlt: "KARMA mecanum mobile base and lower electronics chassis",
	},
];

export default function RobotScrollSequence({
	frames = [],
	title = "KARMA — Interactive Platform Inspector",
}: RobotScrollSequenceProps): React.JSX.Element {
	const hasFrames = frames.length > 0;
	const containerRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const imagesRef = useRef<(HTMLImageElement | undefined)[]>([]);
	const [currentFrame, setCurrentFrame] = useState(0);
	const [loadedCount, setLoadedCount] = useState(0);

	const [orbitIndex, setOrbitIndex] = useState(2);
	const [activeHotspotId, setActiveHotspotId] = useState<string>("arm");
	const [viewMode, setViewMode] = useState<"cad" | "hardware">("cad");
	const dragStartX = useRef<number | null>(null);

	useEffect(() => {
		if (!hasFrames) return;
		let cancelled = false;
		const loadedImages: HTMLImageElement[] = [];
		let count = 0;

		frames.forEach((src, index) => {
			const img = new window.Image();
			img.src = src;
			img.onload = (): void => {
				if (cancelled) return;
				count += 1;
				setLoadedCount(count);
				if (index === 0 && canvasRef.current) {
					const ctx = canvasRef.current.getContext("2d");
					if (ctx) {
						canvasRef.current.width = img.naturalWidth || 1280;
						canvasRef.current.height = img.naturalHeight || 720;
						ctx.drawImage(img, 0, 0, canvasRef.current.width, canvasRef.current.height);
					}
				}
			};
			loadedImages[index] = img;
		});

		imagesRef.current = loadedImages;
		return (): void => {
			cancelled = true;
		};
	}, [frames, hasFrames]);

	useEffect(() => {
		if (!hasFrames) return;

		const handleScroll = (): void => {
			const el = containerRef.current;
			if (!el) return;
			const rect = el.getBoundingClientRect();
			const scrollableHeight = el.offsetHeight - window.innerHeight;
			if (scrollableHeight <= 0) return;

			const progress = Math.min(1, Math.max(0, -rect.top / scrollableHeight));
			const targetIndex = Math.min(frames.length - 1, Math.floor(progress * frames.length));
			setCurrentFrame(targetIndex);
		};

		window.addEventListener("scroll", handleScroll, { passive: true });
		handleScroll();
		return (): void => window.removeEventListener("scroll", handleScroll);
	}, [frames.length, hasFrames]);

	useEffect(() => {
		if (!hasFrames || !canvasRef.current) return;
		const img = imagesRef.current[currentFrame];
		if (!img?.complete || img.naturalWidth === 0) return;

		const canvas = canvasRef.current;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;

		const rafId = requestAnimationFrame(() => {
			if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
				canvas.width = img.naturalWidth;
				canvas.height = img.naturalHeight;
			}
			ctx.clearRect(0, 0, canvas.width, canvas.height);
			ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
		});

		return (): void => cancelAnimationFrame(rafId);
	}, [currentFrame, hasFrames]);

	const angleDeg = hasFrames ? Math.round((currentFrame / Math.max(1, frames.length - 1)) * 360) : 0;

	if (!hasFrames) {
		const activeHotspot = HOTSPOTS.find((h) => h.id === activeHotspotId) ?? HOTSPOTS[0];
		const activeOrbit = CAD_ORBIT_ANGLES[orbitIndex] ?? CAD_ORBIT_ANGLES[0];
		const displayedImage = viewMode === "hardware" ? activeHotspot.realPhotoSrc : activeOrbit.src;

		const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
			if (viewMode !== "cad") return;
			dragStartX.current = e.clientX;
		};

		const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
			if (dragStartX.current === null || viewMode !== "cad") return;
			const delta = e.clientX - dragStartX.current;
			if (Math.abs(delta) > 48) {
				dragStartX.current = e.clientX;
				setOrbitIndex((prev) =>
					delta > 0
						? (prev + 1) % CAD_ORBIT_ANGLES.length
						: (prev - 1 + CAD_ORBIT_ANGLES.length) % CAD_ORBIT_ANGLES.length
				);
			}
		};

		const handlePointerUp = (): void => {
			dragStartX.current = null;
		};

		return (
			<section id="karma-inspector" className="scroll-mt-24 space-y-8 border-b border-white/10 pb-16">
				<div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
					<div className="space-y-1.5">
						<p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
							Interactive Platform Study
						</p>
						<h3 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{title}</h3>
					</div>

					<div className="flex items-center gap-4 border-b border-white/10">
						<button
							type="button"
							onClick={(): void => setViewMode("cad")}
							className={cn(
								"relative pb-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
								viewMode === "cad" ? "text-white" : "text-muted-foreground hover:text-foreground"
							)}>
							CAD Orbit ({CAD_ORBIT_ANGLES.length} Angles)
							{viewMode === "cad" && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />}
						</button>
						<button
							type="button"
							onClick={(): void => setViewMode("hardware")}
							className={cn(
								"relative pb-2 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
								viewMode === "hardware" ? "text-white" : "text-muted-foreground hover:text-foreground"
							)}>
							Hardware Build
							{viewMode === "hardware" && (
								<span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />
							)}
						</button>
					</div>
				</div>

				<div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
					<div className="flex flex-col gap-3 lg:col-span-7">
						<div
							onPointerDown={handlePointerDown}
							onPointerMove={handlePointerMove}
							onPointerUp={handlePointerUp}
							onPointerLeave={handlePointerUp}
							className={cn(
								"relative h-80 select-none overflow-hidden rounded-sm border border-white/15 bg-[#050507] sm:h-[430px]",
								viewMode === "cad" ? "cursor-grab active:cursor-grabbing" : ""
							)}>
							<Image
								src={displayedImage}
								alt={
									viewMode === "cad"
										? `KARMA CAD view ${activeOrbit.angleLabel}`
										: activeHotspot.realPhotoAlt
								}
								fill
								sizes="(max-width: 1024px) 100vw, 60vw"
								className={cn(
									"pointer-events-none object-contain p-3 transition-opacity duration-200",
									viewMode === "cad" && "brightness-95 contrast-125 hue-rotate-180 invert"
								)}
							/>

							{viewMode === "cad" &&
								HOTSPOTS.map((spot) => {
									const isActive = spot.id === activeHotspot.id;
									const pos = spot.coordsByAngle[orbitIndex] ?? spot.coordsByAngle[0];
									return (
										<button
											key={spot.id}
											type="button"
											onClick={(e): void => {
												e.stopPropagation();
												setActiveHotspotId(spot.id);
												setOrbitIndex(spot.orbitIndex);
											}}
											aria-label={`Inspect ${spot.label}`}
											style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
											className={cn(
												"absolute z-10 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border font-mono text-[10px] font-semibold transition-all duration-200",
												isActive
													? "scale-110 border-white bg-primary text-white shadow-md"
													: "border-white/40 bg-black/85 text-white hover:scale-105 hover:bg-primary"
											)}>
											{spot.code}
										</button>
									);
								})}

							<div className="pointer-events-none absolute left-3 top-3 border border-white/15 bg-black/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white">
								{viewMode === "cad"
									? `${activeOrbit.angleLabel} · DRAG TO ROTATE`
									: `BENCH // ${activeHotspot.label}`}
							</div>
						</div>

						{viewMode === "cad" && (
							<div className="flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-[#0b0b0e] px-4 py-2.5">
								<span className="font-mono text-[11px] text-muted-foreground">
									{activeOrbit.caption}
								</span>
								<div className="flex items-center gap-1.5">
									{CAD_ORBIT_ANGLES.map((angle, idx) => (
										<button
											key={angle.angleLabel}
											type="button"
											onClick={(): void => setOrbitIndex(idx)}
											aria-label={`Rotate to ${angle.angleLabel}`}
											className={cn(
												"px-2 py-1 font-mono text-[11px] transition-colors",
												idx === orbitIndex
													? "bg-primary text-white"
													: "bg-white/5 text-muted-foreground hover:text-white"
											)}>
											{idx * 72}°
										</button>
									))}
								</div>
							</div>
						)}
					</div>

					<div className="flex flex-col justify-between border border-white/10 bg-[#0b0b0e] p-5 sm:p-6 lg:col-span-5">
						<div className="divide-y divide-white/10">
							{HOTSPOTS.map((spot) => {
								const isSelected = spot.id === activeHotspot.id;
								return (
									<button
										key={spot.id}
										type="button"
										onClick={(): void => {
											setActiveHotspotId(spot.id);
											if (viewMode === "cad") {
												setOrbitIndex(spot.orbitIndex);
											}
										}}
										className={cn(
											"w-full border-l-2 py-3.5 pl-3.5 pr-2 text-left transition-colors",
											isSelected
												? "border-l-primary bg-white/[0.03]"
												: "border-l-transparent hover:bg-white/[0.015]"
										)}>
										<div className="flex items-baseline justify-between gap-2">
											<span className="font-mono text-[11px] uppercase tracking-wider text-primary">
												{spot.code} // {spot.spec}
											</span>
										</div>
										<p className="mt-1 text-base font-semibold text-foreground">{spot.label}</p>
										{isSelected && (
											<p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
												{spot.detail}
											</p>
										)}
									</button>
								);
							})}
						</div>

						<div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] text-muted-foreground">
							<span>FULL 360° VIDEO SCRUBBER READY</span>
							<button
								type="button"
								onClick={(): void => setViewMode((prev) => (prev === "cad" ? "hardware" : "cad"))}
								className="uppercase tracking-wider text-primary hover:underline">
								{viewMode === "cad" ? "View Real Photo →" : "Back to CAD →"}
							</button>
						</div>
					</div>
				</div>
			</section>
		);
	}

	return (
		<div id="karma-inspector" ref={containerRef} className="relative h-[220vh] w-full scroll-mt-24">
			<div className="sticky top-20 flex h-[78vh] w-full flex-col justify-between overflow-hidden rounded-sm border border-white/10 bg-[#050507] p-4 sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<div>
						<p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">Scroll To Rotate</p>
						<h3 className="text-lg font-semibold text-foreground sm:text-2xl">{title}</h3>
					</div>
					<div className="flex items-center gap-3 font-mono text-xs tabular-nums text-muted-foreground">
						<span>{angleDeg}°</span>
						<span>
							{currentFrame + 1}/{frames.length}
						</span>
						{loadedCount < frames.length && <span>{Math.round((loadedCount / frames.length) * 100)}%</span>}
					</div>
				</div>

				<div className="relative my-3 flex flex-1 items-center justify-center overflow-hidden">
					<canvas ref={canvasRef} className="max-h-full max-w-full object-contain" />
				</div>

				<div className="h-[2px] w-full overflow-hidden bg-white/10">
					<div
						className="h-full bg-primary transition-[width] duration-75"
						style={{ width: `${((currentFrame + 1) / frames.length) * 100}%` }}
					/>
				</div>
			</div>
		</div>
	);
}
