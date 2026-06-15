"use server";

import { revalidatePath } from "next/cache";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { uploadFile } from "@/lib/storage";
import { getUserPermissionKeys } from "@/features/permissions/permissions.service";
import { CUSTOMER_DOCUMENT_MAX_SIZE, CUSTOMER_DOCUMENT_TYPES } from "./customers.constants";
import { createCustomerSchema, customerFiltersSchema, deleteCustomerDocumentSchema, deleteCustomerSchema, updateCustomerSchema, uploadCustomerDocumentSchema } from "./customers.schema";
import { addCustomerDocument, createCustomer, deleteCustomerDocument, exportCustomers, softDeleteCustomer, updateCustomer } from "./customers.service";
import type { CustomerActionResult, CustomerContext } from "./customers.types";

async function getContext(permission: string): Promise<CustomerContext> {
  const tenant = await requireTenant();
  await requirePermission(permission);
  return {
    agencyId: tenant.agencyId,
    userId: tenant.userId,
    userRole: tenant.userRole,
    permissions: await getUserPermissionKeys(tenant.userId)
  };
}

function safeError<T = unknown>(error: unknown): CustomerActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function revalidateCustomers(customerId?: string) {
  revalidatePath("/agency/customers");
  if (customerId) {
    revalidatePath(`/agency/customers/${customerId}`);
    revalidatePath(`/agency/customers/${customerId}/edit`);
  }
  revalidatePath("/agency/dashboard");
}

export async function createCustomerAction(formData: FormData): Promise<CustomerActionResult<{ id: string }>> {
  try {
    const context = await getContext("customer.create");
    const parsed = createCustomerSchema.parse(values(formData, ["name", "mobile", "whatsapp", "email", "address", "city", "state", "country", "idProofUrl", "businessName", "partnerType", "preferredCommunication", "preferredVehicleType", "customerType", "leadSource", "status", "notes"]));
    const customer = await createCustomer(context, parsed);
    revalidateCustomers(customer.id);
    return { success: true, message: "Customer created.", data: { id: customer.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function updateCustomerAction(formData: FormData): Promise<CustomerActionResult<{ id: string }>> {
  try {
    const context = await getContext("customer.update");
    const parsed = updateCustomerSchema.parse(values(formData, ["id", "name", "mobile", "whatsapp", "email", "address", "city", "state", "country", "idProofUrl", "businessName", "partnerType", "preferredCommunication", "preferredVehicleType", "customerType", "leadSource", "status", "notes"]));
    await updateCustomer(context, parsed.id, parsed);
    revalidateCustomers(parsed.id);
    return { success: true, message: "Customer updated.", data: { id: parsed.id } };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteCustomerAction(formData: FormData): Promise<CustomerActionResult> {
  try {
    const context = await getContext("customer.delete");
    const parsed = deleteCustomerSchema.parse({ id: formData.get("id") });
    await softDeleteCustomer(context, parsed.id);
    revalidateCustomers(parsed.id);
    return { success: true, message: "Customer archived." };
  } catch (error) {
    return safeError(error);
  }
}

export async function uploadCustomerDocumentAction(formData: FormData): Promise<CustomerActionResult> {
  try {
    const context = await getContext("customer.update");
    const parsed = uploadCustomerDocumentSchema.parse({ customerId: formData.get("customerId"), title: formData.get("title") });
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) throw new Error("Select a document to upload.");
    if (file.size > CUSTOMER_DOCUMENT_MAX_SIZE) throw new Error("Document must be 5MB or smaller.");
    if (!CUSTOMER_DOCUMENT_TYPES.includes(file.type)) throw new Error("Only PDF, JPG, JPEG, PNG, and WEBP files are allowed.");
    const uploaded = await uploadFile(file, { folder: `customers/${parsed.customerId}` });
    await addCustomerDocument(context, { ...parsed, ...uploaded, fileType: uploaded.mimeType });
    revalidateCustomers(parsed.customerId);
    return { success: true, message: "Document uploaded." };
  } catch (error) {
    return safeError(error);
  }
}

export async function deleteCustomerDocumentAction(formData: FormData): Promise<CustomerActionResult> {
  try {
    const context = await getContext("customer.update");
    const parsed = deleteCustomerDocumentSchema.parse({ documentId: formData.get("documentId"), customerId: formData.get("customerId") });
    await deleteCustomerDocument(context, parsed.documentId);
    revalidateCustomers(parsed.customerId);
    return { success: true, message: "Document deleted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function exportCustomersAction(formData: FormData): Promise<CustomerActionResult<{ csv: string }>> {
  try {
    const context = await getContext("customer.export");
    const parsed = customerFiltersSchema.parse(values(formData, ["search", "status", "customerType", "leadSource", "city", "state", "country", "from", "to", "page", "pageSize", "sortBy", "sortDir"]));
    const csv = await exportCustomers(context, {
      ...parsed,
      status: parsed.status || undefined,
      customerType: parsed.customerType || undefined,
      leadSource: parsed.leadSource || undefined
    });
    revalidateCustomers();
    return { success: true, message: "Customers exported.", data: { csv } };
  } catch (error) {
    return safeError(error);
  }
}
