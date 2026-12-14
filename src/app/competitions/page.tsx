import React from "react";

import CompetitionsHub from "@/components/Competitions/CompetitionsHub";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function CompetitionsPage(): React.JSX.Element {
	return (
		<>
			<Navbar />
			<main>
				<CompetitionsHub />
			</main>
			<Footer />
		</>
	);
}
