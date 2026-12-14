import { z } from "zod";
import { v } from "./messages";

export const contactSchema = z.object({
  name: z.string().trim().min(1, v.required).max(100, v.tooLong(100)),
  email: z.string().trim().min(1, v.required).max(254, v.tooLong(254)).pipe(z.email(v.email)),
  subject: z.string().trim().min(1, v.required).max(150, v.tooLong(150)),
  message: z.string().trim().min(10, v.tooShort(10)).max(5000, v.tooLong(5000)),
  // Honeypot: hidden from people, filled in by naive bots.
  website: z.string().max(0).optional().or(z.literal("")),
});

export type ContactInput = z.infer<typeof contactSchema>;
