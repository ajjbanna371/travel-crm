export type AgencyProfileSnapshot = {
  logoUrl?: string | null;
  businessEmail?: string | null;
  businessPhone?: string | null;
  websiteUrl?: string | null;
  whatsappNumber?: string | null;
  gstNumber?: string | null;
  panNumber?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
};

export const AGENCY_PROFILE_REQUIRED_FIELDS: Array<{ key: keyof AgencyProfileSnapshot; label: string }> = [
  { key: "logoUrl", label: "Agency logo" },
  { key: "businessEmail", label: "Business email" },
  { key: "businessPhone", label: "Business phone" },
  { key: "websiteUrl", label: "Website URL" },
  { key: "whatsappNumber", label: "WhatsApp number" },
  { key: "gstNumber", label: "GST number" },
  { key: "panNumber", label: "Company PAN" },
  { key: "address", label: "Office address" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" }
];

export function getAgencyProfileCompletion(agency: AgencyProfileSnapshot) {
  const missingFields = AGENCY_PROFILE_REQUIRED_FIELDS.filter(({ key }) => !String(agency[key] ?? "").trim());
  return {
    isComplete: missingFields.length === 0,
    missingFields
  };
}
