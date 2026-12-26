import React from "react";

/** The thin arrows of the journal design, drawn on a 24-unit grid. */
function Icon({ path }: { readonly path: string }): React.JSX.Element {
	return (
		<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.55} aria-hidden="true">
			<path d={path} />
		</svg>
	);
}

export const ArrowRightIcon = (): React.JSX.Element => <Icon path="M2 12H22M14 4L22 12L14 20" />;
export const ArrowLeftIcon = (): React.JSX.Element => <Icon path="M22 12H2M10 4L2 12L10 20" />;
export const ArrowOutIcon = (): React.JSX.Element => <Icon path="M5 19L19 5M5 5H19V19" />;
export const ArrowUpIcon = (): React.JSX.Element => <Icon path="M12 22V2M4 10L12 2L20 10" />;
export const CloseIcon = (): React.JSX.Element => <Icon path="M4 4L20 20M20 4L4 20" />;
export const ReturnIcon = (): React.JSX.Element => <Icon path="M21 5V13H3M9 7L3 13L9 19" />;

export function QuoteIcon(): React.JSX.Element {
	return (
		<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
			<path d="M3 5h7v7c0 4-2 6-6 7v-2c2-.7 3-2 3-4H3zm11 0h7v7c0 4-2 6-6 7v-2c2-.7 3-2 3-4h-4z" />
		</svg>
	);
}
