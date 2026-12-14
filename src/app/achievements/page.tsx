import React from "react";

import AchievementsView from "@/components/Achievements/AchievementsView";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";

export default function AchievementsPage(): React.JSX.Element {
	return (
		<>
			<Navbar />
			<main>
				<AchievementsView />
			</main>
			<Footer />
		</>
	);
}
