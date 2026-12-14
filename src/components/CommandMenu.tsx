"use client";

import { ArrowUpRight, Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface CommandItem {
	id: string;
	label: string;
	group: "Pages" | "Subsystems" | "Platforms & Docs";
	meta: string;
	href: string;
	external?: boolean;
}

const COMMAND_ITEMS: CommandItem[] = [
	{ id: "home", label: "Overview", group: "Pages", meta: "/", href: "/" },
	{ id: "team", label: "Team & Alumni Directory", group: "Pages", meta: "/team", href: "/team" },
	{
		id: "achievements",
		label: "Achievements & Honors",
		group: "Pages",
		meta: "/achievements",
		href: "/achievements",
	},
	{ id: "competitions", label: "Competitions & KARMA", group: "Pages", meta: "/competitions", href: "/competitions" },
	{ id: "research", label: "Research, Papers & Patents", group: "Pages", meta: "/research", href: "/research" },
	{ id: "gallery", label: "Gallery Archive", group: "Pages", meta: "/gallery", href: "/gallery" },
	{ id: "contact", label: "Contact RoboManipal", group: "Pages", meta: "/#contact", href: "/#contact" },

	{
		id: "sub-coding",
		label: "Coding Subsystem",
		group: "Subsystems",
		meta: "ROS 2 · Vision · Autonomy",
		href: "/team?subsystem=coding",
	},
	{
		id: "sub-electronics",
		label: "Electronics Subsystem",
		group: "Subsystems",
		meta: "PCBs · Motor Drivers · DAQ",
		href: "/team?subsystem=electronics",
	},
	{
		id: "sub-mechanical",
		label: "Mechanical Subsystem",
		group: "Subsystems",
		meta: "CAD · Actuators · Gearboxes",
		href: "/team?subsystem=mechanical",
	},
	{
		id: "sub-research",
		label: "Research (ARR)",
		group: "Subsystems",
		meta: "Manipulation · Field Robotics",
		href: "/team?subsystem=research",
	},
	{
		id: "sub-simulation",
		label: "Simulation Subsystem (2023–24 Alumni)",
		group: "Subsystems",
		meta: "Digital Twins · Physics",
		href: "/team?mode=alumni&year=2023&subsystem=simulation",
	},
	{
		id: "sub-management",
		label: "Management Subsystem",
		group: "Subsystems",
		meta: "Operations · Partnerships",
		href: "/team?subsystem=management",
	},

	{
		id: "karma",
		label: "KARMA 6-DOF Mobile Manipulator",
		group: "Platforms & Docs",
		meta: "Interactive CAD & Specs",
		href: "/competitions#karma-inspector",
	},
	{
		id: "tdp-2026",
		label: "RoboCup@Work TDP 2026",
		group: "Platforms & Docs",
		meta: "PDF Document",
		href: "/RoboCup-TDP-2026.pdf",
		external: true,
	},
	{
		id: "tdp-2025",
		label: "RoboCup@Work TDP 2025",
		group: "Platforms & Docs",
		meta: "PDF Document",
		href: "/RoboCup-TDP-2025.pdf",
		external: true,
	},
];

export default function CommandMenu(): React.JSX.Element {
	const [open, setOpen] = useState(false);
	const [query, setQuery] = useState("");
	const [activeIndex, setActiveIndex] = useState(0);
	const inputRef = useRef<HTMLInputElement>(null);
	const router = useRouter();

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		if (!q) return COMMAND_ITEMS;
		return COMMAND_ITEMS.filter(
			(item) =>
				item.label.toLowerCase().includes(q) ||
				item.group.toLowerCase().includes(q) ||
				item.meta.toLowerCase().includes(q)
		);
	}, [query]);

	useEffect(() => {
		const onKeyDown = (e: KeyboardEvent): void => {
			if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
				e.preventDefault();
				setOpen((prev) => !prev);
			}
		};
		window.addEventListener("keydown", onKeyDown);
		return (): void => window.removeEventListener("keydown", onKeyDown);
	}, []);

	useEffect(() => {
		if (!open) {
			setQuery("");
			setActiveIndex(0);
			return;
		}
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		setTimeout(() => inputRef.current?.focus(), 10);
		return (): void => {
			document.body.style.overflow = prevOverflow;
		};
	}, [open]);

	useEffect(() => {
		setActiveIndex(0);
	}, [query]);

	const executeItem = (item: CommandItem): void => {
		setOpen(false);
		if (item.external) {
			window.open(item.href, "_blank", "noopener,noreferrer");
			return;
		}
		router.push(item.href);
	};

	const handleModalKeyDown = (e: React.KeyboardEvent<HTMLDivElement>): void => {
		if (e.key === "Escape") {
			e.preventDefault();
			setOpen(false);
			return;
		}
		if (e.key === "ArrowDown") {
			e.preventDefault();
			setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
			return;
		}
		if (e.key === "ArrowUp") {
			e.preventDefault();
			setActiveIndex((prev) => (filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0));
			return;
		}
		if (e.key === "Enter" && filtered[activeIndex]) {
			e.preventDefault();
			executeItem(filtered[activeIndex]);
		}
	};

	return (
		<>
			<button
				type="button"
				onClick={(): void => setOpen(true)}
				aria-label="Open quick navigation palette"
				className="hidden items-center gap-2 border border-white/15 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-white/65 transition-colors hover:border-white/35 hover:text-white lg:inline-flex">
				<Search className="h-3 w-3" />
				<span>Jump</span>
				<kbd className="border-l border-white/15 pl-2 text-[10px] text-white/45">⌘K</kbd>
			</button>

			{open && (
				<div
					className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-[12vh] backdrop-blur-sm"
					onClick={(): void => setOpen(false)}
					role="dialog"
					aria-modal="true"
					aria-label="Quick navigation">
					<div
						className="w-full max-w-xl overflow-hidden rounded-sm border border-white/15 bg-[#0b0b0e] shadow-2xl"
						onClick={(e): void => e.stopPropagation()}
						onKeyDown={handleModalKeyDown}>
						<div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
							<Search className="h-4 w-4 shrink-0 text-muted-foreground" />
							<input
								id="command-palette-search"
								ref={inputRef}
								type="text"
								value={query}
								onChange={(e): void => setQuery(e.target.value)}
								placeholder="Jump to page, subsystem, robot, or TDP..."
								className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
							/>
							<button
								type="button"
								onClick={(): void => setOpen(false)}
								aria-label="Close palette"
								className="rounded-sm p-1 text-muted-foreground transition-colors hover:bg-white/10 hover:text-white">
								<X className="h-4 w-4" />
							</button>
						</div>

						<div className="max-h-[55vh] overflow-y-auto py-2">
							{filtered.length === 0 ? (
								<p className="px-4 py-8 text-center font-mono text-xs uppercase tracking-wider text-muted-foreground">
									No matching destinations
								</p>
							) : (
								filtered.map((item, idx) => {
									const isActive = idx === activeIndex;
									return (
										<button
											key={item.id}
											type="button"
											onMouseEnter={(): void => setActiveIndex(idx)}
											onClick={(): void => executeItem(item)}
											className={cn(
												"flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left transition-colors",
												isActive
													? "bg-primary/15 text-white"
													: "text-foreground/85 hover:bg-white/5"
											)}>
											<div className="min-w-0">
												<span className="font-mono text-[10px] uppercase tracking-wider text-primary">
													{item.group}
												</span>
												<p className="truncate text-sm font-medium">{item.label}</p>
											</div>
											<div className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-muted-foreground">
												<span className="hidden sm:inline">{item.meta}</span>
												<ArrowUpRight className="h-3.5 w-3.5" />
											</div>
										</button>
									);
								})
							)}
						</div>

						<div className="flex items-center justify-between border-t border-white/10 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
							<span>↑↓ Navigate · ↵ Open</span>
							<span>Esc Close</span>
						</div>
					</div>
				</div>
			)}
		</>
	);
}
