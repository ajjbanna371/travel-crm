import { z } from "zod";

const bankText = z.string().trim().min(2, "This field is required.").max(255);

export const agencyBankAccountSchema = z.object({
  id: z.string().uuid().optional(),
  bankName: bankText,
  accountNumber: z.string().trim().min(4, "Account number is required.").max(255),
  ifscCode: z.string().trim().min(4, "IFSC code is required.").max(255),
  branchLocation: bankText
});

export type AgencyBankAccountInput = z.infer<typeof agencyBankAccountSchema>;
