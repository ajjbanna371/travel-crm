import { z } from "zod";

const optionalEmailList = z
  .string()
  .trim()
  .optional()
  .or(z.literal(""))
  .refine((value) => {
    if (!value) return true;
    return value.split(",").every((item) => z.email().safeParse(item.trim()).success);
  }, "Use comma-separated valid email addresses.");

export const gmailConnectionSchema = z.object({
  senderName: z.string().trim().min(2, "Sender name is required.").max(120),
  senderEmail: z.email("Enter a valid Gmail address.").toLowerCase(),
  appPassword: z.string().trim().min(8, "Gmail app password is required.").transform((value) => value.replace(/\s/g, "")),
  smtpHost: z.string().trim().min(3).default("smtp.gmail.com"),
  smtpPort: z.coerce.number().int().min(1).max(65535).default(587)
});

export const sendGmailSchema = z.object({
  toEmail: z.email("Enter a valid recipient email.").toLowerCase(),
  cc: optionalEmailList,
  bcc: optionalEmailList,
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  body: z.string().trim().min(2, "Email body is required.").max(10000),
  templateId: z.string().uuid().optional().or(z.literal(""))
});

export const sendBulkGmailSchema = sendGmailSchema
  .omit({ toEmail: true })
  .extend({
    recipientEmails: z
      .string()
      .trim()
      .min(1, "Select at least one recipient.")
      .transform((value) => [...new Set(value.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean))])
      .pipe(z.array(z.email("Select valid recipient emails.")).min(1, "Select at least one recipient.").max(100, "Bulk email is limited to 100 recipients at a time."))
  });

export const gmailTemplateSchema = z.object({
  name: z.string().trim().min(2, "Template name is required.").max(120),
  subject: z.string().trim().min(2, "Subject is required.").max(180),
  body: z.string().trim().min(2, "Template body is required.").max(10000)
});

export const deleteGmailTemplateSchema = z.object({
  templateId: z.string().uuid()
});

export type GmailConnectionInput = z.infer<typeof gmailConnectionSchema>;
export type SendGmailInput = z.infer<typeof sendGmailSchema>;
export type SendBulkGmailInput = z.infer<typeof sendBulkGmailSchema>;
export type GmailTemplateInput = z.infer<typeof gmailTemplateSchema>;
