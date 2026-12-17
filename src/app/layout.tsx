import "@/styles/globals.css";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Inter } from "next/font/google";
import React from "react";

import AppProvider from "@/components/AppProvider";
import { ScrollToTop } from "@/components/ui/scroll-to-top";
import { meta } from "@/lib/constants";
import { MonoFont } from "@/lib/font";

const inter = Inter({ subsets: ["latin"] });

export const metadata = meta;

export default function RootLayout({ children }: { children: React.ReactNode }): React.JSX.Element {
	return (
		<html
			className={`dark overflow-x-hidden scroll-smooth ${MonoFont.variable}`}
			lang="en"
			suppressHydrationWarning>
			<body
				className={`${inter.className} scrollbar-custom relative min-h-screen overflow-x-hidden bg-background text-foreground`}>
				<AppProvider>{children}</AppProvider>
				<ScrollToTop />
				<Analytics />
				<SpeedInsights />
			</body>
		</html>
	);
}
