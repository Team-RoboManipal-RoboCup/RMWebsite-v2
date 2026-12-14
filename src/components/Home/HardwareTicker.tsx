import React from "react";

const TICKER_ITEMS = [
	"KARMA · 6-DOF MOBILE MANIPULATOR",
	"RMMD V2 · CUSTOM MOTOR DRIVER",
	"SWERVE DRIVE · OMNIDIRECTIONAL",
	"ROBOCUP@WORK",
	"ABU ROBOCON",
	"BLDC ACTUATORS + GEARBOXES",
	"ANGULATOR · WIRELESS IMU",
	"TECHNOXIAN WORLD CUP",
	"FARMBOT · FIELD AUTONOMY",
	"MIT MANIPAL · SINCE 2010",
];

export default function HardwareTicker(): React.JSX.Element {
	const repeated = [...TICKER_ITEMS, ...TICKER_ITEMS];

	return (
		<div
			aria-hidden="true"
			className="group relative w-full overflow-hidden border-y border-white/10 bg-[#09090c] py-3.5">
			<div className="animate-marquee flex w-max items-center gap-8 group-hover:[animation-play-state:paused]">
				{repeated.map((label, idx) => (
					<div key={idx} className="flex items-center gap-8 whitespace-nowrap">
						<span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/65">{label}</span>
						<span className="h-1 w-1 bg-primary" />
					</div>
				))}
			</div>
		</div>
	);
}
