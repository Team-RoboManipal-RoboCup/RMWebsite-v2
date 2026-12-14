import React from "react";

import { cn } from "@/lib/utils";

const SectionWrapper = (Component: React.FC, idName: string, className?: string): React.FC =>
	function SectionContainer(): React.JSX.Element {
		const slug = idName.toLocaleLowerCase();
		return (
			<div className={cn("w-full", className)}>
				<section
					id={slug}
					className="relative z-0 mx-auto w-full max-w-7xl scroll-mt-24 px-4 py-8 sm:px-8 md:py-14 lg:px-12">
					<Component />
				</section>
			</div>
		);
	};

export default SectionWrapper;
