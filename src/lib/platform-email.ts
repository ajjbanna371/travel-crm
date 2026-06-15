import { sendGmailSmtp } from "@/features/gmail/gmail.smtp";

type PlatformEmailInput = {
  to: string;
  subject: string;
  body: string;
};

export type PlatformEmailResult =
  | { status: "sent"; messageId: string }
  | { status: "skipped"; reason: string }
  | { status: "failed"; error: string };

export async function sendPlatformEmail(input: PlatformEmailInput): Promise<PlatformEmailResult> {
  const host = process.env.PLATFORM_SMTP_HOST || process.env.SMTP_HOST;
  const port = Number(process.env.PLATFORM_SMTP_PORT || process.env.SMTP_PORT || 587);
  const username = process.env.PLATFORM_SMTP_USER || process.env.SMTP_USER;
  const password = process.env.PLATFORM_SMTP_PASSWORD || process.env.SMTP_PASSWORD;
  const fromEmail = process.env.PLATFORM_EMAIL_FROM || process.env.SMTP_FROM || username;
  const fromName = process.env.PLATFORM_EMAIL_FROM_NAME || "TravelCRM";

  if (!host || !username || !password || !fromEmail) {
    return { status: "skipped", reason: "Platform SMTP is not configured." };
  }

  try {
    const result = await sendGmailSmtp({
      host,
      port,
      username,
      password,
      fromName,
      fromEmail,
      to: [input.to],
      subject: input.subject,
      body: input.body
    });
    return { status: "sent", messageId: result.messageId };
  } catch (error) {
    return { status: "failed", error: error instanceof Error ? error.message : "SMTP send failed." };
  }
}
