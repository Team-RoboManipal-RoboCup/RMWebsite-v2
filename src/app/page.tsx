import React from "react";

import Footer from "@/components/Footer";
import About from "@/components/Home/About";
import Contact from "@/components/Home/Contact";
import FAQ from "@/components/Home/Faq";
import HardwareTicker from "@/components/Home/HardwareTicker";
import Hero from "@/components/Home/Hero";
import SelectedHonors from "@/components/Home/SelectedHonors";
import Sponsors from "@/components/Home/Sponsors";
import SubsystemExplorer from "@/components/Home/SubsystemExplorer";
import Navbar from "@/components/Navbar";

export default function Home(): React.JSX.Element {
	return (
		<>
			<Navbar />
			<main>
				<Hero videoSrc="/videos/hero.mp4" posterSrc="/videos/hero-poster.jpg" />
				<HardwareTicker />
				<About />
				<SubsystemExplorer />
				<SelectedHonors />
				<Sponsors />
				<FAQ />
				<Contact />
			</main>
			<Footer />
		</>
	);
}
