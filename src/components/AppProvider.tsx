"use client";

import React from "react";
import { RecoilRoot } from "recoil";

export default function AppProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
	return <RecoilRoot>{children}</RecoilRoot>;
}
