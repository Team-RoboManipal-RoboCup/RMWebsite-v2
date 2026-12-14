import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import TeamDirectory from "@/components/Team/TeamDirectory";

export default function TeamPage(): React.JSX.Element {
	return (
		<>
			<Navbar />
			<main>
				<TeamDirectory initialMode="current" />
			</main>
			<Footer />
		</>
	);
}
