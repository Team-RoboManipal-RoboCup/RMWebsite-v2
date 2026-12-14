"use client";

import Image from "next/image";
import React, { useState } from "react";

import { GalleryItem } from "@/lib/models";
import { cn } from "@/lib/utils";

interface GalleryImageProps {
	item: GalleryItem;
	eager?: boolean;
	wide?: boolean;
}

export default function GalleryImage({ item, eager = false, wide = false }: GalleryImageProps): React.JSX.Element {
	const [loading, setLoading] = useState(true);

	return (
		<div
			className={cn(
				"group relative flex w-full overflow-hidden rounded-sm border border-white/10 bg-[#050507] transition-colors hover:border-white/30",
				wide ? "h-64 sm:h-80" : "h-64 sm:h-80 lg:h-72"
			)}>
			<Image
				src={item.image as string}
				alt=""
				fill
				loading={eager ? "eager" : "lazy"}
				sizes={
					wide
						? "(max-width: 1024px) 100vw, 66vw"
						: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
				}
				className={cn(
					"object-cover object-top transition-transform duration-300 group-hover:scale-[1.02]",
					loading ? "animate-pulse bg-secondary" : ""
				)}
				onLoadingComplete={(): void => setLoading(false)}
			/>
			<div className="pointer-events-none absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-black/30 to-transparent p-4 opacity-100 transition-opacity duration-200 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
				<div className="text-left">
					<p className="text-sm font-medium text-white">{item.title}</p>
					{item.description && (
						<p className="mt-0.5 line-clamp-2 text-xs text-white/75">{item.description}</p>
					)}
				</div>
			</div>
		</div>
	);
}
