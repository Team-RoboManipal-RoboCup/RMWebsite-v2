"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { HiMenu } from "react-icons/hi";

import CommandMenu from "@/components/CommandMenu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { navLinks } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface NavbarProps {
	/** Overrides the bar's width and side padding, for a page whose content is wider than the default. */
	readonly containerClassName?: string;
	/** Extra controls shown beside the menu button on small screens. */
	readonly mobileActions?: React.ReactNode;
}

export default function Navbar({ containerClassName, mobileActions }: NavbarProps = {}): React.JSX.Element {
	const pathname = usePathname();
	const isHome = pathname === "/";
	const [scrolled, setScrolled] = useState(false);
	const [sheetOpen, setSheetOpen] = useState(false);

	useEffect(() => {
		const handleScroll = (): void => {
			setScrolled(window.scrollY > 24);
		};
		handleScroll();
		window.addEventListener("scroll", handleScroll, { passive: true });
		return (): void => window.removeEventListener("scroll", handleScroll);
	}, []);

	const isLinkActive = (route: string): boolean => {
		if (route === "/") return pathname === "/";
		return pathname === route || pathname.startsWith(`${route}/`);
	};

	return (
		<header
			className={cn(
				"fixed left-0 right-0 top-0 z-40 transition-colors duration-200",
				scrolled || !isHome
					? "border-b border-white/10 bg-background/90 backdrop-blur-md"
					: "border-b border-transparent bg-gradient-to-b from-black/75 via-black/30 to-transparent"
			)}>
			<nav
				aria-label="Primary navigation"
				className={cn(
					"mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12",
					containerClassName
				)}>
				<Link href="/" className="flex items-center focus:outline-none">
					<Image
						src="/logo_dark.png"
						alt="RoboManipal"
						width={140}
						height={44}
						priority
						className="h-9 w-auto object-contain"
					/>
				</Link>

				<ul className="hidden items-center gap-7 md:flex">
					{navLinks.map((link) => {
						const active = isLinkActive(link.route);
						return (
							<li key={link.route}>
								<Link
									href={link.route}
									className={cn(
										"relative inline-flex py-1 font-mono text-[12px] uppercase tracking-[0.14em] transition-colors duration-150",
										active ? "text-white" : "text-white/65 hover:text-white"
									)}>
									{link.label}
									{active && (
										<span className="absolute inset-x-0 -bottom-[2px] h-[1.5px] bg-primary" />
									)}
								</Link>
							</li>
						);
					})}
					<li>
						<Link
							href="/#contact"
							className="inline-flex py-1 font-mono text-[12px] uppercase tracking-[0.14em] text-white/65 transition-colors duration-150 hover:text-white">
							Contact
						</Link>
					</li>
					<li>
						<CommandMenu />
					</li>
				</ul>

				<div className="flex items-center md:hidden">
					{mobileActions}
					<Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
						<SheetTrigger asChild>
							<button
								type="button"
								aria-label="Open navigation menu"
								className="inline-flex h-9 w-9 items-center justify-center rounded-sm text-white/85 transition-colors hover:text-white">
								<HiMenu className="h-6 w-6" />
							</button>
						</SheetTrigger>
						<SheetContent className="w-full border-white/10 bg-background sm:max-w-sm">
							<SheetHeader className="mt-4 text-left">
								<SheetTitle className="font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground">
									Menu
								</SheetTitle>
							</SheetHeader>
							<div className="mt-8 flex flex-col divide-y divide-white/10 border-y border-white/10">
								{navLinks.map((link) => {
									const active = isLinkActive(link.route);
									return (
										<Link
											href={link.route}
											key={link.route}
											onClick={(): void => setSheetOpen(false)}
											className={cn(
												"flex items-center justify-between py-3.5 font-mono text-xs uppercase tracking-[0.14em] transition-colors",
												active ? "text-primary" : "text-foreground/85 hover:text-white"
											)}>
											<span>{link.label}</span>
											{active && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
										</Link>
									);
								})}
								<Link
									href="/#contact"
									onClick={(): void => setSheetOpen(false)}
									className="py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-foreground/85 transition-colors hover:text-white">
									Contact
								</Link>
							</div>
							<div className="mt-6 flex flex-col gap-2.5">
								<Link
									href="/#about"
									onClick={(): void => setSheetOpen(false)}
									className="text-sm text-muted-foreground hover:text-foreground">
									About
								</Link>
								<Link
									href="/#sponsors"
									onClick={(): void => setSheetOpen(false)}
									className="text-sm text-muted-foreground hover:text-foreground">
									Sponsors
								</Link>
								<Link
									href="/#faq"
									onClick={(): void => setSheetOpen(false)}
									className="text-sm text-muted-foreground hover:text-foreground">
									FAQ
								</Link>
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</nav>
		</header>
	);
}
