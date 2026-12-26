import type { ResearchPaperRecord } from "./research";

/**
 * Team RoboManipal papers on /research: the "Papers Published" and "Paper Presentation at Conferences"
 * tables. Ten papers in all: three published and nine conference presentations, two of which are the same
 * papers as published ones (one record each, with both their publication and their presentation).
 *
 * Shown while Sanity holds no published `researchPaper` marked for the page; once papers are published
 * there, Sanity takes over and this list is no longer used.
 *
 * Rules for this data:
 * - Titles are as supplied; the three published titles follow the publisher's own punctuation.
 * - Published papers: `authors`, venue, pages, publisher, date and DOI are copied from the publisher's
 *   record (DOI registry, checked 26 December 2026); the team's own list is kept in `teamContributors`.
 *   The registry does not give the Springer book's volume or editors: the volume (1492) is from booksellers'
 *   records, and the editors are as supplied by the team.
 * - Conference papers: `authors` holds the names supplied by the team; nothing else is known, so no
 *   venue, date or link is set. A year is set only where the table gives one.
 * - No description has been supplied, so none is set and the page shows "[To be filled]".
 */

/** Internal notes kept with the records. They are never rendered on the website. */
export const RESEARCH_PAPER_INTERNAL_NOTES: Readonly<Record<string, string>> = {
	"paper-imu-handpiece-angulation":
		"The team's table lists Srikar Bharadwaj R, Dr. Prajwal Shenoy, Dr. Vaishnavi Nayak. The IEEE record lists four authors in a different order, including Nayana Prabhu. The reference follows the IEEE record.",
	"paper-linear-induction-motors-review":
		'The Springer record gives the author as "R. Srikar Bharadwaj". Published online 10 February 2026 in the book behind the RCAAI conference.',
	"paper-natural-language-hri":
		'The Springer title uses an en dash in "Human–Robot". Published online 10 February 2026 in the book behind the RCAAI conference.',
};

const SPRINGER_BOOK = {
	venue: "Intelligent Control, Robotics, and Industrial Automation",
	kind: "chapter",
	series: "Lecture Notes in Electrical Engineering",
	volume: "1492",
	editors: ["Ishwar Bhiradi", "Jose Machado"],
	place: "Singapore",
	publisher: "Springer Nature Singapore",
	date: "2026-02-10",
} as const;

export const RESEARCH_PAPERS: readonly ResearchPaperRecord[] = [
	// ---------- Papers Published ----------
	{
		_id: "paper-imu-handpiece-angulation",
		slug: "imu-handpiece-angulation-measurement-system",
		order: 1,
		title: "Design and Validation of an IMU-Based Handpiece Angulation Measurement System for Guided Dental Implant Surgery",
		authors: ["Srikar Bharadwaj R", "Vaishnavi M. Nayak", "Nayana Prabhu", "Prajwal Shenoy"],
		teamContributors: ["Srikar Bharadwaj R", "Dr. Prajwal Shenoy", "Dr. Vaishnavi Nayak"],
		publication: {
			status: "Published",
			kind: "article",
			venue: "IEEE Access",
			volume: "13",
			pages: "176713–176728",
			publisher: "Institute of Electrical and Electronics Engineers (IEEE)",
			year: 2025,
			doi: "10.1109/ACCESS.2025.3619409",
			url: "https://doi.org/10.1109/ACCESS.2025.3619409",
		},
	},
	{
		_id: "paper-linear-induction-motors-review",
		slug: "linear-induction-motors-in-transit-application",
		order: 2,
		title: "A Review on Linear Induction Motors in Transit Application",
		authors: ["R. Srikar Bharadwaj"],
		teamContributors: ["Srikar Bharadwaj R"],
		publication: {
			status: "Published",
			...SPRINGER_BOOK,
			pages: "291–302",
			doi: "10.1007/978-981-95-2901-8_22",
			url: "https://doi.org/10.1007/978-981-95-2901-8_22",
		},
		presentations: [{ _key: "rcaai", conference: "RCAAI Conference", status: "Presented", order: 5 }],
	},
	{
		_id: "paper-natural-language-hri",
		slug: "natural-language-human-robot-interaction",
		order: 3,
		title: "Advances in Natural Language-Based Human–Robot Interaction: Integrating Large Language Models, Multi-Modal Data, and User-Centric Design",
		authors: ["Vedant Agarwal"],
		teamContributors: ["Vedant Agarwal"],
		publication: {
			status: "Published",
			...SPRINGER_BOOK,
			pages: "277–289",
			doi: "10.1007/978-981-95-2901-8_21",
			url: "https://link.springer.com/chapter/10.1007/978-981-95-2901-8_21",
		},
		presentations: [{ _key: "rcaai", conference: "RCAAI Conference", status: "Presented", order: 4 }],
	},

	// ---------- Paper Presentation at Conferences (the two above are entries 4 and 5) ----------
	{
		_id: "paper-seismic-computational-intelligence",
		slug: "computational-intelligence-seismic-activity",
		order: 4,
		title: "State-of-the-Art Computational Intelligence Praxis for Research on Seismic Activity",
		authors: ["Pratyush Agrawal"],
		presentations: [{ _key: "aicecs", conference: "AICECS Conference", status: "Presented", order: 1 }],
	},
	{
		_id: "paper-target-tracking-pursuit-robot",
		slug: "autonomous-target-tracking-pursuit-robot",
		order: 5,
		title: "Autonomous Target Tracking and Pursuit Robot Using ROS 2 and OpenCV",
		authors: ["Pratyush Agrawal", "Dhruv Mehta"],
		presentations: [{ _key: "amluriam", conference: "AMLURIAM Conference", status: "Presented", order: 2 }],
	},
	{
		_id: "paper-ur5-object-sorting",
		slug: "autonomous-object-sorting-ur5",
		order: 6,
		title: "Autonomous Object Sorting Using a UR5 Manipulator with ROS 2",
		authors: ["Srikar Bharadwaj R"],
		presentations: [{ _key: "amluriam", conference: "AMLURIAM Conference", status: "Presented", order: 3 }],
	},
	{
		_id: "paper-mems-imu-calibration-review",
		slug: "low-cost-mems-imu-calibration-review",
		order: 7,
		title: "Review on Low-Cost Techniques for MEMS IMU Calibration",
		authors: ["Arnav Sharma"],
		presentations: [{ _key: "rcaai", conference: "RCAAI Conference", status: "Presented", order: 6 }],
	},
	{
		_id: "paper-hybrid-metaheuristic-pid",
		slug: "hybrid-metaheuristic-algorithms-pid",
		order: 8,
		title: "A Comparative Study on Hybrid Metaheuristic Algorithms for PID Controller",
		authors: ["Aashita Gupta"],
		presentations: [{ _key: "rcaai", conference: "RCAAI Conference", year: 2026, status: "Presented", order: 7 }],
	},
	{
		_id: "paper-marker-6dof-field-of-view",
		slug: "marker-based-6dof-pose-estimation",
		order: 9,
		title: "Effective Field of View for Marker-Based 6-DoF Pose Estimation",
		authors: ["Dhruv Dabur"],
		presentations: [{ _key: "rcaai", conference: "RCAAI Conference", year: 2026, status: "Presented", order: 8 }],
	},
	{
		_id: "paper-tqm-jal-jeevan-swachh-bharat",
		slug: "total-quality-management-jal-jeevan-swachh-bharat",
		order: 10,
		title: "Integrating Total Quality Management Philosophies to Achieve Jal Jeevan Mission and Swachh Bharat Mission Goals: A Conceptual Framework",
		authors: ["Shreyas BS"],
		presentations: [{ _key: "iiwc", conference: "IIWC", year: 2026, status: "Presented", order: 9 }],
	},
];
