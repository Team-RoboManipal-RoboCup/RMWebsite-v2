import { Metadata } from "next";
import { IconType } from "react-icons";
import { FaTrophy } from "react-icons/fa";
import { HiMiniWrenchScrewdriver } from "react-icons/hi2";
import { IoIosPodium } from "react-icons/io";
import { RiGalleryFill, RiTeamFill } from "react-icons/ri";

export const DEFAULT_ACTIVE_TEAM_YEAR = 2025;

export interface NavLinkItem {
	label: string;
	route: string;
	icon: IconType;
}

export const navLinks: NavLinkItem[] = [
	{
		label: "Team",
		route: "/team",
		icon: RiTeamFill,
	},
	{
		label: "Achievements",
		route: "/achievements",
		icon: FaTrophy,
	},
	{
		label: "Competitions",
		route: "/competitions",
		icon: IoIosPodium,
	},
	{
		label: "Research",
		route: "/research",
		icon: HiMiniWrenchScrewdriver,
	},
	{
		label: "Gallery",
		route: "/gallery",
		icon: RiGalleryFill,
	},
];

export const subsystemText: Record<string, string> = {
	electronics: `Tailored PCBs, custom motor drives, and reliable sensor acquisition.\n
	The electronics subsystem forms the hardware nervous system of our robots—designing rapid PCB prototypes, custom motor drivers, power distribution boards, and DAQ pipelines from schematic capture through bench validation.`,
	mechanical: `Precision actuation, CAD modeling, and competition-grade fabrication.\n
	The mechanical subsystem engineers complete robotic platforms from CAD to machining—focusing on 6-DOF linkages, actuator and planetary gearbox design, structural FEA, and rapid prototyping built for competition loads.`,
	coding: `Software orchestrating perception, motion planning, and closed-loop autonomy.\n
	The coding subsystem bridges electronics and mechanics—programming microcontrollers and onboard compute, building ROS 2 autonomy stacks, SLAM localization, computer vision, and closed-loop motion control.`,
	management: `Operations, industry partnerships, and engineering coordination across the team.\n
	The management subsystem handles finances, sponsorships, public relations, outreach, visual media, and web engineering—giving every hardware and software vertical the resources required to ship.`,
	research: `Applied robotics R&D turning experimental prototypes into field-ready systems.\n
	Advanced Robotics Research (ARR) explores mobile manipulation, agricultural field robotics, wireless telemetry, and hardware-software co-design—bridging experimental prototypes and publishable technical systems.`,
	simulation: `Validating kinematics, dynamics, and autonomy in high-fidelity virtual environments before hardware deployment.\n
	The simulation subsystem builds digital twins, physics simulations, and synthetic sensor pipelines to verify control algorithms, path planning, and mechanical assemblies ahead of physical fabrication.`,
};

export interface AchievementItem {
	id: string;
	title: string;
	event: string;
	year: number;
	placement: string;
	category: "International" | "National" | "Technical";
	summary: string;
}

export const achievementsData: AchievementItem[] = [
	{
		id: "ather-byte-battles-2025",
		title: "All India Rank 1",
		event: "Ather Byte Battles 2.0",
		year: 2025,
		placement: "AIR 1",
		category: "National",
		summary: "Secured first place nationally in embedded and engineering problem-solving challenges.",
	},
	{
		id: "iisc-rhapsody-2025",
		title: "Second Runner-Up",
		event: "Robonautica, IISc Rhapsody 3.0",
		year: 2025,
		placement: "3rd Place",
		category: "National",
		summary: "Placed on the podium at IISc Bengaluru's flagship autonomous robotics competition.",
	},
	{
		id: "tech-solstice-2025",
		title: "Runners-Up",
		event: "Tech Solstice — MIT Bengaluru",
		year: 2025,
		placement: "2nd Place",
		category: "National",
		summary: "Finished second overall showcasing integrated autonomous hardware and control software.",
	},
	{
		id: "tech-ted-2025",
		title: "1st Place",
		event: "Tech-TED Project Presentation",
		year: 2025,
		placement: "1st Place",
		category: "Technical",
		summary: "Awarded top project presentation honors for in-house robotics engineering and system design.",
	},
	{
		id: "technoxian-2024",
		title: "Second Runners-Up",
		event: "Technoxian World Cup",
		year: 2024,
		placement: "3rd Place",
		category: "International",
		summary: "Earned a global podium finish competing against international robotics teams.",
	},
	{
		id: "robocon-2024",
		title: "Group Leaders",
		event: "ABU ROBOCON Nationals",
		year: 2024,
		placement: "Group Leaders",
		category: "National",
		summary: "Led our competition group at DD-Robocon Nationals with a custom competition robot.",
	},
	{
		id: "robocon-2023",
		title: "All India Rank 21",
		event: "ABU ROBOCON Nationals",
		year: 2023,
		placement: "AIR 21",
		category: "National",
		summary: "Qualified and competed among top collegiate robotics teams across India.",
	},
	{
		id: "wro-2018",
		title: "All India Rank 2",
		event: "World Robotics Olympiad",
		year: 2018,
		placement: "AIR 2",
		category: "International",
		summary: "Captured second place nationally in the World Robotics Olympiad.",
	},
	{
		id: "robocon-2016",
		title: "All India Rank 9",
		event: "ABU ROBOCON Nationals",
		year: 2016,
		placement: "AIR 9",
		category: "National",
		summary: "Placed in the national top 10 at Asia-Pacific's premier collegiate robotics contest.",
	},
];

export const meta: Metadata = {
	title: "RoboManipal",
	metadataBase: new URL(String(process.env.NEXT_PUBLIC_BASE_URL)),
	description:
		"Driving innovation in robotics. We design, build, and program advanced systems, fostering understanding of mechanics and software, promoting teamwork, and pushing technological boundaries.",
	keywords: [
		"RoboManipal",
		"Robotics",
		"Manipal",
		"Engineering",
		"Technology",
		"Robotics Club",
		"Manipal University",
		"Manipal Institute of Technology",
		"MIT",
		"Mechanical Engineering",
		"Electronics",
		"Programming",
	],
	authors: [{ name: "RoboManipal" }],
	robots: {
		follow: true,
		index: true,
		nocache: true,
	},
	openGraph: {
		url: new URL(String(process.env.NEXT_PUBLIC_BASE_URL)),
		title: "RoboManipal",
		description:
			"Driving innovation in robotics. We design, build, and program advanced systems, fostering understanding of mechanics and software, promoting teamwork, and pushing technological boundaries.",
		type: "website",
	},
	twitter: {
		images: "/logo.png",
		card: "summary",
	},
	themeColor: "#080a0f",
};
