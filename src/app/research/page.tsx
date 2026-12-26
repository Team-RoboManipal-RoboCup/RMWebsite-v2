import type { Metadata } from "next";
import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import researchStyles from "@/components/Research/Research.module.css";
import ResearchJournal from "@/components/Research/ResearchJournal";
import { RESEARCH_THEME_SCRIPT } from "@/components/Research/researchTheme";
import { PaperFont } from "@/lib/paperFont";
import { fetchResearch } from "@/lib/sanity/lib/fetchResearch";

export const metadata: Metadata = {
	title: "Research | Team RoboManipal",
	description: "Research projects, papers and patents by Team RoboManipal, Manipal Institute of Technology.",
};

interface ResearchPageProps {
	readonly searchParams: Readonly<Record<string, string | string[] | undefined>>;
}

/** The same width as the journal below it, so the logo lines up with the title. */
const NAVBAR_CONTAINER = "max-w-[90%] px-0 sm:px-0 min-[761px]:max-w-[min(91%,1430px)] lg:px-0";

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
			<Navbar containerClassName={NAVBAR_CONTAINER} />
			<main className={`${researchStyles.surface} ${PaperFont.variable}`}>
				<ResearchJournal
					content={content}
					address={{
						section: param("section"),
						item: param("item"),
						page: param("page"),
						ref: param("ref"),
					}}
				/>
			</main>
			<Footer />
		</>
	);
}
