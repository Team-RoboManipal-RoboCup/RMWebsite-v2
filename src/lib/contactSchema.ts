import { z } from "zod";

export const ContactSchema = z.object({
	firstName: z.string().trim().min(3).max(50),
	lastName: z.string().trim().min(3).max(50),
	email: z.string().trim().email().max(254),
	message: z.string().trim().min(10).max(500),
	website: z.string().max(200).optional(),
});

export type ContactFormType = z.infer<typeof ContactSchema>;
