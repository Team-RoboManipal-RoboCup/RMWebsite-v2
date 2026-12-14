import { z } from "zod";

export const ContactSchema = z.object({
	firstName: z
		.string()
		.trim()
		.min(3, "First name must be at least 3 characters.")
		.max(50, "First name cannot exceed 50 characters."),
	lastName: z
		.string()
		.trim()
		.min(3, "Last name must be at least 3 characters.")
		.max(50, "Last name cannot exceed 50 characters."),
	email: z.string().trim().email("Please enter a valid email address.").max(254),
	message: z
		.string()
		.trim()
		.min(10, "Message must be at least 10 characters.")
		.max(500, "Message cannot exceed 500 characters."),
	website: z.string().max(200).optional(),
});

export type ContactFormType = z.infer<typeof ContactSchema>;
