import type { ResearchImageRecord, ResearchProjectRecord } from "./research";

/**
 * Research projects on /research, from the team's interim report pages (FarmBot, Compression Belt, JawFlex,
 * RMMD V2, General Angulator). Shown while Sanity holds no published `researchProject` marked for the page.
 *
 * - Descriptions are as supplied. Technical notes are the report pages' achievements word for word, grouped
 *   under short headings. The pages' future plans are not listed: they are not achievements.
 * - Annotations (margin notes) explain terms that appear in the description; wording from the approved
 *   prototype.
 * - Images are the team's original photographs and renders, not crops of the report pages. RMMD V2 arrived
 *   as one image holding both boards; it is split at the plain gap between them into Fig. 4(a) and 4(b).
 */

const IMAGES = "/research/projects";

function image(file: string, width: number, height: number, caption: string, alt: string): ResearchImageRecord {
	return { _key: file.replace(/\.\w+$/, ""), url: `${IMAGES}/${file}`, width, height, caption, alt };
}

export const RESEARCH_PROJECTS: readonly ResearchProjectRecord[] = [
	{
		_id: "project-farmbot",
		slug: "farmbot",
		order: 1,
		title: "FarmBot",
		summary:
			"FarmBot is an autonomous agricultural robotics platform that combines computer vision, subsurface soil sensing and spatial crop monitoring to support precision agriculture. The platform integrates crop health assessment with soil analysis to provide plant-level agricultural insights and support data-driven agricultural decision-making.",
		annotations: [
			{
				_key: "computer-vision",
				term: "computer vision",
				explanation:
					"Software that interprets images. FarmBot uses it to spot visible signs of crop disease and estimate ripeness.",
			},
			{
				_key: "soil-sensing",
				term: "soil sensing",
				explanation:
					"A probe measures three nutrients in the soil. NPK stands for nitrogen, phosphorus and potassium.",
			},
		],
		technicalNotes: [
			{
				_key: "crop-perception",
				title: "Crop perception",
				text: "Developed AI-based pipelines for crop disease detection and fruit ripeness estimation.",
			},
			{
				_key: "soil-sensing",
				title: "Soil sensing",
				text: "Integrated subsurface nitrogen, phosphorus and potassium (NPK) sensing with laboratory-validated measurements.",
			},
			{
				_key: "field-mapping",
				title: "Field mapping",
				text: "Developed a digital twin dashboard for spatial crop health and soil monitoring. Established a foundation for plant-level agronomic decision-making.",
			},
		],
		images: [
			image(
				"farmbot.webp",
				946,
				1046,
				"FarmBot agricultural robotics platform during field testing.",
				"FarmBot, a tracked agricultural robot with a black body and a red front housing, standing on dry grass in a field with palms and tall plants behind it. A sensor head sits on the front housing and a camera box on top."
			),
		],
	},
	{
		_id: "project-compression-belt",
		slug: "compression-belt",
		order: 2,
		title: "Compression Belt",
		summary:
			"A smart pneumatic compression belt designed to minimise breathing-induced tumour motion during radiation therapy. The system integrates real-time respiratory monitoring, pressure sensing and a clinical dashboard to support precision treatment. The project was developed in collaboration with a Mayo Clinic professor and supported by a ₹10 lakh research grant.",
		annotations: [
			{
				_key: "pneumatic",
				term: "pneumatic",
				explanation:
					"Powered by air pressure. Two small pumps inflate the belt and sensors measure the pressure inside it.",
			},
		],
		technicalNotes: [
			{
				_key: "pneumatic-prototype",
				title: "Pneumatic prototype",
				text: "Developed a functional prototype with dual-pump inflation and integrated pressure sensing.",
			},
			{
				_key: "respiratory-monitoring",
				title: "Respiratory monitoring",
				text: "Established real-time respiratory data streaming and belt control.",
			},
			{
				_key: "clinical-interface",
				title: "Clinical interface",
				text: "Developed an integrated clinical dashboard for live monitoring, patient records and session analytics.",
			},
		],
		images: [
			image(
				"compression-belt.webp",
				948,
				1014,
				"Pneumatic compression belt prototype and integrated control hardware.",
				"A black padded compression belt with a hook-and-loop strap, connected by clear tubing to two small air pumps, a pressure sensor block and two control circuit boards."
			),
		],
	},
	{
		_id: "project-jawflex",
		slug: "jawflex",
		order: 3,
		title: "JawFlex",
		summary:
			"JawFlex is a sensor-integrated jaw rehabilitation device designed to support personalised rehabilitation for patients with trismus and oral submucous fibrosis (OSMF). The prototype combines jaw movement tracking and force sensing with a framework for AI-assisted adaptive rehabilitation.",
		annotations: [
			{
				_key: "force-sensing",
				term: "force sensing",
				explanation:
					"Measuring the force exerted as the jaws close. JawFlex records it alongside the movement of the jaw.",
			},
		],
		technicalNotes: [
			{
				_key: "rehabilitation-prototype",
				title: "Rehabilitation prototype",
				text: "Developed a functional smart jaw rehabilitation prototype.",
			},
			{
				_key: "movement-and-force-sensing",
				title: "Movement and force sensing",
				text: "Integrated sensor-based jaw movement and force monitoring.",
			},
			{
				_key: "adaptive-rehabilitation",
				title: "Adaptive rehabilitation",
				text: "Established the core framework for AI-assisted adaptive rehabilitation.",
			},
		],
		images: [
			image(
				"jawflex.webp",
				942,
				516,
				"JawFlex sensor-integrated jaw rehabilitation prototype.",
				"Side view of the JawFlex prototype: a 3D-printed black and purple device with two bite plates at the front, a curved black lever arm along the top and a cylindrical actuator at the back."
			),
		],
	},
	{
		_id: "project-rmmd-v2",
		slug: "rmmd-v2",
		order: 4,
		title: "RMMD V2",
		summary:
			"The RoboManipal Motor Driver (RMMD) V2 is an in-house motor control platform designed for brushed DC motors. It incorporates high-voltage isolation, back-EMF protection, real-time parameter feedback and multiple control and communication interfaces, including PWM and I²C.",
		annotations: [
			{
				_key: "brushed-dc-motors",
				term: "brushed DC motors",
				explanation:
					"Electric motors that use brushes to switch current through the rotating coils. The driver controls how power reaches each motor.",
			},
		],
		technicalNotes: [
			{
				_key: "motor-control",
				title: "Motor control",
				text: "Developed an in-house brushed DC motor driver architecture. Incorporated real-time motor parameter feedback and multiple communication interfaces.",
			},
			{
				_key: "electrical-protection",
				title: "Electrical protection",
				text: "Integrated high-voltage isolation and back-EMF protection.",
			},
			{
				_key: "firmware",
				title: "Firmware",
				text: "Developed firmware compatible with ROS 2.",
			},
		],
		images: [
			image(
				"rmmd-v2-assembly.webp",
				708,
				447,
				"RMMD V2 motor driver assembly.",
				"Rendered RMMD V2 motor driver board, populated with electrolytic capacitors, power transistors, a fuse, connectors, indicator LEDs, two push buttons and the RoboManipal logo."
			),
			image(
				"rmmd-v2-pcb.webp",
				708,
				327,
				"RMMD V2 fabricated printed circuit board.",
				"The fabricated RMMD V2 board: a black printed circuit board with RoboManipal branding, white silkscreen labels and transistor footprints marked Q1 to Q6."
			),
		],
	},
	{
		_id: "project-general-angulator",
		slug: "general-angulator",
		order: 5,
		title: "General Angulator",
		summary:
			"The General Angulator is a compact wireless orientation-tracking device designed to measure yaw, pitch and roll in real time. It uses an nRF module with Enhanced ShockBurst (ESB) communication for low-latency wireless data transmission and supports simultaneous orientation tracking across multiple devices.",
		annotations: [
			{
				_key: "yaw-pitch-roll",
				term: "yaw, pitch and roll",
				explanation:
					"Three ways an object can rotate. Picture turning your head, nodding, then tilting it towards your shoulder.",
			},
		],
		technicalNotes: [
			{
				_key: "compact-design",
				title: "Compact design",
				text: "Fabricated the first version of the compact printed circuit board.",
			},
			{
				_key: "wireless-link",
				title: "Wireless link",
				text: "Developed an architecture for low-latency wireless orientation monitoring.",
			},
			{
				_key: "motion-analysis",
				title: "Motion analysis",
				text: "Incorporated IMU-based orientation sensing. Designed the platform to support simultaneous tracking of multiple objects and robots.",
			},
		],
		images: [
			image(
				"general-angulator.webp",
				568,
				966,
				"General Angulator compact wireless orientation-sensing PCB.",
				"Rendered green General Angulator circuit board with a USB-C connector at the top, a slide switch, labelled components and programming pads, and dimension lines marked 44.8, 28 and 21."
			),
		],
	},
];
