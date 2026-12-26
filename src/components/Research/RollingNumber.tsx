"use client";

import React, { useState } from "react";

import styles from "./Research.module.css";

/**
 * A number whose changed digits roll into place: upwards going forward, downwards going back. Digits that stay
 * the same do not move, and every digit has the same width, so nothing around it shifts.
 */
export default function RollingNumber({
	value,
	direction,
}: {
	readonly value: string;
	readonly direction: 1 | -1;
}): React.JSX.Element {
	const [shown, setShown] = useState({ value, previous: value, turn: 0, direction });
	if (shown.value !== value) {
		setShown({ value, previous: shown.value, turn: shown.turn + 1, direction });
	}
	const comparable = shown.previous.length === shown.value.length;
	return (
		<span className={styles.rolling}>
			<span className={styles.srOnly}>{shown.value}</span>
			{shown.value.split("").map((digit, position) => {
				const old = comparable ? shown.previous[position] : digit;
				return (
					<span key={position} className={styles.digit} aria-hidden="true">
						{old === digit ? (
							digit
						) : (
							<span
								key={shown.turn}
								className={styles.flip}
								data-direction={shown.direction === 1 ? "up" : "down"}>
								<span>{shown.direction === 1 ? old : digit}</span>
								<span>{shown.direction === 1 ? digit : old}</span>
							</span>
						)}
					</span>
				);
			})}
		</span>
	);
}
