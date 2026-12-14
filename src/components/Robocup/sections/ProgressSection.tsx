import React from "react";

const MILESTONES = [
	{
		phase: "01 · Foundation",
		status: "Achieved",
		items: [
			"Developed IMU + encoder data acquisition for the mobile base and closed-loop stepper controllers for the arm.",
			"Validated 2D SLAM mapping, autonomous navigation, and initial manipulation tests.",
			"Built the first in-house 6-DOF robotic arm prototype with functional links and joints.",
		],
	},
	{
		phase: "02 · Hardware Upgrade",
		status: "Current Focus",
		items: [
			"Upgraded three primary arm joints to custom-built BLDC actuators alongside upgraded safety systems.",
			"Implemented dead-wheel odometry for tighter mapping and localization accuracy.",
			"Redesigned the base structure and major degrees of freedom with optimized BLDC gearboxes.",
		],
	},
	{
		phase: "03 · Next Milestone",
		status: "Roadmap",
		items: [
			"Real-time multi-object handling with full-arm custom BLDC actuators over a unified CAN bus.",
			"3D mapping via RTAB-Map paired with obstacle-aware navigation.",
			"Further weight reduction, structural modularity, and cross-subsystem serviceability.",
		],
	},
];

export default function ProgressSection(): React.JSX.Element {
	return (
		<section className="space-y-8 border-b border-white/10 pb-14">
			<h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">Progress Journey</h2>

			<div className="grid gap-8 md:grid-cols-3">
				{MILESTONES.map((item) => (
					<div key={item.phase} className="space-y-4 border-t border-white/15 pt-5">
						<div className="flex items-baseline justify-between gap-2">
							<h3 className="text-base font-semibold text-foreground">{item.phase}</h3>
							<span className="font-mono text-[11px] uppercase tracking-wider text-primary">
								{item.status}
							</span>
						</div>
						<ul className="space-y-3 text-sm leading-relaxed text-muted-foreground">
							{item.items.map((point, idx) => (
								<li key={idx} className="flex items-start gap-2.5">
									<span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-white/45" />
									<span>{point}</span>
								</li>
							))}
						</ul>
					</div>
				))}
			</div>
		</section>
	);
}
