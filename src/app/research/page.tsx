import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import ResearchHub from "@/components/Research/ResearchHub";

export default function ResearchPage(): React.JSX.Element {
	return (
		<>
			<Navbar />
			<main>
				<ResearchHub />
			</main>
			<Footer />
		</>
	);
}
