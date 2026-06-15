import { z } from "zod";
import { FASTAG_PAYMENT_MODES } from "./fastag.constants";

const emptyToUndefined = (value: unknown) => value === "" || value === null ? undefined : value;
const uuid = z.string().uuid();
const optionalText = (max: number) => z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

export const fastagFiltersSchema = z.object({
  search: optionalText(120),
  active: z.preprocess(emptyToUndefined, z.enum(["true", "false"]).optional()),
  accountId: z.preprocess(emptyToUndefined, uuid.optional()),
  from: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  to: z.preprocess(emptyToUndefined, z.coerce.date().optional())
});

export const createFastagAccountSchema = z.object({
  vehicleId: uuid,
  fastagId: z.string().trim().min(2).max(120),
  provider: z.string().trim().min(2).max(120),
  currentBalance: z.coerce.number().min(0).default(0),
  isActive: z.coerce.boolean().default(true)
});

export const createFastagAccountByVehicleNumberSchema = createFastagAccountSchema
  .omit({ vehicleId: true })
  .extend({ vehicleNumber: z.string().trim().min(3).max(40) });

export const updateFastagAccountSchema = createFastagAccountSchema.extend({
  id: uuid
});

export const fastagAccountIdSchema = z.object({
  id: uuid
});

export const createFastagTransactionSchema = z.object({
  fastagAccountId: uuid,
  amount: z.coerce.number().positive(),
  tollPlaza: z.string().trim().min(2).max(180),
  transactionDate: z.coerce.date(),
  paymentMode: z.enum(FASTAG_PAYMENT_MODES).default("FASTAG_DEDUCTION"),
  providerTransactionId: optionalText(120),
  driverName: optionalText(120),
  notes: optionalText(255)
});

export const requestFastagOtpSchema = z.object({
  vehicleNumber: z.string().trim().min(3).max(40)
});

export const verifyFastagOtpSchema = requestFastagOtpSchema.extend({
  requestId: z.string().trim().min(2).max(255),
  otp: z.string().trim().min(4).max(12),
  from: z.preprocess(emptyToUndefined, z.coerce.date().optional()),
  to: z.preprocess(emptyToUndefined, z.coerce.date().optional())
});

export type CreateFastagAccountInput = z.infer<typeof createFastagAccountSchema>;
export type CreateFastagAccountByVehicleNumberInput = z.infer<typeof createFastagAccountByVehicleNumberSchema>;
export type UpdateFastagAccountInput = z.infer<typeof updateFastagAccountSchema>;
export type CreateFastagTransactionInput = z.infer<typeof createFastagTransactionSchema>;
export type FastagFiltersInput = z.infer<typeof fastagFiltersSchema>;
export type RequestFastagOtpInput = z.infer<typeof requestFastagOtpSchema>;
export type VerifyFastagOtpInput = z.infer<typeof verifyFastagOtpSchema>;
