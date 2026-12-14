"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ScrollToTop(): React.ReactElement {
	const [isVisible, setIsVisible] = useState<boolean>(false);

	useEffect(() => {
		const handleScroll = (): void => {
			setIsVisible(window.scrollY > 400);
		};
		handleScroll();
		window.addEventListener("scroll", handleScroll, { passive: true });
		return (): void => window.removeEventListener("scroll", handleScroll);
	}, []);

	const scrollToTop = (): void => {
		window.scrollTo({ top: 0, behavior: "smooth" });
	};

	return (
		<Button
			variant="outline"
			className={cn(
				"fixed bottom-6 right-5 z-30 h-10 w-10 rounded-full border-white/15 bg-background/85 p-0 text-foreground backdrop-blur-md transition-all duration-200 hover:border-primary/60 hover:bg-primary hover:text-primary-foreground",
				isVisible
					? "pointer-events-auto translate-y-0 opacity-100"
					: "pointer-events-none translate-y-6 opacity-0"
			)}
			onClick={scrollToTop}
			size="icon"
			aria-label="Scroll to top">
			<ArrowUp className="h-4 w-4" />
		</Button>
	);
}
