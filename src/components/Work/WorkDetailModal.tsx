"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import moment from "moment";
import Image from "next/image";
import Link from "next/link";
import React, { useEffect } from "react";
import { GoVerified } from "react-icons/go";
import { LuCalendarClock, LuClock } from "react-icons/lu";
import { RiExternalLinkLine } from "react-icons/ri";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Work } from "@/lib/models";
import { getSafeHttpUrl } from "@/lib/security";
import { cn } from "@/lib/utils";

interface ProjectTechSpecs {
	domain: string;
	architecture: string;
	stack: string;
}

const PROJECT_TECH_SPECS: Record<string, ProjectTechSpecs | undefined> = {
	karma: {
		domain: "Mobile Manipulation · RoboCup@Work",
		architecture: "6-DOF articulated arm on omnidirectional mecanum base",
		stack: "BLDC Actuators · Dead-Wheel Odometry · Stereo Vision · ROS",
	},
	"rmmd v2": {
		domain: "Power Electronics · Motor Control",
		architecture: "Standalone ROS-integrated motor driver with reverse-current protection",
		stack: "Custom Power-Stage PCB · ROS Node Interface · Closed-Loop Drive",
	},
	"rmmd v1": {
		domain: "Power Electronics · Motor Control",
		architecture: "First-generation validated in-house motor driver",
		stack: "Custom PCB · Reverse-Current Protection",
	},
	angulator: {
		domain: "Wireless Telemetry · Embedded Sensing",
		architecture: "Compact 3-axis yaw, pitch & roll orientation tracker",
		stack: "nRF Module · ESB Low-Latency Wireless · Multi-Robot Motion Analysis",
	},
	farmbot: {
		domain: "Agricultural Field Robotics · Computer Vision",
		architecture: "Autonomous field platform with real-time soil & crop analytics",
		stack: "Computer Vision · Soil Sensors · AI Crop Disease Detection",
	},
	tachometer: {
		domain: "Instrumentation · Embedded Systems",
		architecture: "Standalone in-house RPM measurement & monitoring unit",
		stack: "Microcontroller Unit · Custom PCB · LED Readout",
	},
	"a.r.n.a.v": {
		domain: "Autonomous Robotics · Mechanical & Navigation",
		architecture: "In-house autonomous navigation & mechanical platform",
		stack: "CAD Chassis · Onboard Sensing · Navigation Stack",
	},
};

function lookupSpecs(title: string): ProjectTechSpecs | undefined {
	const key = title.trim().toLowerCase();
	if (PROJECT_TECH_SPECS[key]) return PROJECT_TECH_SPECS[key];
	const match = Object.keys(PROJECT_TECH_SPECS).find((k) => key.includes(k));
	return match ? PROJECT_TECH_SPECS[match] : undefined;
}

interface WorkDetailModalProps {
	work: Work;
	isOpen: boolean;
	onClose: () => void;
	onNext?: () => void;
	onPrev?: () => void;
	currentIndex?: number;
	totalCount?: number;
}

export function WorkDetailModal({
	work,
	isOpen,
	onClose,
	onNext,
	onPrev,
	currentIndex,
	totalCount,
}: WorkDetailModalProps): React.ReactElement | null {
	useEffect(() => {
		if (!isOpen) return;
		const handleKeyDown = (e: KeyboardEvent): void => {
			if (e.key === "Escape") onClose();
			if (e.key === "ArrowRight" && onNext) onNext();
			if (e.key === "ArrowLeft" && onPrev) onPrev();
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", handleKeyDown);
		return (): void => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [isOpen, onClose, onNext, onPrev]);

	if (!isOpen) return null;

	const safeWorkLink = getSafeHttpUrl(work.link);
	const rawStatus = work.status as string | undefined;
	const status = rawStatus && rawStatus.length > 0 ? rawStatus : "In Progress";
	const hasDate = Boolean(work.date as Date | undefined);
	const statusVariant = status.replace(/\s+/g, "").toLowerCase() as "completed" | "upcoming" | "inprogress";
	const techSpecs = lookupSpecs(work.title);
	const isCadDiagram = work.title.trim().toLowerCase().includes("a.r.n.a.v");

	return (
		<div
			className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
			onClick={onClose}
			role="dialog"
			aria-modal="true"
			aria-label={work.title}>
			<div
				className="relative flex max-h-[88vh] w-full max-w-2xl flex-col gap-5 overflow-y-auto rounded-sm border border-white/15 bg-card p-6 shadow-2xl scrollbar-hide"
				onClick={(e): void => e.stopPropagation()}>
				<div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
					<div className="space-y-2">
						<h2 className="text-2xl font-bold text-foreground">{work.title}</h2>
						<div className="flex flex-wrap items-center gap-3">
							{hasDate && (
								<span className="font-mono text-xs text-muted-foreground">
									{moment(work.date).format("MMM YYYY")}
								</span>
							)}
							<Badge
								className="flex w-fit items-center gap-1.5 rounded-sm"
								variant={
									statusVariant === "completed" || statusVariant === "upcoming"
										? statusVariant
										: "inprogress"
								}>
								{status === "Completed" ? (
									<GoVerified />
								) : status === "Upcoming" ? (
									<LuCalendarClock />
								) : (
									<LuClock />
								)}
								<span>{status}</span>
							</Badge>
						</div>
					</div>
					<Button
						onClick={onClose}
						variant="ghost"
						size="icon"
						className="shrink-0 text-muted-foreground hover:bg-white/10 hover:text-foreground"
						aria-label="Close modal">
						<X className="h-5 w-5" />
					</Button>
				</div>

				<div className="relative h-64 w-full overflow-hidden rounded-sm border border-white/10 bg-[#050507]">
					<Image
						src={work.image as string}
						alt={work.title}
						fill
						className={cn(
							"object-contain p-2",
							isCadDiagram && "brightness-95 contrast-125 hue-rotate-180 invert"
						)}
						sizes="(max-width: 768px) 90vw, 600px"
						priority
					/>
				</div>

				<dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
					<div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:items-baseline">
						<dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:col-span-4">
							Domain
						</dt>
						<dd className="text-foreground sm:col-span-8">
							{techSpecs?.domain ?? "In-House Robotics Engineering"}
						</dd>
					</div>
					{techSpecs && (
						<>
							<div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:items-baseline">
								<dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:col-span-4">
									Architecture
								</dt>
								<dd className="text-foreground sm:col-span-8">{techSpecs.architecture}</dd>
							</div>
							<div className="grid gap-1 py-2.5 sm:grid-cols-12 sm:items-baseline">
								<dt className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:col-span-4">
									Hardware &amp; Stack
								</dt>
								<dd className="font-mono text-xs text-primary sm:col-span-8">{techSpecs.stack}</dd>
							</div>
						</>
					)}
				</dl>

				<div className="space-y-2">
					<h3 className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">Overview</h3>
					<p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
						{work.description}
					</p>
				</div>

				{safeWorkLink && (
					<Link href={safeWorkLink} target="_blank" rel="noopener noreferrer" className="pt-1">
						<Button className="w-full gap-2 rounded-sm">
							<RiExternalLinkLine className="h-4 w-4" />
							View Project
						</Button>
					</Link>
				)}

				{onNext && onPrev && currentIndex !== undefined && totalCount !== undefined && totalCount > 1 && (
					<div className="flex items-center justify-between border-t border-white/10 pt-4">
						<button
							type="button"
							onClick={onPrev}
							className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-white">
							<ChevronLeft className="h-4 w-4" />
							Prev Project
						</button>
						<span className="font-mono text-xs tabular-nums text-muted-foreground">
							{currentIndex + 1} / {totalCount}
						</span>
						<button
							type="button"
							onClick={onNext}
							className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-white">
							Next Project
							<ChevronRight className="h-4 w-4" />
						</button>
					</div>
				)}
			</div>
		</div>
	);
}
