"use server";

import { headers } from "next/headers";
import nodemailer from "nodemailer";

import { type ContactFormType, ContactSchema } from "@/lib/contactSchema";
import { escapeHtml, stripControlChars } from "@/lib/security";

interface ResponseSchema {
	errors?: Record<string, string[]>;
	error?: string;
}

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateLimitStore = new Map<string, number[]>();

function isRateLimited(clientKey: string): boolean {
	const now = Date.now();
	if (rateLimitStore.size > 1000) {
		for (const [key, timestamps] of rateLimitStore.entries()) {
			const recent = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
			if (recent.length === 0) {
				rateLimitStore.delete(key);
			} else {
				rateLimitStore.set(key, recent);
			}
		}
	}

	const existing = rateLimitStore.get(clientKey) ?? [];
	const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
	if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
		rateLimitStore.set(clientKey, recent);
		return true;
	}

	recent.push(now);
	rateLimitStore.set(clientKey, recent);
	return false;
}

function getClientIp(): string {
	const headerList = headers();
	const forwardedFor = headerList.get("x-forwarded-for");
	if (forwardedFor) {
		const firstIp = forwardedFor.split(",")[0]?.trim();
		if (firstIp) return firstIp;
	}
	const realIp = headerList.get("x-real-ip")?.trim();
	return realIp && realIp.length > 0 ? realIp : "unknown";
}

export async function sendMessage(data: ContactFormType): Promise<ResponseSchema> {
	const validatedData = ContactSchema.safeParse(data);
	if (!validatedData.success) {
		return {
			errors: validatedData.error.flatten().fieldErrors,
		};
	}

	const { website } = validatedData.data;
	if (website && website.trim().length > 0) {
		// Honeypot triggered: silently accept without hitting external providers
		return {};
	}

	const clientIp = getClientIp();
	if (isRateLimited(clientIp)) {
		return {
			error: "Too many messages sent. Please wait a few minutes before trying again.",
		};
	}

	const firstName = stripControlChars(validatedData.data.firstName);
	const lastName = stripControlChars(validatedData.data.lastName);
	const email = stripControlChars(validatedData.data.email);
	const message = validatedData.data.message.trim();

	const discordWebhook = process.env.DISCORD_WEBHOOK_URL ?? "";
	const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";

	let discordSent = false;
	let emailSent = false;

	if (discordWebhook.startsWith("https://")) {
		const embed = {
			title: "New Message!",
			description: message,
			fields: [
				{
					name: "Name",
					value: `${firstName} ${lastName}`,
					inline: true,
				},
				{
					name: "Email",
					value: email,
					inline: true,
				},
			],
			color: 0x5865f2,
			timestamp: new Date().toISOString(),
			...(baseUrl.startsWith("http")
				? {
						thumbnail: {
							url: `${baseUrl}/logo.png`,
						},
						url: baseUrl,
				  }
				: {}),
		};

		try {
			const res = await fetch(discordWebhook, {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ embeds: [embed] }),
				signal: AbortSignal.timeout(8000),
				redirect: "error",
			});
			discordSent = res.ok;
			if (!res.ok) {
				console.error(`Discord webhook failed with status ${res.status}`);
			}
		} catch (err) {
			console.error("Failed to send Discord notification:", err);
		}
	}

	try {
		const smtpHost = process.env.SMTP_HOST;
		const smtpPort = Number(process.env.SMTP_PORT ?? "465");
		const smtpUser = process.env.SMTP_USER;
		const smtpPass = process.env.SMTP_PASS;
		const emailTo = process.env.EMAIL_TO;

		if (smtpHost && smtpUser && smtpPass && emailTo) {
			const transporter = nodemailer.createTransport({
				host: smtpHost,
				port: smtpPort,
				secure: smtpPort === 465,
				requireTLS: smtpPort !== 465,
				connectionTimeout: 8000,
				greetingTimeout: 8000,
				socketTimeout: 10000,
				auth: {
					user: smtpUser,
					pass: smtpPass,
				},
			});

			const safeHtmlFirstName = escapeHtml(firstName);
			const safeHtmlLastName = escapeHtml(lastName);
			const safeHtmlEmail = escapeHtml(email);
			const safeHtmlMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");
			const safeHtmlBaseUrl = escapeHtml(baseUrl);
			const logoImgHtml = baseUrl.startsWith("http")
				? `<img src="${safeHtmlBaseUrl}/logo.png" alt="RoboManipal" width="80" height="80" />`
				: "";

			await transporter.sendMail({
				from: `"RoboManipal Contact Form" <${smtpUser}>`,
				to: emailTo,
				replyTo: email,
				subject: `New Contact Form Message from ${firstName} ${lastName}`,
				text: `Name: ${firstName} ${lastName}\nEmail: ${email}\n\nMessage:\n${message}`,
				html: `
					<div style="font-family: Arial, sans-serif;">
						${logoImgHtml}
						<h2>New Contact Form Submission</h2>
						<p><strong>Name:</strong> ${safeHtmlFirstName} ${safeHtmlLastName}</p>
						<p><strong>Email:</strong> <a href="mailto:${safeHtmlEmail}">${safeHtmlEmail}</a></p>
						<hr />
						<p><strong>Message:</strong></p>
						<p>${safeHtmlMessage}</p>
					</div>
				`,
			});
			emailSent = true;
		}
	} catch (err) {
		console.error("Failed to send email:", err);
	}

	if (!discordSent && !emailSent) {
		return {
			error: "Unable to send your message right now. Please try emailing us directly.",
		};
	}

	return {};
}
