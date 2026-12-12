import { z } from "zod";

export const createRequestSchema = z.object({
  clientName: z.string().trim().min(2).max(120),
  clientEmail: z.string().trim().email().max(180),
  clientPhone: z.string().trim().max(30).optional().or(z.literal("")),
  title: z.string().trim().min(2).max(160),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
  reminderIntervalHours: z.coerce.number().int().min(12).max(336).default(48),
  singleUse: z.boolean().default(false),
  items: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(150),
        instructions: z.string().trim().max(500).optional().or(z.literal("")),
        isRequired: z.boolean().default(true),
      })
    )
    .min(1)
    .max(30),
});

export const reviewItemSchema = z.object({
  itemId: z.string().uuid(),
  decision: z.enum(["approved", "rejected", "correction_requested"]),
  reason: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const createTemplateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  industry: z.string().trim().min(2).max(60).default("general"),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(150),
        instructions: z.string().trim().max(500).optional().or(z.literal("")),
        isRequired: z.boolean().default(true),
      })
    )
    .min(1)
    .max(30),
});

export const contactFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(2000),
});
