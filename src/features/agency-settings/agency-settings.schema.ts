import { z } from "zod";

const requiredText = (label: string, max = 255) => z.string().trim().min(1, `${label} is required.`).max(max);
const phoneSchema = (label: string) => requiredText(label, 20);

export const agencySettingsSchema = z.object({
  name: z.string().trim().min(2, "Agency name is required."),
  ownerName: requiredText("Owner name"),
  ownerEmail: z.string().trim().email("Owner email is required."),
  ownerPhone: phoneSchema("Owner phone"),
  businessEmail: z.string().trim().email("Business email is required."),
  businessPhone: phoneSchema("Business phone"),
  websiteUrl: z.string().trim().url("Enter a valid website URL."),
  whatsappNumber: phoneSchema("WhatsApp number"),
  gstNumber: requiredText("GST number"),
  panNumber: requiredText("Company PAN"),
  address: requiredText("Office address"),
  city: requiredText("City"),
  state: requiredText("State"),
  country: requiredText("Country")
});

export type AgencySettingsInput = z.infer<typeof agencySettingsSchema>;
