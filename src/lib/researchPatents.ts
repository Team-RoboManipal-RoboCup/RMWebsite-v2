import type { PatentRecord, ResearchImageRecord } from "./research";

/**
 * Local copy of the patents on /research, shown until patent documents are published in Sanity
 * (Studio > Patent). Sources: the "Published Patent" posters (8 records, with their illustrations) and the
 * "Filed Patents" tables (14 records). Inventor order, numbers, statuses and dates are copied exactly; dates
 * in the tables are DD/MM/YYYY and are stored here as ISO dates.
 *
 * - Ids come from the patent or application number, which is unique per record.
 * - The Published grouping follows the posters' heading and still needs confirmation before going live.
 *   No entry is described as granted, and no publication date is set because none was supplied.
 * - Filed patents have no description yet, so the page shows "[To be filled]".
 */

const FIGURES = "/research/patents";

function figure(file: string, width: number, height: number, caption: string, alt: string): ResearchImageRecord {
	return { url: `${FIGURES}/${file}`, width, height, caption, alt };
}

export const RESEARCH_PATENTS: readonly PatentRecord[] = [
	// ---------- Published Patents ----------
	{
		_id: "patent-202541096708",
		category: "published",
		order: 1,
		title: "A System and Method for Rotational Speed Measurement Using Infrared Sensing and Microcontroller Processing",
		inventors: ["Srikar Bharadwaj", "Dr. Ishwar Bhiradi"],
		number: "202541096708",
		summary:
			"A non-contact rotational speed measurement system that uses infrared sensing and an LMV321 comparator for reliable pulse detection. An STM32F1 microcontroller calculates rotational speed through input capture, supporting real-time OLED display and CSV data logging via Micro USB.",
		highlight: "non-contact rotational speed measurement system",
		annotations: [
			{
				_key: "infrared-sensing",
				term: "infrared sensing",
				explanation:
					"Detecting light beyond the visible red range. A pattern on a rotating object produces a pulse each time it passes.",
			},
		],
		illustration: figure(
			"rotational-speed-infrared.webp",
			1236,
			320,
			"Infrared rotational speed measurement and microcontroller processing diagram.",
			"Four-stage diagram. An infrared emitter and receiver sense a rotating object; an LMV321 comparator turns the receiver's analog signal into digital pulses; an STM32F1 microcontroller reads the pulses by input capture; the speed is shown on an OLED display (RPM: 3460) and logged as CSV over Micro USB."
		),
	},
	{
		_id: "patent-462752-001",
		category: "published",
		order: 2,
		title: "Smart Dental Device Kit",
		inventors: ["Srikar Bharadwaj R", "Dr. Prajwal Shenoy", "Dr. Vaishnavi Nayak"],
		number: "462752-001",
		summary:
			"A compact dental device kit combining a 3D-printed handpiece module with LED indicators and a vibration-isolating clamp. A rotatable watch module provides colour-coded feedback and gesture-based controls to assist dental procedures.",
		highlight: "colour-coded feedback",
		annotations: [
			{
				_key: "gesture-based-controls",
				term: "gesture-based controls",
				explanation: "Using a movement such as a wrist twist to change a setting without pressing a button.",
			},
		],
		illustration: figure(
			"smart-dental-device-kit.webp",
			1174,
			410,
			"Smart dental device circuit board and hardware assembly.",
			"3D render of the device's small dark circuit board with a white connector, an on/off slide switch, a central chip labelled U1, a transistor Q1, surface-mount resistors R1 to R8, capacitors C1 and C2, and a current-measurement pad."
		),
	},
	{
		_id: "patent-202541096607",
		category: "published",
		order: 3,
		title: "A System and Method for High-Precision Voltage Isolation and Measurement Using Optocouplers",
		inventors: ["Srikar Bharadwaj", "Ishwar Bhiradi"],
		number: "202541096607",
		summary:
			"A voltage measurement system that combines a voltage divider and PC817 optocoupler to provide electrical isolation of up to 3 kV. Polynomial calibration compensates for optocoupler nonlinearities, with a reported measurement precision of 10 mV and accuracy of 50 mV.",
		highlight: "electrical isolation",
		annotations: [
			{
				_key: "optocoupler",
				term: "optocoupler",
				explanation:
					"A component that sends a signal across an insulating gap using light, keeping the two circuits electrically separate.",
			},
		],
		illustration: figure(
			"voltage-isolation-optocoupler.webp",
			1166,
			324,
			"Voltage scaling, optical isolation, signal conditioning and calibration diagram.",
			"Four-stage circuit diagram. A 5 to 60 V input is scaled by a 15 kilo-ohm and 22 kilo-ohm divider; a PC817A optocoupler isolates it; the output across a 220 ohm resistor goes to the microcontroller's ADC; the microcontroller calibrates the reading, shows it on a display (Voltage: 12.50 V) and logs it as CSV over Micro USB."
		),
	},
	{
		_id: "patent-202541078389",
		category: "published",
		order: 4,
		title: "Wearable System and Method for Diagnosing Sleep, Respiratory and Jaw Movement Disorders",
		inventors: ["Srikar Bharadwaj R", "Dr. Prajwal Shenoy", "Dr. Karthik Rao"],
		number: "202541078389",
		summary:
			"A wearable monitoring system that uses two wireless IMU sensors to track three-dimensional head and jaw movements. BLE Mesh communication and AI-based processing are designed to support at-home assessment of conditions such as sleep apnoea and bruxism.",
		highlight: "two wireless IMU sensors",
		annotations: [
			{
				_key: "imu-sensors",
				term: "IMU sensors",
				explanation:
					"Inertial sensors measure motion, such as acceleration and rotation. Comparing two readings can distinguish jaw motion from head motion.",
			},
		],
		illustration: figure(
			"wearable-sleep-jaw-sensors.webp",
			814,
			374,
			"Wearable head and jaw sensor arrangement.",
			"Side profile of a person wearing two sensors: a master sensor with a microcomputer on the forehead that transmits to a phone or PC, and a jaw sensor under the chin that sends lower-jaw movements to the master device."
		),
	},
	{
		_id: "patent-483123-001",
		category: "published",
		order: 5,
		title: "Angulation Watch Module",
		inventors: ["Srikar Bharadwaj R", "Dr. Prajwal Shenoy", "Dr. Vaishnavi Nayak"],
		number: "483123-001",
		summary:
			"An ergonomic wrist-worn device featuring a rotatable 1.69-inch LCD for real-time jaw-angle feedback. Colour-coded indicators communicate different levels of angular deviation, while wrist-twist gestures allow hands-free switching between display modes.",
		highlight: "real-time jaw-angle feedback",
		annotations: [
			{
				_key: "wrist-twist-gestures",
				term: "wrist-twist gestures",
				explanation: "Turning the wrist to change a setting without pressing a button.",
			},
		],
		illustration: figure(
			"angulation-watch-module.webp",
			1176,
			364,
			"Angulation watch assembly, wrist gestures and display modes.",
			"Four panels: the watch module with its 1.69-inch LCD, wake-up button, butt hinge, watch lug and battery compartment; a wrist twist switching modes; the display tilting for the upper or lower jaw; and the display modes, green for safe, orange for mild and red for high deviation, plus a bubble level."
		),
	},
	{
		_id: "patent-202641000757",
		category: "published",
		order: 6,
		title: "A System and Method for Extracting Natural Sitting Posture from Video for Ergonomic Analysis",
		inventors: ["Vansh Pahwa", "Koushik Sau", "Harin Mohammed Manzoor", "Zayba Sajid", "Priyanka Hemant Lodha"],
		number: "202641000757",
		summary:
			"A video-based ergonomic analysis system that extracts skeletal landmarks and identifies stable frames using confidence scores and movement patterns. Clustering identifies dominant sitting postures and selects representative frames for quantitative posture analysis.",
		highlight: "dominant sitting postures",
		annotations: [
			{
				_key: "skeletal-landmarks",
				term: "skeletal landmarks",
				explanation:
					"Points in an image that mark body locations such as shoulders, hips and knees. Their relative positions describe posture.",
			},
		],
		illustration: figure(
			"sitting-posture-video.webp",
			684,
			410,
			"Video-based skeletal landmark detection and posture analysis pipeline.",
			"Pipeline titled System for Posture Analysis of a User: video input, skeletal landmark detection on a body figure, stable frame selection and clustering across several frames, and posture data output."
		),
	},
	{
		_id: "patent-202541060760",
		category: "published",
		order: 7,
		title: "System and Method for Bidirectional Signal Isolation Using Optical Isolation and Mode Switching",
		inventors: ["Srikar Bharadwaj R", "Yashwanth Reddy A", "Dr. Ishwar Bhiradi"],
		number: "202541060760",
		summary:
			"A bidirectional communication system that enables electrically isolated data transmission over a single optical channel. Infrared LEDs alternate between transmission and detection modes, supporting I²C and half-duplex UART communication with isolation of up to 5 kV.",
		highlight: "single optical channel",
		annotations: [
			{
				_key: "optical-channel",
				term: "optical channel",
				explanation:
					"A path that carries information using light. The devices take turns sending and receiving over the same path.",
			},
		],
		illustration: figure(
			"bidirectional-optical-isolation.webp",
			892,
			332,
			"Bidirectional optical communication and mode-switching architecture.",
			"Block diagram across an isolation barrier: a master device and a slave device each exchange bidirectional data with an optical transceiver unit, the two transceivers share an optical link, and an optical mode switch unit driven by the master's mode control selects the direction on the slave side."
		),
	},
	{
		_id: "patent-202541099151",
		category: "published",
		order: 8,
		title: "A System and Method for Domain-Agnostic Artificial Intelligence-Based Molecular Design and Decision Support",
		inventors: ["Vansh Pahwa", "Savitha G", "Sughosh P"],
		number: "202541099151",
		summary:
			"An AI-assisted molecular design and decision-support framework that brings together structure prediction, molecular design, computational simulation and interaction scoring to support candidate evaluation in drug discovery.",
		highlight: "AI-assisted molecular design",
		illustration: figure(
			"ai-molecular-design.webp",
			848,
			440,
			"AI-based molecular design and decision-support pipeline.",
			"Pipeline titled AI-Based Molecular Design and Decision Support: biological data and molecule information as input, protein and molecule structure prediction, AI-based generation of novel molecules with desired properties, and validation through simulations, docking and interaction scoring."
		),
	},

	// ---------- Filed Patents ----------
	{
		_id: "patent-202641068859",
		category: "filed",
		order: 1,
		title: "A System and Method for Rule-Constrained Decision Processing Using Asymmetric Confidence Gating",
		inventors: ["Dhruv Agarwal", "Arnav Sharma", "Ishwar Bhiradi"],
		number: "202641068859",
		status: "Filed",
		filingDate: "2026-06-01",
	},
	{
		_id: "patent-202641066745",
		category: "filed",
		order: 2,
		title: "A Device and Method for Monitoring Jaw Rehabilitation Using Sensor-Integrated Bite Pads",
		inventors: ["Arnav Sharma", "Surveen Singh", "Dhruv Agarwal", "Krish Gandhi", "G Srikanth"],
		number: "202641066745",
		status: "Filed",
		filingDate: "2026-05-27",
	},
	{
		_id: "patent-202641069479",
		category: "filed",
		order: 3,
		title: "A System and a Method for Automatic Cross-Architecture Firmware Porting",
		inventors: ["Dhruv Agarwal", "Yashwanth Reddy", "Shreyas BS", "Arnav Sharma", "Ishwar Bhiradi"],
		number: "202641069479",
		status: "Filed",
		filingDate: "2026-06-03",
	},
	{
		_id: "patent-202641011673",
		category: "filed",
		order: 4,
		title: "Slip Estimation in Mobile Robots",
		inventors: ["Arnav Sharma", "Ishwar Bhiradi", "Shreyas BS", "Yashwanth Reddy"],
		number: "202641011673",
		status: "Filed",
		filingDate: "2026-02-04",
	},
	{
		_id: "patent-202641000642",
		category: "filed",
		order: 5,
		title: "A System and Method for Detecting and Preventing Semantic Data Leakage Across Conversational Systems",
		inventors: ["Shreyas BS", "Ishwar Bhiradi"],
		number: "202641000642",
		status: "Filed",
		filingDate: "2026-01-03",
	},
	{
		_id: "patent-202541128793",
		category: "filed",
		order: 6,
		title: "A System and a Method for Blockchain-Based Receipt Authentication Using Cryptographic and ZKP Verification",
		inventors: ["Dhruv Agarwal", "Vedant Agarwal", "Ishwar Bhiradi"],
		number: "202541128793",
		status: "Filed",
		filingDate: "2025-12-23",
	},
	{
		_id: "patent-202541089525",
		category: "filed",
		order: 7,
		title: "A System and Method for Task Allocation and Productivity in Autonomous Multi-Agent Networks",
		inventors: ["Kunwar Abhuday Singh", "Vedant Agarwal", "Dr. Ishwar Bhiradi"],
		number: "202541089525",
		status: "Filed",
		filingDate: "2025-09-25",
	},
	{
		_id: "patent-202541097959",
		category: "filed",
		order: 8,
		title: "A System and Method for Palm and Gesture-Based Biometric Authentication Using Motion Sensors",
		inventors: ["Soham Chandrashekhar Bhanap", "Kunwar Abhuday Singh", "Vedant Agarwal", "Dr. Ishwar Bhiradi"],
		number: "202541097959",
		status: "Filed",
		filingDate: "2025-10-11",
	},
	{
		_id: "patent-202541098077",
		category: "filed",
		order: 9,
		title: "A System and Method to Estimate Slip of Differential Drive Robots",
		inventors: ["Arnav Sharma", "Yashwanth Reddy", "Shreyas BS", "Dr. Ishwar Bhiradi"],
		number: "202541098077",
		status: "Filed",
		filingDate: "2025-10-11",
	},
	{
		_id: "patent-202541126478",
		category: "filed",
		order: 10,
		title: "System and a Method for Real-Time Digital Twin Generation of Physical Objects Using 3D Scanning",
		inventors: ["Vibhor Sachan", "Ishwar Bhiradi"],
		number: "202541126478",
		status: "Filed",
		filingDate: "2025-12-13",
	},
	{
		_id: "patent-202541126466",
		category: "filed",
		order: 11,
		title: "A System and a Method for Real-Time Control Using Attentive Fuzzy Logic with Variable Rule and Membership Structure",
		inventors: ["Yashwanth Reddy", "Shreyas BS", "Dhruv Agarwal", "Arnav Sharma", "Ishwar Bhiradi"],
		number: "202541126466",
		status: "Filed",
		filingDate: "2025-12-13",
	},
	{
		_id: "patent-202541126456",
		category: "filed",
		order: 12,
		title: "A System and a Method for Cost-Efficient Terrain Profiling Using IMU–Encoder Fusion",
		inventors: ["Arnav Sharma", "Ishwar Bhiradi"],
		number: "202541126456",
		status: "Filed",
		filingDate: "2025-12-13",
	},
	{
		_id: "patent-202541087220",
		category: "filed",
		order: 13,
		title: "A System and Method for Adaptive Navigation and Obstacle Avoidance in Dynamic Environments",
		inventors: ["Souri Rishik Volety", "Dr. Ishwar Bhiradi"],
		number: "202541087220",
		status: "Filed",
		filingDate: "2025-09-15",
	},
	{
		_id: "patent-202541126452",
		category: "filed",
		order: 14,
		title: "A System and a Method for Accurate Track Locomotion Sensing Using Dual Hall Sensors",
		inventors: ["Arnav Sharma", "Vibhor Sachan", "Ishwar Bhiradi"],
		number: "202541126452",
		status: "CS Filed",
		filingDate: "2025-12-13",
	},
];

/** Editor notes kept with the data; never rendered on the page. */
export const RESEARCH_PATENT_INTERNAL_NOTES: Readonly<Record<string, string>> = {
	"patent-202541128793":
		"Row 6 of the filed-patents table joins two titles (the sitting-posture title and this blockchain receipt title) under one number. The blockchain title is used provisionally; confirm before publishing. The sitting-posture patent is listed once, under Published Patents (202641000757).",
	"patent-202541126452": 'Status kept exactly as "CS Filed", as in the filed-patents table.',
};

/** Records grouped as Published from the posters' heading; confirm publication status before going live. */
export const PATENTS_NEEDING_STATUS_CONFIRMATION: readonly string[] = RESEARCH_PATENTS.filter(
	(record) => record.category === "published"
).map((record) => record._id);
