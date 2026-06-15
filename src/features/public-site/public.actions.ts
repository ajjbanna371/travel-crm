"use server";

import { revalidatePath } from "next/cache";
import { bookingInquirySchema, contactInquirySchema, customPackageRequestSchema } from "./public.schema";
import { createBookingInquiry, createContactInquiry, createCustomPackageRequest, getPublicAgencyContext, getPublicPackageBySlug } from "./public.service";
import type { PublicActionResult } from "./public.types";

function values(formData: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((key) => [key, formData.get(key) || undefined]));
}

function safeError<T = unknown>(error: unknown): PublicActionResult<T> {
  if (error && typeof error === "object" && "flatten" in error && typeof error.flatten === "function") {
    return { success: false, error: "Validation failed.", fieldErrors: error.flatten().fieldErrors };
  }
  return { success: false, error: error instanceof Error ? error.message : "Something went wrong." };
}

export async function submitBookingInquiryAction(formData: FormData): Promise<PublicActionResult> {
  try {
    // TODO: Add IP/session based rate limiting before production launch.
    const context = await getPublicAgencyContext();
    const parsed = bookingInquirySchema.parse(values(formData, ["packageSlug", "name", "mobile", "whatsapp", "email", "destination", "travelDate", "adults", "children", "pickupCity", "budget", "customRequirement", "paymentPreference"]));
    const pkg = await getPublicPackageBySlug(context, parsed.packageSlug);
    if (!pkg) throw new Error("Package is not available.");
    await createBookingInquiry(context, pkg.id, parsed);
    revalidatePath(`/packages/${parsed.packageSlug}`);
    return { success: true, message: "Inquiry submitted. Our travel expert will contact you shortly." };
  } catch (error) {
    return safeError(error);
  }
}

export async function submitCustomPackageRequestAction(formData: FormData): Promise<PublicActionResult> {
  try {
    // TODO: Add IP/session based rate limiting before production launch.
    const context = await getPublicAgencyContext();
    const parsed = customPackageRequestSchema.parse(values(formData, ["name", "mobile", "whatsapp", "email", "destination", "travelDate", "adults", "children", "budget", "preferredHotelType", "vehiclePreference", "foodPreference", "numberOfDays", "customRequirement"]));
    await createCustomPackageRequest(context, parsed);
    return { success: true, message: "Custom package request submitted." };
  } catch (error) {
    return safeError(error);
  }
}

export async function submitContactInquiryAction(formData: FormData): Promise<PublicActionResult> {
  try {
    // TODO: Add IP/session based rate limiting before production launch.
    const context = await getPublicAgencyContext();
    const parsed = contactInquirySchema.parse(values(formData, ["name", "phone", "email", "message"]));
    await createContactInquiry(context, parsed);
    return { success: true, message: "Message sent. We will contact you shortly." };
  } catch (error) {
    return safeError(error);
  }
}
