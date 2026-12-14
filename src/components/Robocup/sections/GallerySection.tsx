"use client";

import Image from "next/image";
import React from "react";

import useRoboCupGallery from "@/lib/hooks/useRoboCupGallery";

export default function GallerySection(): React.JSX.Element {
	const gallery = useRoboCupGallery();

	if (gallery.length === 0) return <></>;

	return (
		<section className="space-y-6 border-b border-white/10 pb-14">
			<h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">Platform Snapshots</h2>

			<div className="grid gap-5 md:grid-cols-3">
				{gallery.map((item, idx) => (
					<figure key={item._id || idx} className="space-y-2">
						<div className="relative aspect-[4/5] w-full overflow-hidden rounded-sm border border-white/10 bg-[#050507]">
							<Image
								src={item.image}
								alt={item.title}
								fill
								className="object-cover object-top"
								sizes="(max-width: 768px) 100vw, 33vw"
							/>
						</div>
						<figcaption className="text-sm text-muted-foreground">
							<span className="font-medium text-foreground">{item.title}</span>
							{item.caption && item.caption.trim().toLowerCase() !== item.title.trim().toLowerCase()
								? ` — ${item.caption}`
								: ""}
						</figcaption>
					</figure>
				))}
			</div>
		</section>
	);
}
