"use client";

import Link from "next/link";
import React from "react";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import SectionWrapper from "../wrappers/SectionWrapper";

export function FAQ(): React.JSX.Element {
	return (
		<div className="grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-12">
			<div className="space-y-2 lg:col-span-4">
				<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Questions</h2>
				<p className="text-sm leading-relaxed text-muted-foreground">
					Recruitment, prerequisites, and active engineering initiatives at RoboManipal.
				</p>
			</div>

			<div className="lg:col-span-8">
				<Accordion type="single" collapsible className="w-full">
					<AccordionItem value="1">
						<AccordionTrigger>Which branch students can apply?</AccordionTrigger>
						<AccordionContent>
							MIT students from any engineering discipline are encouraged to apply for the subsystem of
							their choice. Genuine curiosity and willingness to commit time to hands-on engineering
							matter far more than your academic branch.
						</AccordionContent>
					</AccordionItem>

					<AccordionItem value="2">
						<AccordionTrigger>
							Do I need prior experience in coding or electronics to join the team?
						</AccordionTrigger>
						<AccordionContent>
							Prior experience in coding or electronics is not required. We look for strong fundamentals,
							logical problem-solving, and eagerness to learn through building.
						</AccordionContent>
					</AccordionItem>

					<AccordionItem value="3">
						<AccordionTrigger>What are the networking opportunities available?</AccordionTrigger>
						<AccordionContent>
							You will connect directly with our alumni across robotics startups and research
							labs—including ventures founded by RoboManipal alumni such as Fracktal Works—offering
							mentorship, industry exposure, and internship opportunities alongside fellow robotics
							builders.
						</AccordionContent>
					</AccordionItem>

					<AccordionItem value="4">
						<AccordionTrigger>What are the team&apos;s recent achievements?</AccordionTrigger>
						<AccordionContent className="space-y-3">
							<p>
								Recent milestones include AIR 1 at Ather Byte Battles 2.0 (2025), 1st Place at Tech-TED
								Project Presentation (2025), Runners-Up at Tech Solstice (2025), Second Runners-Up at
								Robonautica IISc Rhapsody 3.0 (2025), and Second Runners-Up at Technoxian World Cup
								(2024).
							</p>
							<Link
								href="/achievements"
								className="inline-block font-mono text-xs uppercase tracking-wider text-primary hover:underline">
								View full achievements →
							</Link>
						</AccordionContent>
					</AccordionItem>

					<AccordionItem value="5">
						<AccordionTrigger>What research projects is the team currently working on?</AccordionTrigger>
						<AccordionContent className="space-y-3">
							<p>
								Active R&amp;D includes KARMA (our 6-DOF autonomous mobile manipulator), Swerve Drive
								platforms, custom BLDC actuators and RMMD V2 motor drivers, the Angulator wireless IMU
								tracker, and FarmBot for precision agriculture—alongside completed systems such as our
								in-house tachometer and A.R.N.A.V.
							</p>
							<Link
								href="/research"
								className="inline-block font-mono text-xs uppercase tracking-wider text-primary hover:underline">
								Explore research →
							</Link>
						</AccordionContent>
					</AccordionItem>
				</Accordion>
			</div>
		</div>
	);
}

export default SectionWrapper(FAQ, "FAQ");
