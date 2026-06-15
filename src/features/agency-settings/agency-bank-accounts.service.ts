import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { agencyBankAccounts } from "@/db/schema";

export async function getAgencyBankAccounts(agencyId: string) {
  try {
    return await db
      .select({
        id: agencyBankAccounts.id,
        bankName: agencyBankAccounts.bankName,
        accountNumber: agencyBankAccounts.accountNumber,
        ifscCode: agencyBankAccounts.ifscCode,
        branchLocation: agencyBankAccounts.branchLocation,
        createdAt: agencyBankAccounts.createdAt,
        updatedAt: agencyBankAccounts.updatedAt
      })
      .from(agencyBankAccounts)
      .where(and(eq(agencyBankAccounts.agencyId, agencyId), isNull(agencyBankAccounts.deletedAt)))
      .orderBy(desc(agencyBankAccounts.createdAt));
  } catch {
    return [];
  }
}
