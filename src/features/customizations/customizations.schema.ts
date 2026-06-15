import { z } from "zod";
import { CUSTOMIZATION_REQUEST_TYPES, CUSTOMIZATION_STATUSES } from "./customizations.constants";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const optionalString = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());
const optionalMoney = z.preprocess(emptyToUndefined, z.coerce.number().optional());
const jsonObject = z.preprocess((value) => {
  if (typeof value === "string") {
    try { return JSON.parse(value); } catch { return { text: value }; }
  }
  return value ?? {};
}, z.record(z.string(), z.unknown()).default({}));
const stringArray = z.preprocess((value) => Array.isArray(value) ? value : typeof value === "string" ? value.split(",").map((v) => v.trim()).filter(Boolean) : [], z.array(z.enum(CUSTOMIZATION_REQUEST_TYPES)).min(1));

export const submitPackageCustomizationSchema = z.object({
  packageSlug: z.string().min(1),
  name: z.string().trim().min(2).max(120),
  mobile: z.string().trim().min(7).max(20),
  whatsapp: optionalString(20),
  email: z.preprocess(emptyToUndefined, z.string().email().optional()),
  travelDate: optionalString(40),
  adults: z.coerce.number().int().positive().default(1),
  children: z.coerce.number().int().min(0).default(0),
  requestTypes: stringArray,
  requestDetails: jsonObject,
  extraActivityDetails: optionalString(1000),
  hotelUpgradePreference: optionalString(300),
  extraDayCount: z.preprocess(emptyToUndefined, z.coerce.number().int().min(0).max(30).optional()),
  vehicleTypePreference: optionalString(180),
  foodPreference: optionalString(500),
  addons: z.preprocess((value) => Array.isArray(value) ? value : typeof value === "string" ? value.split(",").filter(Boolean) : [], z.array(z.string()).default([])),
  tourType: optionalString(60),
  budget: z.preprocess(emptyToUndefined, z.coerce.number().min(0).optional()),
  customSuggestion: optionalString(1500),
  specialRequirements: optionalString(3000)
}).transform((data) => ({ ...data, whatsapp: data.whatsapp || data.mobile }));

export const customizationFiltersSchema = z.object({
  search: optionalString(120),
  status: z.preprocess(emptyToUndefined, z.enum(CUSTOMIZATION_STATUSES).optional()),
  requestType: optionalString(80),
  pendingOnly: z.preprocess((value) => value === "true" || value === "on", z.boolean().default(false)),
  travelFrom: optionalString(40),
  travelTo: optionalString(40),
  createdFrom: optionalString(40),
  createdTo: optionalString(40),
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).default(1)),
  pageSize: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(100).default(10))
});

export const approveCustomizationSchema = z.object({ customizationId: z.string().uuid(), adminResponse: optionalString(2000), priceChange: optionalMoney });
export const rejectCustomizationSchema = z.object({ customizationId: z.string().uuid(), adminResponse: z.string().trim().min(2).max(2000) });
export const modifyCustomizationSchema = z.object({ customizationId: z.string().uuid(), adminResponse: z.string().trim().min(2).max(2000), requestDetails: jsonObject, priceChange: optionalMoney });
export const updateCustomizationPriceSchema = z.object({ customizationId: z.string().uuid(), priceChange: z.coerce.number() });
export const sendCustomizationWhatsappSchema = z.object({ customizationId: z.string().uuid() });
export const exportCustomizationsSchema = customizationFiltersSchema;

export type SubmitPackageCustomizationInput = z.infer<typeof submitPackageCustomizationSchema>;
export type CustomizationFiltersInput = z.infer<typeof customizationFiltersSchema>;
