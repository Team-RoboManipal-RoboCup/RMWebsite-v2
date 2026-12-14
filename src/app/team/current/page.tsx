import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import TeamDirectory from "@/components/Team/TeamDirectory";

export default function CurrentTeamPage(): React.ReactElement {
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
