"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useRef } from "react";

import { GalleryItem } from "@/lib/models";
import { cn } from "@/lib/utils";

import { Button } from "./button";

interface LightboxProps {
	isOpen: boolean;
	items: GalleryItem[];
	currentIndex: number;
	onClose: () => void;
	onNext: () => void;
	onPrev: () => void;
	onSelectIndex?: (index: number) => void;
}

export function Lightbox({
	isOpen,
	items,
	currentIndex,
	onClose,
	onNext,
	onPrev,
	onSelectIndex,
}: LightboxProps): React.ReactElement | null {
	const activeThumbRef = useRef<HTMLButtonElement>(null);

	useEffect(() => {
		if (!isOpen) return;
		const handleKeyDown = (e: KeyboardEvent): void => {
			if (e.key === "Escape") onClose();
			if (e.key === "ArrowRight") onNext();
			if (e.key === "ArrowLeft") onPrev();
		};
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", handleKeyDown);
		return (): void => {
			document.body.style.overflow = prevOverflow;
			window.removeEventListener("keydown", handleKeyDown);
		};
	}, [isOpen, onClose, onNext, onPrev]);

	useEffect(() => {
		if (!isOpen) return;
		activeThumbRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
	}, [isOpen, currentIndex]);

	if (!isOpen || !items[currentIndex]) return null;

	const currentItem = items[currentIndex];

	return (
		<div
			className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 p-3 backdrop-blur-sm sm:p-5"
			onClick={onClose}
			role="dialog"
			aria-modal="true"
			aria-label="Image lightbox">
			<div
				className="flex items-center justify-between border-b border-white/10 pb-3 text-white"
				onClick={(e): void => e.stopPropagation()}>
				<div className="min-w-0 pr-4">
					<p className="truncate text-sm font-semibold sm:text-base">{currentItem.title}</p>
					{currentItem.description && (
						<p className="truncate text-xs text-white/65">{currentItem.description}</p>
					)}
				</div>
				<div className="flex shrink-0 items-center gap-4">
					<span className="font-mono text-xs tabular-nums text-white/65">
						{currentIndex + 1} / {items.length}
					</span>
					<button
						type="button"
						onClick={onClose}
						className="rounded-sm border border-white/15 p-1.5 text-white transition-colors hover:bg-white/15"
						aria-label="Close lightbox">
						<X className="h-5 w-5" />
					</button>
				</div>
			</div>

			<div
				className="relative my-3 flex flex-1 items-center justify-center overflow-hidden"
				onClick={(e): void => e.stopPropagation()}>
				<Image
					src={currentItem.image as string}
					alt={currentItem.title}
					fill
					className="object-contain"
					sizes="(max-width: 768px) 95vw, 88vw"
					priority
				/>

				{items.length > 1 && (
					<>
						<Button
							onClick={(e): void => {
								e.stopPropagation();
								onPrev();
							}}
							variant="ghost"
							size="icon"
							className={cn(
								"absolute left-2 top-1/2 -translate-y-1/2 rounded-sm border border-white/15 bg-black/75 text-white hover:bg-primary",
								currentIndex === 0 && "cursor-not-allowed opacity-35"
							)}
							disabled={currentIndex === 0}
							aria-label="Previous image">
							<ChevronLeft className="h-5 w-5" />
						</Button>
						<Button
							onClick={(e): void => {
								e.stopPropagation();
								onNext();
							}}
							variant="ghost"
							size="icon"
							className={cn(
								"absolute right-2 top-1/2 -translate-y-1/2 rounded-sm border border-white/15 bg-black/75 text-white hover:bg-primary",
								currentIndex === items.length - 1 && "cursor-not-allowed opacity-35"
							)}
							disabled={currentIndex === items.length - 1}
							aria-label="Next image">
							<ChevronRight className="h-5 w-5" />
						</Button>
					</>
				)}
			</div>

			{items.length > 1 && onSelectIndex && (
				<div
					className="flex gap-2 overflow-x-auto border-t border-white/10 px-6 pt-3 scrollbar-hide [mask-image:linear-gradient(to_right,transparent,black_24px,black_calc(100%-24px),transparent)]"
					onClick={(e): void => e.stopPropagation()}>
					{items.map((thumb, idx) => {
						const active = idx === currentIndex;
						return (
							<button
								key={thumb._id || idx}
								ref={active ? activeThumbRef : undefined}
								type="button"
								onClick={(): void => onSelectIndex(idx)}
								aria-label={`Jump to ${thumb.title}`}
								className={cn(
									"relative h-12 w-16 shrink-0 overflow-hidden rounded-sm border transition-all",
									active
										? "border-primary opacity-100"
										: "border-white/15 opacity-50 hover:opacity-85"
								)}>
								<Image src={thumb.image as string} alt="" fill sizes="64px" className="object-cover" />
							</button>
						);
					})}
				</div>
			)}
		</div>
	);
}
