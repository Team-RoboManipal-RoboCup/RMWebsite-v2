import { FacebookIcon, InstagramIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { FaLinkedinIn, FaYoutube } from "react-icons/fa";

import { navLinks } from "@/lib/constants";

export default function Footer(): React.JSX.Element {
	return (
		<footer className="border-t border-white/10 bg-background py-14 text-sm">
			<div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
				<div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
					<div className="space-y-4 lg:col-span-2">
						<Link href="/" className="inline-flex items-center">
							<Image
								src="/logo_dark.png"
								alt="RoboManipal"
								width={140}
								height={40}
								className="h-9 w-auto object-contain"
							/>
						</Link>
						<p className="max-w-md leading-relaxed text-muted-foreground">
							Official student robotics team of MAHE, Manipal since 2010. Designing autonomous systems,
							custom actuators, and applied robotics research.
						</p>
					</div>

					<div>
						<h3 className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
							Pages
						</h3>
						<ul className="space-y-2.5 text-foreground/80">
							{navLinks.map((link) => (
								<li key={link.route}>
									<Link className="transition-colors hover:text-white" href={link.route}>
										{link.label}
									</Link>
								</li>
							))}
						</ul>
					</div>

					<div>
						<h3 className="mb-4 font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
							Home
						</h3>
						<ul className="space-y-2.5 text-foreground/80">
							<li>
								<Link className="transition-colors hover:text-white" href="/">
									Overview
								</Link>
							</li>
							<li>
								<Link className="transition-colors hover:text-white" href="/#about">
									About
								</Link>
							</li>
							<li>
								<Link className="transition-colors hover:text-white" href="/#sponsors">
									Sponsors
								</Link>
							</li>
							<li>
								<Link className="transition-colors hover:text-white" href="/#faq">
									FAQ
								</Link>
							</li>
							<li>
								<Link className="transition-colors hover:text-white" href="/#contact">
									Contact
								</Link>
							</li>
						</ul>
					</div>
				</div>

				<div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center">
					<p className="font-mono text-xs text-muted-foreground">
						© {new Date().getFullYear()} Team RoboManipal · MIT, MAHE Manipal
					</p>
					<div className="flex items-center gap-5">
						<Link
							href="https://www.facebook.com/RoboManipal/"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="RoboManipal on Facebook"
							className="text-muted-foreground transition-colors hover:text-white">
							<FacebookIcon className="h-4 w-4" />
						</Link>
						<Link
							href="https://www.linkedin.com/company/robomanipal/?originalSubdomain=in"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="RoboManipal on LinkedIn"
							className="text-muted-foreground transition-colors hover:text-white">
							<FaLinkedinIn className="h-4 w-4" />
						</Link>
						<Link
							href="https://www.instagram.com/team.robomanipal/"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="RoboManipal on Instagram"
							className="text-muted-foreground transition-colors hover:text-white">
							<InstagramIcon className="h-4 w-4" />
						</Link>
						<Link
							href="https://youtube.com/@RoboManipalTeam?feature=shared"
							target="_blank"
							rel="noopener noreferrer"
							aria-label="RoboManipal on YouTube"
							className="text-muted-foreground transition-colors hover:text-white">
							<FaYoutube className="h-4 w-4" />
						</Link>
					</div>
				</div>
			</div>
		</footer>
	);
}
