"use client";

import React from "react";

import Experience from "@/components/Competitions/Experience";
import RobotScrollSequence from "@/components/Competitions/RobotScrollSequence";
import GallerySection from "@/components/Robocup/sections/GallerySection";
import HeroSection from "@/components/Robocup/sections/HeroSection";
import KARMAShowcase from "@/components/Robocup/sections/KARMAShowcase";
import ProgressSection from "@/components/Robocup/sections/ProgressSection";

export default function CompetitionsHub(): React.JSX.Element {
	return (
		<div className="mx-auto min-h-screen w-full max-w-7xl space-y-20 px-4 pb-24 pt-28 sm:px-8 lg:px-12">
			<div className="space-y-2 border-b border-white/10 pb-8">
				<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Competitions</h1>
				<p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
					International and national robotics campaigns — RoboCup@Work, our KARMA platform, ABU ROBOCON, and
					Technoxian.
				</p>
			</div>

			<HeroSection />
			<RobotScrollSequence />
			<KARMAShowcase />
			<ProgressSection />
			<GallerySection />
			<Experience />
		</div>
	);
}
