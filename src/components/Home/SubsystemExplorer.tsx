"use client";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";

import { subsystemText } from "@/lib/constants";
import { cn } from "@/lib/utils";

import SectionWrapper from "../wrappers/SectionWrapper";

interface SubsystemSpec {
	key: string;
	code: string;
	name: string;
	focus: string;
	stack: string[];
	image: string;
	imageAlt: string;
	isDarkCad?: boolean;
	contain?: boolean;
}

const SUBSYSTEMS: SubsystemSpec[] = [
	{
		key: "mechanical",
		code: "01",
		name: "Mechanical",
		focus: "CAD · BLDC Actuators · Structural Fabrication",
		stack: [
			"6-DOF Arm Kinematics",
			"Custom Planetary Gearboxes",
			"Swerve & Mecanum Drivetrains",
			"CNC & 3D Prototyping",
		],
		image: "/karma4.jpg",
		imageAlt: "KARMA mechanical CAD assembly",
		isDarkCad: true,
		contain: true,
	},
	{
		key: "electronics",
		code: "02",
		name: "Electronics",
		focus: "Custom PCBs · Power Stages · DAQ",
		stack: [
			"RMMD V2 Motor Drivers",
			"CAN-FD & Embedded Control",
			"BLDC Power Distribution",
			"Sensor & IMU Interfacing",
		],
		image: "/karma3.jpg",
		imageAlt: "Custom electronics and ZED vision module on test bench",
	},
	{
		key: "coding",
		code: "03",
		name: "Coding",
		focus: "ROS 2 · SLAM · Computer Vision",
		stack: ["Autonomous Navigation", "Dead-Wheel Odometry", "6D Object Detection", "Closed-Loop Control Firmware"],
		image: "/karma2_edited.jpg",
		imageAlt: "Autonomous KARMA platform running onboard software stack",
		contain: true,
	},
	{
		key: "research",
		code: "04",
		name: "Research",
		focus: "ARR · Applied Robotics · Publications",
		stack: [
			"Mobile Manipulation",
			"Agricultural Robotics (FarmBot)",
			"Wireless IMU Tracking",
			"Next-Gen Prototypes",
		],
		image: "/rcup2.png",
		imageAlt: "Advanced robotics research manipulator prototype",
		isDarkCad: true,
		contain: true,
	},
	{
		key: "simulation",
		code: "05",
		name: "Simulation",
		focus: "Digital Twins · Gazebo · Path Verification",
		stack: ["Physics Validation", "URDF & Kinematics Testing", "Synthetic Sensor Feeds", "Pre-Hardware Autonomy"],
		image: "/karma1.jpg",
		imageAlt: "Digital twin mechanical model for simulation",
		isDarkCad: true,
		contain: true,
	},
	{
		key: "management",
		code: "06",
		name: "Management",
		focus: "Operations · Sponsorships · Outreach",
		stack: ["Industry Partnerships", "Finance & Logistics", "Technical Media & Design", "Web Engineering"],
		image: "/about_2.jpg",
		imageAlt: "RoboManipal team with competition robots",
	},
];

export function SubsystemExplorer(): React.JSX.Element {
	const [activeKey, setActiveKey] = useState<string>("mechanical");
	const active = SUBSYSTEMS.find((s) => s.key === activeKey) ?? SUBSYSTEMS[0];
	const rawCopy = subsystemText[active.key] || "";
	const [tagline, description] = rawCopy
		.split("\n")
		.map((s) => s.trim())
		.filter(Boolean);

	return (
		<div className="space-y-8 border-t border-white/10 pt-10">
			<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
				<div className="space-y-1.5">
					<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
						Inside the Stack
					</h2>
					<p className="max-w-xl text-sm text-muted-foreground">
						Six engineering and operational verticals working in lockstep from CAD to competition floor.
					</p>
				</div>
				<Link
					href="/team"
					className="font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-white">
					Full Roster →
				</Link>
			</div>

			<div className="grid gap-8 lg:grid-cols-12">
				<div className="divide-y divide-white/10 border-y border-white/10 lg:col-span-5">
					{SUBSYSTEMS.map((sub) => {
						const isSelected = sub.key === active.key;
						return (
							<button
								key={sub.key}
								type="button"
								onClick={(): void => setActiveKey(sub.key)}
								onMouseEnter={(): void => setActiveKey(sub.key)}
								className={cn(
									"flex w-full items-baseline justify-between gap-4 border-l-2 py-4 pl-4 pr-2 text-left transition-colors",
									isSelected
										? "border-l-primary bg-white/[0.03] text-white"
										: "border-l-transparent text-muted-foreground hover:bg-white/[0.015] hover:text-foreground"
								)}>
								<div className="flex items-baseline gap-4">
									<span
										className={cn(
											"font-mono text-xs",
											isSelected ? "text-primary" : "text-muted-foreground"
										)}>
										{sub.code}
									</span>
									<span className="text-base font-semibold tracking-tight sm:text-lg">
										{sub.name}
									</span>
								</div>
								<span className="hidden font-mono text-[11px] uppercase tracking-wider text-muted-foreground sm:inline">
									{sub.focus.split("·")[0]?.trim()}
								</span>
							</button>
						);
					})}
				</div>

				<div className="flex flex-col justify-between gap-6 border border-white/10 bg-[#0b0b0e] p-5 sm:p-7 lg:col-span-7">
					<div className="grid gap-6 sm:grid-cols-12 sm:items-start">
						<div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-[#050507] sm:col-span-6">
							<Image
								src={active.image}
								alt={active.imageAlt}
								fill
								sizes="(max-width: 1024px) 100vw, 400px"
								className={cn(
									active.contain ? "object-contain p-2" : "object-cover object-top",
									active.isDarkCad && "brightness-95 contrast-125 hue-rotate-180 invert"
								)}
							/>
						</div>

						<div className="space-y-4 sm:col-span-6">
							<div>
								<p className="font-mono text-[11px] uppercase tracking-[0.16em] text-primary">
									{active.code} // {active.focus}
								</p>
								<h3 className="mt-1 text-2xl font-semibold text-foreground">{active.name}</h3>
							</div>

							{tagline && <p className="text-sm font-medium text-foreground/90">{tagline}</p>}

							<ul className="space-y-2 border-t border-white/10 pt-3 font-mono text-xs text-muted-foreground">
								{active.stack.map((item) => (
									<li key={item} className="flex items-center gap-2">
										<span className="h-1 w-1 bg-primary" />
										<span>{item}</span>
									</li>
								))}
							</ul>
						</div>
					</div>

					{description && (
						<p className="border-t border-white/10 pt-4 text-sm leading-relaxed text-muted-foreground">
							{description}
						</p>
					)}

					<div className="flex items-center justify-between border-t border-white/10 pt-4">
						<Link
							href={
								active.key === "simulation"
									? "/team?mode=alumni&year=2023&subsystem=simulation"
									: `/team?subsystem=${active.key}`
							}
							className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-white transition-colors hover:text-primary">
							<span>Meet the {active.name} Team</span>
							<ArrowUpRight className="h-3.5 w-3.5" />
						</Link>
						<span className="font-mono text-[11px] text-muted-foreground">SUBSYSTEM {active.code}/06</span>
					</div>
				</div>
			</div>
		</div>
	);
}

export default SectionWrapper(SubsystemExplorer, "Subsystems");
