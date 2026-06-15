"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { approveExpense, rejectExpense } from "./expenses.service";
import type { BookingContext } from "@/features/bookings/bookings.types";

const approveExpenseSchema = z.object({ expenseId: z.string().uuid() });
const rejectExpenseSchema = z.object({
  expenseId: z.string().uuid(),
  reason: z.preprocess((value) => value === "" ? undefined : value, z.string().trim().max(255).optional())
});

async function context(permission: string): Promise<BookingContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return { agencyId: tenant.agencyId, userId: tenant.userId, userRole: tenant.userRole, permissions: await getUserPermissionKeys(tenant.userId) };
}

function revalidate(expenseId?: string) {
  revalidatePath("/agency/expenses");
  revalidatePath("/agency/dashboard");
  if (expenseId) revalidatePath(`/agency/expenses?expense=${expenseId}`);
}

export async function approveExpenseAction(formData: FormData) {
  try {
    const ctx = await context("expense.approve");
    const parsed = approveExpenseSchema.parse({ expenseId: formData.get("expenseId") });
    await approveExpense(ctx, parsed.expenseId);
    revalidate(parsed.expenseId);
    return { success: true, message: "Expense approved." };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
  }
}

export async function rejectExpenseAction(formData: FormData) {
  try {
    const ctx = await context("expense.reject");
    const parsed = rejectExpenseSchema.parse({ expenseId: formData.get("expenseId"), reason: formData.get("reason") || undefined });
    await rejectExpense(ctx, parsed.expenseId, parsed.reason);
    revalidate(parsed.expenseId);
    return { success: true, message: "Expense rejected." };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
  }
}
