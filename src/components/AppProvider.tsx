"use client";

import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import React from "react";
import { RecoilRoot } from "recoil";

export default function AppProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
	return (
		<RecoilRoot>
			{children}
			<Analytics />
			<SpeedInsights />
		</RecoilRoot>
	);
}
