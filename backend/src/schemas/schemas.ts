import { z } from "zod";

export const uuid = z.string().uuid();
export const companySchema = z.object({
  name: z.string().trim().min(1),
  industry: z.string().trim().optional().nullable(),
  website: z.string().trim().url().optional().nullable(),
});
export const contactSchema = z.object({
  company_id: uuid,
  first_name: z.string().trim().min(1),
  last_name: z.string().trim().min(1),
  email: z.string().trim().email(),
  phone: z.string().trim().optional().nullable(),
});
export const dealSchema = z.object({
  company_id: uuid,
  contact_id: uuid,
  title: z.string().trim().min(1),
  value: z.number().min(0),
  stage: z.enum(["lead", "qualified", "proposal", "won", "lost"]).optional(),
  expected_close_date: z.string().date().optional().nullable(),
});
export const stageSchema = z.object({ stage: z.enum(["lead", "qualified", "proposal", "won", "lost"]) });
export const activitySchema = z.object({
  type: z.enum(["call", "email", "meeting", "note"]),
  description: z.string().trim().min(1),
});
