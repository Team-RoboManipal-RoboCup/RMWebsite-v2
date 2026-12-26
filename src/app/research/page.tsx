import type { Metadata } from "next";
import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import researchStyles from "@/components/Research/Research.module.css";
import ResearchExplorer from "@/components/Research/ResearchExplorer";
import { RESEARCH_THEME_SCRIPT } from "@/components/Research/researchTheme";
import ThemeToggle from "@/components/Research/ThemeToggle";
import { PaperFont } from "@/lib/paperFont";
import { fetchResearch } from "@/lib/sanity/lib/fetchResearch";

export const metadata: Metadata = {
	title: "Research | Team RoboManipal",
	description: "Research projects, papers and patents by Team RoboManipal, Manipal Institute of Technology.",
};

interface ResearchPageProps {
	readonly searchParams: Readonly<Record<string, string | string[] | undefined>>;
}

/** The same width and side margins as the page below it, so the logo lines up with the title. */
const NAVBAR_CONTAINER = "max-w-[105rem] px-5 lg:px-[clamp(2.75rem,4.43vw,4.25rem)]";

/**
 * Rendered per request, because the address names the entry to show. The Sanity content itself is cached for
 * RESEARCH_REVALIDATE_SECONDS (see fetchResearch), so a visit does not wait for the CMS.
 */
export default async function ResearchPage({ searchParams }: ResearchPageProps): Promise<React.JSX.Element> {
	const content = await fetchResearch();
	const param = (name: string): string | undefined => {
		const value = searchParams[name];
		return Array.isArray(value) ? value[0] : value;
	};
	return (
		<>
			<script dangerouslySetInnerHTML={{ __html: RESEARCH_THEME_SCRIPT }} />
			<Navbar containerClassName={NAVBAR_CONTAINER} mobileActions={<ThemeToggle />} />
			<main className={`${researchStyles.surface} ${PaperFont.variable}`}>
				<ResearchExplorer
					content={content}
					address={{ section: param("section"), item: param("item"), ref: param("ref") }}
				/>
			</main>
			<Footer />
		</>
	);
}
