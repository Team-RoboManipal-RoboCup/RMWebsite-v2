"use client";

import { Moon, Sun } from "lucide-react";
import React, { useSyncExternalStore } from "react";

import styles from "./Research.module.css";
import { currentTheme, serverTheme, subscribeToTheme, toggleTheme } from "./researchTheme";

/** Switches the Research page between its dark and light themes; the icon shows the theme in use. */
export default function ThemeToggle({ className }: { readonly className?: string }): React.JSX.Element {
	const theme = useSyncExternalStore(subscribeToTheme, currentTheme, serverTheme);
	const Icon = theme === "light" ? Moon : Sun;
	return (
		<button
			type="button"
			className={`${styles.themeToggle} ${className ?? ""}`}
			aria-label={theme === "light" ? "Switch to the dark theme" : "Switch to the light theme"}
			onClick={toggleTheme}>
			<Icon className={styles.themeIcon} strokeWidth={1.5} aria-hidden="true" focusable="false" />
		</button>
	);
}
