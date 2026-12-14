import Image from "next/image";
import React from "react";

const FEATURES = [
	{
		title: "Custom 6-DOF Arm",
		desc: "Precision manipulation engineered in-house using accessible, serviceable materials.",
	},
	{
		title: "Autonomous Navigation",
		desc: "Dead-wheel odometry and dynamic path planning in industrial arena layouts.",
	},
	{
		title: "Real-Time Vision",
		desc: "Object detection, pose estimation, and pick-and-place verification.",
	},
	{
		title: "BLDC Actuation",
		desc: "In-house actuator design, custom gearboxes, and power-stage electronics.",
	},
];

export default function KARMAShowcase(): React.JSX.Element {
	return (
		<section className="space-y-8 border-b border-white/10 pb-14">
			<div className="space-y-2">
				<h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">Our Robot: KARMA</h2>
				<p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
					Developed entirely in-house by Team RoboManipal, KARMA pairs a custom 6-DOF robotic arm on an
					autonomous mobile base with integrated perception, motion planning, and custom motor drivers.
				</p>
			</div>

			<div className="grid gap-10 lg:grid-cols-12 lg:items-center">
				<div className="relative h-72 overflow-hidden rounded-sm border border-white/10 bg-[#050507] sm:h-80 lg:col-span-6">
					<Image
						src="/karma3.jpg"
						alt="KARMA vision sensor and custom gripper"
						fill
						className="object-cover"
						sizes="(max-width: 1024px) 100vw, 50vw"
					/>
				</div>

				<dl className="divide-y divide-white/10 border-y border-white/10 lg:col-span-6">
					{FEATURES.map((feature, idx) => (
						<div key={feature.title} className="grid gap-2 py-4 sm:grid-cols-12 sm:items-baseline">
							<dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground sm:col-span-5">
								0{idx + 1} · {feature.title}
							</dt>
							<dd className="text-sm leading-relaxed text-foreground/85 sm:col-span-7">{feature.desc}</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}
