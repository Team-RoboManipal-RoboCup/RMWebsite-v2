import Image from "next/image";
import React from "react";

import SectionWrapper from "../wrappers/SectionWrapper";

const TEAM_SPECS = [
	{ label: "Founded", value: "2010 · MIT Manipal" },
	{ label: "Active Roster", value: "40+ Engineers" },
	{ label: "Subsystems", value: "6 Technical Verticals" },
	{ label: "Primary Arenas", value: "RoboCup@Work · ROBOCON · Technoxian" },
];

const PRINCIPLES = [
	{
		index: "01",
		title: "First-Principles Hardware",
		detail: "Custom PCBs, actuators, gearboxes, and structural chassis fabricated and tested in-house.",
	},
	{
		index: "02",
		title: "Unified Autonomy Stack",
		detail: "Mechanical, electronics, simulation, and software engineered to operate as one system.",
	},
	{
		index: "03",
		title: "Competition Validation",
		detail: "Every subsystem is built to survive real arena loads, tight cycle times, and field debugging.",
	},
];

export function About(): React.JSX.Element {
	return (
		<div className="space-y-14">
			<div className="grid gap-12 border-t border-white/10 pt-10 lg:grid-cols-12 lg:items-start">
				<div className="space-y-5 lg:col-span-7">
					<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
						Multidisciplinary robotics, built from scratch.
					</h2>
					<p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
						Team RoboManipal is the official student robotics team of MAHE, Manipal, established in 2010.
						Over 40 undergraduate engineers work across mechanical design, embedded electronics, autonomy
						software, and robotics research to take robots from initial CAD to international competition
						arenas.
					</p>
					<p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
						Across more than 16 years of competition, our teams have engineered custom mobile manipulators
						and competition platforms for RoboCup@Work, ABU ROBOCON, and Technoxian while developing custom
						BLDC actuators, motor drivers, and perception pipelines.
					</p>
				</div>

				<div className="space-y-6 lg:col-span-5">
					<dl className="divide-y divide-white/10 border-y border-white/10">
						{TEAM_SPECS.map((item) => (
							<div key={item.label} className="flex items-baseline justify-between gap-4 py-3 text-sm">
								<dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
									{item.label}
								</dt>
								<dd className="text-right font-medium text-foreground">{item.value}</dd>
							</div>
						))}
					</dl>
					<p className="text-sm leading-relaxed text-muted-foreground">
						<span className="font-medium text-foreground">Mission — </span>
						Formulate practical engineering solutions to complex robotics problems and validate them in the
						toughest competitions worldwide.
					</p>
				</div>
			</div>

			<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
				<figure className="space-y-2">
					<div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-[#050507]">
						<Image
							alt="Team RoboManipal at Technoxian World Cup podium"
							className="h-full w-full object-cover object-top"
							height={450}
							src="/about_1.jpg"
							width={600}
						/>
					</div>
					<figcaption className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
						Fig 01 — Technoxian World Cup podium squad
					</figcaption>
				</figure>
				<figure className="space-y-2">
					<div className="relative aspect-[4/3] overflow-hidden rounded-sm border border-white/10 bg-[#050507]">
						<Image
							alt="KARMA 6-DOF mobile manipulator prototype in workshop"
							className="h-full w-full object-contain p-2"
							height={450}
							src="/karma2_edited.jpg"
							width={600}
						/>
					</div>
					<figcaption className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
						Fig 02 — KARMA 6-DOF workshop prototype
					</figcaption>
				</figure>
			</div>

			<div className="grid gap-8 md:grid-cols-3">
				{PRINCIPLES.map((item) => (
					<div key={item.index} className="space-y-2 border-t border-white/10 pt-5">
						<span className="font-mono text-xs text-primary">{item.index}</span>
						<h3 className="text-base font-semibold text-foreground">{item.title}</h3>
						<p className="text-sm leading-relaxed text-muted-foreground">{item.detail}</p>
					</div>
				))}
			</div>
		</div>
	);
}

export default SectionWrapper(About, "About");
