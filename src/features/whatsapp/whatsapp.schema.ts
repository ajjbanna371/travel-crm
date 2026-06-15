import { z } from "zod";

export const connectWhatsappSchema = z.object({
  qrToken: z.string().trim().min(10).max(255)
});

export type ConnectWhatsappInput = z.infer<typeof connectWhatsappSchema>;
