import React from "react";

import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import TeamDirectory from "@/components/Team/TeamDirectory";

export default function AlumniTeamPage(): React.ReactElement {
	return (
		<>
			<Navbar />
			<main>
				<TeamDirectory initialMode="alumni" />
			</main>
			<Footer />
		</>
	);
}
