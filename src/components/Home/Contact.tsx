"use client";
import "react-toastify/dist/ReactToastify.css";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { BeatLoader } from "react-spinners";
import { Slide, toast, ToastContainer } from "react-toastify";

import { sendMessage } from "@/app/actions/sendMessage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type ContactFormType, ContactSchema } from "@/lib/contactSchema";

import SectionWrapper from "../wrappers/SectionWrapper";

function formatIndianPhone(raw: string | undefined): { display: string; href: string } | null {
	if (!raw) return null;
	const cleaned = raw.trim().replace(/\s+/g, "");
	if (!cleaned) return null;
	if (cleaned.startsWith("+")) {
		return { display: cleaned, href: `tel:${cleaned}` };
	}
	if (cleaned.startsWith("91") && cleaned.length > 10) {
		return { display: `+${cleaned}`, href: `tel:+${cleaned}` };
	}
	return { display: `+91 ${cleaned}`, href: `tel:+91${cleaned}` };
}

export function Contact(): React.JSX.Element {
	const [disabled, setDisabled] = useState(false);
	const [sent, setSent] = useState(false);
	const phone = formatIndianPhone(process.env.NEXT_PUBLIC_CONTACT_NUMBER);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<ContactFormType>({
		mode: "onChange",
		resolver: zodResolver(ContactSchema),
	});

	const onSubmit = async (data: ContactFormType): Promise<void> => {
		setDisabled(true);
		try {
			const response = await sendMessage(data);
			if (response.errors) {
				Object.entries(response.errors).forEach(([key, value]) => {
					toast.error(`${key}: ${value[0]}`);
				});
				return;
			}
			if (response.error) {
				toast.error(response.error);
				return;
			}
			setSent(true);
			reset();
		} catch {
			toast.error("Something went wrong while sending your message. Please try again.");
		} finally {
			setDisabled(false);
		}
	};

	const handleInputChange = (): void => {
		if (sent) setSent(false);
	};

	return (
		<>
			<ToastContainer
				transition={Slide}
				position="bottom-right"
				autoClose={5000}
				closeOnClick
				pauseOnFocusLoss
				theme="dark"
			/>
			<div className="space-y-10 border-t border-white/10 pt-10">
				<div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
					<h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Contact</h2>
					<p className="text-sm text-muted-foreground">
						Sponsorships, technical collaborations, and recruitment inquiries.
					</p>
				</div>

				<div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
					{/* eslint-disable-next-line @typescript-eslint/no-misused-promises */}
					<form onSubmit={handleSubmit(onSubmit)} className="space-y-5 lg:col-span-6">
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
								<Label
									htmlFor="first-name"
									className="font-mono text-xs uppercase text-muted-foreground">
									First name
								</Label>
								<Input
									id="first-name"
									autoComplete="given-name"
									className="mt-1.5 rounded-sm border-white/15 bg-card/50"
									{...register("firstName", { onChange: handleInputChange })}
									placeholder="First name"
								/>
								{errors.firstName?.message && (
									<p className="mt-1.5 text-xs text-red-400">{errors.firstName.message}</p>
								)}
							</div>
							<div>
								<Label
									htmlFor="last-name"
									className="font-mono text-xs uppercase text-muted-foreground">
									Last name
								</Label>
								<Input
									id="last-name"
									autoComplete="family-name"
									className="mt-1.5 rounded-sm border-white/15 bg-card/50"
									{...register("lastName", { onChange: handleInputChange })}
									placeholder="Last name"
								/>
								{errors.lastName?.message && (
									<p className="mt-1.5 text-xs text-red-400">{errors.lastName.message}</p>
								)}
							</div>
						</div>

						<div>
							<Label
								htmlFor="contact-email"
								className="font-mono text-xs uppercase text-muted-foreground">
								Email
							</Label>
							<Input
								id="contact-email"
								autoComplete="email"
								className="mt-1.5 rounded-sm border-white/15 bg-card/50"
								{...register("email", { onChange: handleInputChange })}
								type="email"
								placeholder="you@example.com"
							/>
							{errors.email?.message && (
								<p className="mt-1.5 text-xs text-red-400">{errors.email.message}</p>
							)}
						</div>

						<div>
							<Label
								htmlFor="contact-message"
								className="font-mono text-xs uppercase text-muted-foreground">
								Message
							</Label>
							<Textarea
								id="contact-message"
								{...register("message", { onChange: handleInputChange })}
								className="mt-1.5 min-h-[120px] rounded-sm border-white/15 bg-card/50"
								placeholder="Write your message..."
							/>
							{errors.message?.message && (
								<p className="mt-1.5 text-xs text-red-400">{errors.message.message}</p>
							)}
						</div>

						<input
							id="contact-website"
							type="text"
							tabIndex={-1}
							autoComplete="off"
							aria-hidden="true"
							className="hidden"
							{...register("website")}
						/>

						<Button
							disabled={disabled || sent}
							type="submit"
							className={`w-full rounded-sm transition-colors duration-150 disabled:cursor-not-allowed ${
								sent ? "bg-emerald-600 text-white hover:bg-emerald-600" : "bg-primary text-white"
							}`}>
							{disabled ? (
								<BeatLoader color="#ffffff" size={6} />
							) : sent ? (
								<span className="flex items-center justify-center gap-2">
									<CheckCircle className="h-4 w-4" />
									Message Sent
								</span>
							) : (
								"Send Message"
							)}
						</Button>
					</form>

					<div className="flex flex-col justify-between gap-6 lg:col-span-6">
						<dl className="divide-y divide-white/10 border-y border-white/10 text-sm">
							<div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
								<dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
									Email
								</dt>
								<dd>
									<Link
										href="mailto:team.robomanipal@gmail.com"
										className="font-mono text-foreground transition-colors hover:text-primary">
										team.robomanipal@gmail.com
									</Link>
								</dd>
							</div>
							{phone && (
								<div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
									<dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
										Phone
									</dt>
									<dd>
										<Link
											href={phone.href}
											className="font-mono text-foreground transition-colors hover:text-primary">
											{phone.display}
										</Link>
									</dd>
								</div>
							)}
							<div className="flex flex-wrap items-baseline justify-between gap-2 py-3.5">
								<dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
									Workshop
								</dt>
								<dd className="text-right text-foreground">MIT Campus, Manipal, Karnataka</dd>
							</div>
						</dl>

						<iframe
							title="Team RoboManipal Location"
							width="100%"
							height={260}
							className="block h-[260px] w-full rounded-sm border border-white/10 lg:h-full lg:min-h-[240px]"
							src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d970.5209751543517!2d74.79414489999999!3d13.3450569!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bbca58e304c36e7%3A0xd7655313d087ee45!2sTeam%20RoboManipal!5e0!3m2!1sen!2sin!4v1759239524707!5m2!1sen!2sin"
							style={{ border: 0 }}
							allowFullScreen
							loading="lazy"
							referrerPolicy="no-referrer-when-downgrade"
						/>
					</div>
				</div>
			</div>
		</>
	);
}

export default SectionWrapper(Contact, "Contact");
