import localFont from "next/font/local";

/**
 * Computer Modern (CMU Serif, OFL-1.1) for the /research page only, so other routes do not preload it.
 * The package's 500 file is CMU Serif Roman, the book weight, so it is declared as 400.
 * Only upright faces are loaded: the research page never uses italics.
 */
export const PaperFont = localFont({
	src: [
		{
			path: "../../node_modules/@fontsource/cmu-serif/files/cmu-serif-latin-500-normal.woff2",
			weight: "400",
			style: "normal",
		},
		{
			path: "../../node_modules/@fontsource/cmu-serif/files/cmu-serif-latin-700-normal.woff2",
			weight: "700",
			style: "normal",
		},
	],
	variable: "--font-paper",
	display: "swap",
	fallback: ["Latin Modern Roman", "CMU Serif", "Computer Modern Serif", "Georgia", "Times New Roman", "serif"],
});
