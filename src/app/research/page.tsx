import type { Metadata } from "next";
import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ResearchPaper from "@/components/Research/ResearchPaper";
import { fetchResearch } from "@/lib/sanity/lib/fetchResearch";

export const metadata: Metadata = {
	title: "Research | Team RoboManipal",
	description: "Research projects, papers and patents by Team RoboManipal, Manipal Institute of Technology.",
};

// Published content is refreshed at most once a minute (see RESEARCH_REVALIDATE_SECONDS).
export const revalidate = 60;

export default async function ResearchPage(): Promise<React.JSX.Element> {
	const data = await fetchResearch();
	return (
		<>
			<Navbar />
			<main>
				<ResearchPaper {...data} />
			</main>
			<Footer />
		</>
	);
}
