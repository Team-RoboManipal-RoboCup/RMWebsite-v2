"use client";

import React, { useState } from "react";

import { Lightbox } from "@/components/ui/lightbox";
import useGallery from "@/lib/hooks/useGallery";
import { cn } from "@/lib/utils";

import GalleryImage from "./GalleryImage";

export function GalleryView(): React.JSX.Element {
	const gallery = useGallery();
	const [lightboxOpen, setLightboxOpen] = useState(false);
	const [currentIndex, setCurrentIndex] = useState(0);

	const handleImageClick = (index: number): void => {
		setCurrentIndex(index);
		setLightboxOpen(true);
	};

	const handleNext = (): void => {
		setCurrentIndex((prev) => (prev + 1 < gallery.length ? prev + 1 : prev));
	};

	const handlePrev = (): void => {
		setCurrentIndex((prev) => (prev - 1 >= 0 ? prev - 1 : prev));
	};

	const remainder = gallery.length % 3;
	const wideIndices = new Set<number>();
	if (gallery.length > 2) {
		if (remainder === 2) {
			wideIndices.add(0);
		} else if (remainder === 1) {
			wideIndices.add(0);
			wideIndices.add(3);
		}
	}

	return (
		<div className="mx-auto min-h-screen w-full max-w-7xl px-4 pb-24 pt-28 sm:px-8 lg:px-12">
			<div className="flex flex-col justify-between gap-2 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
				<div className="space-y-2">
					<h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">Gallery</h1>
					<p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
						Competition arenas, workshop builds, and field testing at MIT Manipal.
					</p>
				</div>
				{gallery.length > 0 && (
					<span className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
						{gallery.length} FRAMES
					</span>
				)}
			</div>

			<div className="mt-10">
				{gallery.length === 0 ? (
					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{Array.from({ length: 6 }).map((_, idx) => (
							<div
								key={idx}
								className="h-72 animate-pulse rounded-sm border border-white/10 bg-card/60"
							/>
						))}
					</div>
				) : (
					<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
						{gallery.map((item, idx) => {
							const isWide = wideIndices.has(idx);
							return (
								<button
									key={item._id || idx}
									type="button"
									onClick={(): void => handleImageClick(idx)}
									aria-label={`Open ${item.title} in lightbox`}
									className={cn(
										"block w-full cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary",
										isWide && "lg:col-span-2"
									)}>
									<GalleryImage item={item} eager={idx < 9} wide={isWide} />
								</button>
							);
						})}
					</div>
				)}
			</div>

			<Lightbox
				isOpen={lightboxOpen}
				items={gallery}
				currentIndex={currentIndex}
				onClose={(): void => setLightboxOpen(false)}
				onNext={handleNext}
				onPrev={handlePrev}
				onSelectIndex={(idx): void => setCurrentIndex(idx)}
			/>
		</div>
	);
}

export default GalleryView;
