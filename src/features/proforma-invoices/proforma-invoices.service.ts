import path from "path";
import { existsSync } from "fs";
import { pathToFileURL } from "url";
import { and, desc, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { agencies, customers, leadActivities, leads, proformaInvoices } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import { sendGmailMessage } from "@/features/gmail/gmail.service";
import { queueWhatsAppText } from "@/features/whatsapp/whatsapp.queue";
import type { ProformaInvoiceInput, UpdateProformaInvoiceInput } from "./proforma-invoices.schema";
import type { ProformaContext, ProformaFormat, ProformaInvoiceDetails, ProformaItem } from "./proforma-invoices.types";

function money(value: unknown) {
  return Number(value || 0).toFixed(2);
}

function cleanItems(items: ProformaItem[]) {
  return items.map((item, index) => ({
    serialNo: Number(item.serialNo || index + 1),
    description: item.description.trim(),
    amount: Number(item.amount || 0)
  }));
}

function total(items: ProformaItem[]) {
  return items.reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function cleanDetails(details?: ProformaInvoiceDetails | null): ProformaInvoiceDetails {
  return {
    ...details,
    taxableAmount: details?.taxableAmount == null ? undefined : Number(details.taxableAmount),
    sgstRate: details?.sgstRate == null ? 6 : Number(details.sgstRate),
    cgstRate: details?.cgstRate == null ? 6 : Number(details.cgstRate)
  };
}

export async function generateTripId(context: ProformaContext) {
  const now = new Date();
  return `TRIP-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getTime()).slice(-5)}`;
}

function dateInput(value?: Date | null) {
  return value ? value.toISOString().slice(0, 10) : "";
}

export async function getProformaDefaults(context: ProformaContext, customerId?: string, leadId?: string) {
  const [agency] = await db
    .select({
      name: agencies.name,
      ownerEmail: agencies.ownerEmail,
      ownerPhone: agencies.ownerPhone,
      address: agencies.address,
      city: agencies.city,
      state: agencies.state,
      country: agencies.country,
      logoUrl: agencies.logoUrl
    })
    .from(agencies)
    .where(eq(agencies.id, context.agencyId))
    .limit(1);
  let profileExtras = {
    businessEmail: null as string | null,
    businessPhone: null as string | null,
    websiteUrl: null as string | null,
    whatsappNumber: null as string | null,
    gstNumber: null as string | null
  };
  try {
    const [extra] = await db
      .select({
        businessEmail: agencies.businessEmail,
        businessPhone: agencies.businessPhone,
        websiteUrl: agencies.websiteUrl,
        whatsappNumber: agencies.whatsappNumber,
        gstNumber: agencies.gstNumber
      })
      .from(agencies)
      .where(eq(agencies.id, context.agencyId))
      .limit(1);
    if (extra) profileExtras = extra;
  } catch {
    // Older databases may not have the extended agency profile columns yet.
  }
  const customer = customerId ? await assertCustomer(context, customerId) : null;
  const lead = leadId ? await assertLead(context, leadId) : null;
  const party = customer
    ? { name: customer.name, phone: customer.mobile, email: customer.email ?? "", persons: "", tripStartDate: "", tripEndDate: "" }
    : lead
      ? { name: lead.name, phone: lead.phone, email: lead.email ?? "", persons: String(lead.persons), tripStartDate: dateInput(lead.travelDate), tripEndDate: dateInput(lead.tripEndDate) }
      : { name: "", phone: "", email: "", persons: "", tripStartDate: "", tripEndDate: "" };
  const today = new Date();
  return {
    companyName: agency?.name ?? "",
    tripId: await generateTripId(context),
    customer,
    lead,
    items: [{ serialNo: 1, description: "Travel services", amount: 0 }],
    details: cleanDetails({
      billingDate: today.toISOString().slice(0, 10),
      tripStartDate: party.tripStartDate,
      tripEndDate: party.tripEndDate,
      agencyName: agency?.name ?? "",
      agencyGstNumber: profileExtras.gstNumber ?? "",
      agencyLogoUrl: agency?.logoUrl ?? "",
      agencyCity: agency?.city ?? "",
      agencyState: agency?.state ?? "",
      agencyAddress: [agency?.address, agency?.city, agency?.state, agency?.country].filter(Boolean).join(", "),
      agencyPhone: profileExtras.businessPhone ?? agency?.ownerPhone ?? "",
      agencyWhatsapp: profileExtras.whatsappNumber ?? profileExtras.businessPhone ?? agency?.ownerPhone ?? "",
      agencyWebsite: profileExtras.websiteUrl ?? "",
      agencyEmail: profileExtras.businessEmail ?? agency?.ownerEmail ?? "",
      customerContactNo: party.phone,
      customerEmail: party.email,
      noOfGuests: party.persons,
      termsAndConditions: "1. Payment is subject to the agreed quotation and service confirmation.\n2. Any additional service, parking, toll, permit, or driver allowance will be charged extra.\n3. This is a proforma invoice and not a tax invoice."
    })
  };
}

export async function listProformaInvoices(context: ProformaContext) {
  return db
    .select({
      id: proformaInvoices.id,
      companyName: proformaInvoices.companyName,
      tripId: proformaInvoices.tripId,
      customerName: customers.name,
      customerMobile: customers.mobile,
      leadName: leads.name,
      leadMobile: leads.phone,
      totalAmount: proformaInvoices.totalAmount,
      status: proformaInvoices.status,
      sentVia: proformaInvoices.sentVia,
      sentAt: proformaInvoices.sentAt,
      createdAt: proformaInvoices.createdAt
    })
    .from(proformaInvoices)
    .leftJoin(customers, and(eq(proformaInvoices.customerId, customers.id), eq(customers.agencyId, context.agencyId)))
    .leftJoin(leads, and(eq(proformaInvoices.leadId, leads.id), eq(leads.agencyId, context.agencyId)))
    .where(and(eq(proformaInvoices.agencyId, context.agencyId), isNull(proformaInvoices.deletedAt)))
    .orderBy(desc(proformaInvoices.createdAt));
}

export async function listProformaLeadOptions(context: ProformaContext) {
  return db
    .select({ id: leads.id, name: leads.name, phone: leads.phone, email: leads.email, travelDate: leads.travelDate, tripEndDate: leads.tripEndDate, persons: leads.persons })
    .from(leads)
    .where(and(eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)))
    .orderBy(desc(leads.createdAt))
    .limit(300);
}

export async function listProformaCustomerOptions(context: ProformaContext) {
  return db
    .select({ id: customers.id, name: customers.name, mobile: customers.mobile, email: customers.email })
    .from(customers)
    .where(and(eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt)))
    .orderBy(desc(customers.createdAt))
    .limit(300);
}

export async function listCustomerProformaInvoices(context: ProformaContext, customerId: string) {
  await assertCustomer(context, customerId);
  return db
    .select({
      id: proformaInvoices.id,
      agencyId: proformaInvoices.agencyId,
      customerId: proformaInvoices.customerId,
      leadId: proformaInvoices.leadId,
      createdById: proformaInvoices.createdById,
      companyName: proformaInvoices.companyName,
      tripId: proformaInvoices.tripId,
      items: proformaInvoices.items,
      details: proformaInvoices.details,
      totalAmount: proformaInvoices.totalAmount,
      status: proformaInvoices.status,
      sentVia: proformaInvoices.sentVia,
      sentAt: proformaInvoices.sentAt,
      createdAt: proformaInvoices.createdAt,
      updatedAt: proformaInvoices.updatedAt,
      deletedAt: proformaInvoices.deletedAt
    })
    .from(proformaInvoices)
    .where(and(eq(proformaInvoices.agencyId, context.agencyId), eq(proformaInvoices.customerId, customerId), isNull(proformaInvoices.deletedAt)))
    .orderBy(desc(proformaInvoices.createdAt))
    .limit(20);
}

export async function getProformaInvoiceById(context: ProformaContext, id: string) {
  const [invoice] = await db
    .select({
      id: proformaInvoices.id,
      agencyId: proformaInvoices.agencyId,
      customerId: proformaInvoices.customerId,
      leadId: proformaInvoices.leadId,
      createdById: proformaInvoices.createdById,
      companyName: proformaInvoices.companyName,
      tripId: proformaInvoices.tripId,
      items: proformaInvoices.items,
      details: proformaInvoices.details,
      totalAmount: proformaInvoices.totalAmount,
      status: proformaInvoices.status,
      sentVia: proformaInvoices.sentVia,
      sentAt: proformaInvoices.sentAt,
      createdAt: proformaInvoices.createdAt,
      updatedAt: proformaInvoices.updatedAt,
      deletedAt: proformaInvoices.deletedAt
    })
    .from(proformaInvoices)
    .where(and(eq(proformaInvoices.id, id), eq(proformaInvoices.agencyId, context.agencyId), isNull(proformaInvoices.deletedAt)))
    .limit(1);
  if (!invoice) return null;
  const [customer, lead] = await Promise.all([
    invoice.customerId ? assertCustomer(context, invoice.customerId).catch(() => null) : null,
    invoice.leadId ? assertLead(context, invoice.leadId).catch(() => null) : null
  ]);
  return { invoice, customer, lead };
}

export async function createProformaInvoice(context: ProformaContext, input: ProformaInvoiceInput) {
  await assertBillingTarget(context, input.customerId, input.leadId);
  const items = cleanItems(input.items);
  const [invoice] = await db
    .insert(proformaInvoices)
    .values({
      agencyId: context.agencyId,
      customerId: input.customerId ?? null,
      leadId: input.leadId ?? null,
      createdById: context.userId,
      companyName: input.companyName,
      tripId: input.tripId,
      items,
      details: cleanDetails(input.details),
      totalAmount: money(total(items)),
      status: "DRAFT"
    })
    .returning();
  if (invoice.leadId) await markLeadQuotationCreated(context, invoice.leadId, invoice.id);
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "PROFORMA_CREATED", entityType: "ProformaInvoice", entityId: invoice.id, module: "PAYMENT", newValues: invoice });
  return invoice;
}

async function markLeadQuotationCreated(context: ProformaContext, leadId: string, invoiceId: string) {
  const [oldLead] = await db.select({ status: leads.status }).from(leads).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).limit(1);
  if (!oldLead || oldLead.status === "WON" || oldLead.status === "LOST") return;
  await db.update(leads).set({ status: "QUOTATION_CREATED", updatedAt: new Date() }).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt)));
  await db.insert(leadActivities).values({ agencyId: context.agencyId, leadId, userId: context.userId, action: "LEAD_STATUS_CHANGED", description: `Status changed from ${oldLead.status} to QUOTATION_CREATED`, metadata: { invoiceId, status: "QUOTATION_CREATED" } });
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "LEAD_STATUS_CHANGED", entityType: "Lead", entityId: leadId, module: "LEAD", oldValues: { status: oldLead.status }, newValues: { status: "QUOTATION_CREATED", invoiceId } });
}

export async function updateProformaInvoice(context: ProformaContext, input: UpdateProformaInvoiceInput) {
  const old = await getProformaInvoiceById(context, input.id);
  if (!old) throw new Error("Proforma invoice not found.");
  await assertBillingTarget(context, input.customerId, input.leadId);
  const items = cleanItems(input.items);
  const [invoice] = await db
    .update(proformaInvoices)
    .set({
      customerId: input.customerId ?? null,
      leadId: input.leadId ?? null,
      companyName: input.companyName,
      tripId: input.tripId,
      items,
      details: cleanDetails(input.details),
      totalAmount: money(total(items)),
      updatedAt: new Date()
    })
    .where(and(eq(proformaInvoices.id, input.id), eq(proformaInvoices.agencyId, context.agencyId)))
    .returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "PROFORMA_UPDATED", entityType: "ProformaInvoice", entityId: input.id, module: "PAYMENT", oldValues: old.invoice, newValues: invoice });
  return invoice;
}

export async function exportProformaInvoice(context: ProformaContext, id: string, format: ProformaFormat) {
  const detail = await getProformaInvoiceById(context, id);
  if (!detail) throw new Error("Proforma invoice not found.");
  const filename = `proforma-${detail.invoice.tripId}.${format}`;
  if (format === "pdf") {
    const pdf = await renderPdfFromHtml(buildInvoiceHtml(detail, true));
    return { base64: pdf.toString("base64"), filename, mimeType: "application/pdf" };
  }
  if (format === "doc") {
    const html = buildInvoiceHtml(detail, false);
    return { base64: Buffer.from(html, "utf8").toString("base64"), filename, mimeType: "application/msword" };
  }
  const text = buildTextTable(detail);
  return { base64: Buffer.from(text, "utf8").toString("base64"), filename, mimeType: "text/plain" };
}

export async function sendProformaInvoice(context: ProformaContext, id: string, channel: "whatsapp" | "email", message?: string | null) {
  const detail = await getProformaInvoiceById(context, id);
  if (!detail) throw new Error("Proforma invoice not found.");
  const body = message?.trim() || defaultMessage(detail);
  if (channel === "whatsapp") {
    const party = billingParty(detail);
    const number = party.whatsapp || party.phone;
    if (!number) throw new Error("Customer has no WhatsApp or mobile number.");
    await queueWhatsAppText({ agencyId: context.agencyId, userId: context.userId, toNumber: number, message: body });
  } else {
    const party = billingParty(detail);
    if (!party.email) throw new Error("Customer has no email address.");
    await sendGmailMessage(context, {
      toEmail: party.email,
      subject: `Proforma Invoice ${detail.invoice.tripId}`,
      body
    });
  }
  const [invoice] = await db.update(proformaInvoices).set({ status: "SENT", sentVia: channel, sentAt: new Date(), updatedAt: new Date() }).where(and(eq(proformaInvoices.id, id), eq(proformaInvoices.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "PROFORMA_SENT", entityType: "ProformaInvoice", entityId: id, module: channel === "email" ? "GMAIL" : "WHATSAPP", newValues: { channel } });
  return invoice;
}

async function assertCustomer(context: ProformaContext, customerId: string) {
  const [customer] = await db.select().from(customers).where(and(eq(customers.id, customerId), eq(customers.agencyId, context.agencyId), isNull(customers.deletedAt))).limit(1);
  if (!customer) throw new Error("Customer must belong to this agency.");
  return customer;
}

async function assertLead(context: ProformaContext, leadId: string) {
  const [lead] = await db.select().from(leads).where(and(eq(leads.id, leadId), eq(leads.agencyId, context.agencyId), isNull(leads.deletedAt))).limit(1);
  if (!lead) throw new Error("Lead must belong to this agency.");
  return lead;
}

async function assertBillingTarget(context: ProformaContext, customerId?: string | null, leadId?: string | null) {
  if (!customerId && !leadId) throw new Error("Select a customer or lead for billing.");
  const [customer, lead] = await Promise.all([customerId ? assertCustomer(context, customerId) : null, leadId ? assertLead(context, leadId) : null]);
  return { customer, lead };
}

export async function createCustomerQuotation(context: ProformaContext, input: {
  customerId: string;
  destination: string;
  pickupLocation?: string | null;
  dropLocation?: string | null;
  tripStartDate?: string | null;
  tripEndDate?: string | null;
  vehicleType?: string | null;
  noOfGuests?: string | null;
  amount: number;
  notes?: string | null;
  channel: "whatsapp" | "email";
}) {
  const [agency] = await db.select({
    name: agencies.name,
    ownerEmail: agencies.ownerEmail,
    ownerPhone: agencies.ownerPhone,
    businessEmail: agencies.businessEmail,
    businessPhone: agencies.businessPhone,
    websiteUrl: agencies.websiteUrl,
    whatsappNumber: agencies.whatsappNumber,
    gstNumber: agencies.gstNumber,
    address: agencies.address,
    city: agencies.city,
    state: agencies.state,
    country: agencies.country,
    logoUrl: agencies.logoUrl
  }).from(agencies).where(eq(agencies.id, context.agencyId)).limit(1);
  const customer = await assertCustomer(context, input.customerId);
  const tripId = await generateTripId(context);
  const agencyName = agency?.name ?? "Travel Agency";
  const itemDescription = [
    `Quotation / Trip Plan for ${input.destination}`,
    input.pickupLocation ? `Pickup: ${input.pickupLocation}` : null,
    input.dropLocation ? `Drop: ${input.dropLocation}` : null,
    input.tripStartDate ? `Start Date: ${input.tripStartDate}` : null,
    input.tripEndDate ? `End Date: ${input.tripEndDate}` : null,
    input.vehicleType ? `Vehicle: ${input.vehicleType}` : null,
    input.noOfGuests ? `Guests: ${input.noOfGuests}` : null,
    input.notes ? input.notes : null
  ].filter(Boolean).join(" | ");
  const invoice = await createProformaInvoice(context, {
    customerId: customer.id,
    companyName: agencyName,
    tripId,
    items: [{ serialNo: 1, description: itemDescription, amount: Number(input.amount) }],
    details: cleanDetails({
      billingNo: `Q-${tripId}`,
      billingDate: new Date().toISOString().slice(0, 10),
      tripStartDate: input.tripStartDate ?? "",
      tripEndDate: input.tripEndDate ?? "",
      agencyGstNumber: agency?.gstNumber ?? "",
      agencyLogoUrl: agency?.logoUrl ?? "",
      agencyName,
      agencyCity: agency?.city ?? "",
      agencyState: agency?.state ?? "",
      agencyAddress: [agency?.address, agency?.city, agency?.state, agency?.country].filter(Boolean).join(", "),
      agencyPhone: agency?.businessPhone ?? agency?.ownerPhone ?? "",
      agencyWhatsapp: agency?.whatsappNumber ?? agency?.businessPhone ?? agency?.ownerPhone ?? "",
      agencyWebsite: agency?.websiteUrl ?? "",
      agencyEmail: agency?.businessEmail ?? agency?.ownerEmail ?? "",
      customerContactNo: customer.mobile,
      customerEmail: customer.email ?? "",
      noOfGuests: input.noOfGuests ?? "",
      termsAndConditions: "1. This quotation is subject to vehicle availability and final confirmation.\n2. Toll, parking, driver allowance, permit, and extra usage beyond the agreed itinerary will be charged separately if applicable.\n3. GST will be applied as per final invoice terms."
    })
  });
  await sendProformaInvoice(context, invoice.id, input.channel, [
    `Dear ${customer.name},`,
    "",
    `Please find your quotation for ${input.destination}.`,
    `Trip ID: ${tripId}`,
    `Vehicle: ${input.vehicleType || "As discussed"}`,
    `Amount: INR ${Number(input.amount).toLocaleString("en-IN")}`,
    input.notes ? `Notes: ${input.notes}` : "",
    "",
    "We can revise this plan as needed."
  ].filter(Boolean).join("\n"));
  return invoice;
}

function defaultMessage(detail: NonNullable<Awaited<ReturnType<typeof getProformaInvoiceById>>>) {
  const party = billingParty(detail);
  return [
    `Dear ${party.name},`,
    "",
    `Please find your proforma invoice for Trip ID ${detail.invoice.tripId}.`,
    `Company: ${detail.invoice.companyName}`,
    `Total Amount: INR ${Number(detail.invoice.totalAmount).toLocaleString("en-IN")}`,
    "",
    "Line items:",
    ...detail.invoice.items.map((item) => `${item.serialNo}. ${item.description} - INR ${Number(item.amount).toLocaleString("en-IN")}`),
    "",
    "Supported formats: TXT, DOC, PDF."
  ].join("\n");
}

type ProformaDetail = NonNullable<Awaited<ReturnType<typeof getProformaInvoiceById>>>;

function billingParty(detail: ProformaDetail) {
  const customer = detail.customer;
  const lead = detail.lead;
  return {
    name: customer?.name ?? lead?.name ?? "Customer",
    phone: customer?.mobile ?? lead?.phone ?? "",
    whatsapp: customer?.whatsapp ?? lead?.whatsapp ?? customer?.mobile ?? lead?.phone ?? "",
    email: customer?.email ?? lead?.email ?? ""
  };
}

function detailData(detail: ProformaDetail) {
  const details = cleanDetails((detail.invoice.details ?? {}) as ProformaInvoiceDetails);
  const taxable = Number(details.taxableAmount ?? detail.invoice.totalAmount ?? 0);
  const sgstRate = Number(details.sgstRate ?? 6);
  const cgstRate = Number(details.cgstRate ?? 6);
  const sgst = taxable * (sgstRate / 100);
  const cgst = taxable * (cgstRate / 100);
  const totalAmount = taxable + sgst + cgst;
  return { details, taxable, sgstRate, cgstRate, sgst, cgst, totalAmount };
}

function buildTextTable(detail: ProformaDetail) {
  const { details, taxable, sgstRate, cgstRate, sgst, cgst, totalAmount } = detailData(detail);
  const party = billingParty(detail);
  const snoWidth = 8;
  const descWidth = 74;
  const amountWidth = 18;
  const border = `+${"-".repeat(snoWidth + 2)}+${"-".repeat(descWidth + 2)}+${"-".repeat(amountWidth + 2)}+`;
  const row = (sno: string, desc: string, amount: string) => `| ${sno.padEnd(snoWidth)} | ${desc.padEnd(descWidth)} | ${amount.padStart(amountWidth)} |`;
  const lines = [
    `GST Registration Number: ${details.agencyGstNumber ?? ""}`,
    "PROFORMA INVOICE",
    details.agencyName || detail.invoice.companyName,
    [details.agencyCity, details.agencyState, details.agencyPincode].filter(Boolean).join(", "),
    [details.agencyPhone && `Phone: ${details.agencyPhone}`, details.agencyWhatsapp && `WhatsApp: ${details.agencyWhatsapp}`].filter(Boolean).join(" | "),
    details.agencyAddress ?? "",
    details.agencyEmail ? `Email: ${details.agencyEmail}` : "",
    details.agencyWebsite ? `Website: ${details.agencyWebsite}` : "",
    "",
    `Billing No.: ${details.billingNo ?? ""}`,
    `Billing Date: ${details.billingDate ?? ""}`,
    `Trip ID: ${detail.invoice.tripId}`,
    `Trip Start Date: ${details.tripStartDate ?? ""}`,
    `Trip End Date: ${details.tripEndDate ?? ""}`,
    "",
    `Party Name: ${party.name}`,
    `Contact No.: ${details.customerContactNo ?? party.phone}`,
    `Mail ID: ${details.customerEmail ?? party.email}`,
    `No. of Guest: ${details.noOfGuests ?? ""}`,
    `Assigned Vehicle No.: ${details.assignedVehicleNo ?? ""}`,
    `Party GST No.: ${details.partyGstNo ?? ""}`,
    `Driver Name: ${details.driverName ?? ""}`,
    "",
    border,
    row("S.No", "Description of Services", "Amount"),
    border
  ];
  for (const item of detail.invoice.items) {
    const wrapped = wrapText(item.description, descWidth);
    lines.push(row(String(item.serialNo), wrapped[0] ?? "", formatInr(Number(item.amount))));
    for (const continuation of wrapped.slice(1)) lines.push(row("", continuation, ""));
    lines.push(border);
  }
  lines.push(row("", "Taxable Amount before GST", formatInr(taxable)));
  lines.push(row("", `SGST @ ${sgstRate}%`, formatInr(sgst)));
  lines.push(row("", `CGST @ ${cgstRate}%`, formatInr(cgst)));
  lines.push(row("", "Total Amount", formatInr(totalAmount)));
  lines.push(border, "", "Bank Details");
  lines.push(`Bank Name: ${details.bankName ?? ""}`);
  lines.push(`Account Number: ${details.bankAccountNumber ?? ""}`);
  lines.push(`IFSC Code: ${details.bankIfscCode ?? ""}`);
  lines.push(`Branch: ${details.bankBranchLocation ?? ""}`);
  lines.push("", `For: ${details.agencyName || detail.invoice.companyName}`, "Authorised Signature");
  lines.push("", "Terms and Conditions", details.termsAndConditions ?? "");
  return lines.filter((line, index) => line || index < 8).join("\n");
}

function buildInvoiceHtml(detail: ProformaDetail, forPdf: boolean) {
  const { details, taxable, sgstRate, cgstRate, sgst, cgst, totalAmount } = detailData(detail);
  const party = billingParty(detail);
  const agencyName = details.agencyName || detail.invoice.companyName;
  const rows = detail.invoice.items.map((item) => `<tr><td class="sno">${item.serialNo}</td><td class="desc">${multiline(item.description)}</td><td class="amount">${formatInr(Number(item.amount))}</td></tr>`).join("");
  const logo = details.agencyLogoUrl ? `<img class="logo" src="${escapeHtml(assetUrl(details.agencyLogoUrl, forPdf))}" alt="Agency logo">` : `<div class="logo placeholder">${escapeHtml(agencyName.slice(0, 2).toUpperCase())}</div>`;
  const qr = details.qrImageUrl ? `<img class="qr" src="${escapeHtml(assetUrl(details.qrImageUrl, forPdf))}" alt="Payment QR">` : "";
  const signature = details.signatureImageUrl ? `<img class="signature" src="${escapeHtml(assetUrl(details.signatureImageUrl, forPdf))}" alt="Authorised signature">` : `<div class="signature-empty"></div>`;
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Proforma Invoice ${escapeHtml(detail.invoice.tripId)}</title>
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f3f4f6; color: #050505; font-family: Arial, Helvetica, sans-serif; }
    .page { width: 210mm; min-height: 297mm; margin: 0 auto; padding: 12mm 11mm; background: #fff; position: relative; overflow: hidden; }
    .arc { position: absolute; border-radius: 999px; opacity: .16; pointer-events: none; }
    .arc.one { width: 180mm; height: 180mm; border: 18mm solid #84b2a9; top: -106mm; right: -76mm; }
    .arc.two { width: 150mm; height: 150mm; border: 16mm solid #d9ece6; left: -88mm; bottom: -74mm; }
    .content { position: relative; z-index: 1; }
    .gst { text-align: center; font-size: 13px; font-weight: 700; margin-bottom: 8px; }
    .header { display: grid; grid-template-columns: 28mm 1fr; gap: 8mm; align-items: center; border-bottom: 2px solid #000; padding-bottom: 8px; }
    .logo { width: 25mm; height: 25mm; object-fit: contain; }
    .logo.placeholder { display: grid; place-items: center; border: 2px solid #9fc2bb; border-radius: 50%; color: #2f6f65; font-size: 24px; font-weight: 800; }
    .agency h1 { margin: 0; font-size: 34px; line-height: 1; letter-spacing: .5px; text-transform: uppercase; }
    .agency p { margin: 3px 0 0; font-size: 12px; font-weight: 600; }
    .title-row { display: grid; grid-template-columns: 1fr 58mm; gap: 8mm; align-items: end; margin-top: 10px; }
    .invoice-title { font-size: 28px; font-weight: 800; letter-spacing: .4px; text-transform: uppercase; }
    .billing { border: 1.5px solid #000; font-size: 12px; }
    .billing div { display: grid; grid-template-columns: 23mm 1fr; border-bottom: 1.5px solid #000; }
    .billing div:last-child { border-bottom: 0; }
    .billing span { padding: 5px 7px; font-weight: 700; border-right: 1.5px solid #000; }
    .billing b { padding: 5px 7px; min-height: 24px; }
    .party { display: grid; grid-template-columns: 1fr 1fr; border: 1.5px solid #000; border-bottom: 0; margin-top: 10px; font-size: 12px; }
    .party div { display: grid; grid-template-columns: 35mm 1fr; border-bottom: 1.5px solid #000; }
    .party div:nth-child(odd) { border-right: 1.5px solid #000; }
    .party span { padding: 6px 8px; font-weight: 800; background: #e3efec; border-right: 1.5px solid #000; }
    .party b { padding: 6px 8px; min-height: 27px; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .service-table th, .service-table td { border: 1.5px solid #000; vertical-align: top; }
    .service-table th { background: #a8c8bf; text-align: center; font-size: 22px; padding: 8px; }
    .service-table .sno { width: 13%; text-align: center; }
    .service-table .desc { width: 69%; white-space: pre-wrap; }
    .service-table td.desc { min-height: 92mm; padding: 18mm 12mm 8mm; font-size: 18px; line-height: 1.45; font-weight: 700; }
    .service-table .amount { width: 18%; text-align: right; }
    .service-table td.amount { padding: 18mm 6mm 5mm; font-size: 18px; font-weight: 800; vertical-align: bottom; }
    .service-table td.sno { padding-top: 18mm; font-size: 16px; }
    .tax td { border: 1.5px solid #000; padding: 7px 9px; font-size: 13px; font-weight: 800; }
    .tax .label { text-align: right; }
    .tax .value { width: 18%; text-align: right; }
    .bottom { display: grid; grid-template-columns: 1.1fr 34mm 1fr; gap: 8mm; border: 1.5px solid #000; border-top: 0; padding: 9px; min-height: 38mm; }
    .bottom h3 { margin: 0 0 6px; font-size: 14px; }
    .bottom p { margin: 3px 0; font-size: 12px; font-weight: 700; }
    .qr { width: 30mm; height: 30mm; object-fit: contain; border: 1px solid #ddd; }
    .sign-box { text-align: center; align-self: end; }
    .signature { width: 46mm; max-height: 20mm; object-fit: contain; display: block; margin: 0 auto 4px; }
    .signature-empty { height: 20mm; }
    .terms { border: 1.5px solid #000; border-top: 0; padding: 9px; font-size: 12px; min-height: 24mm; }
    .terms h3 { margin: 0 0 6px; font-size: 14px; }
    .terms div { white-space: pre-wrap; line-height: 1.45; }
  </style>
</head>
<body>
  <div class="page">
    <div class="arc one"></div>
    <div class="arc two"></div>
    <div class="content">
      <div class="gst">GST Registration Number: ${escapeHtml(details.agencyGstNumber ?? "")}</div>
      <div class="header">${logo}<div class="agency"><h1>${escapeHtml(agencyName)}</h1><p>${escapeHtml([details.agencyCity, details.agencyState, details.agencyPincode].filter(Boolean).join(", "))}</p><p>${escapeHtml([details.agencyPhone && `Phone: ${details.agencyPhone}`, details.agencyWhatsapp && `WhatsApp: ${details.agencyWhatsapp}`].filter(Boolean).join(" | "))}</p><p>${escapeHtml(details.agencyAddress ?? "")}</p><p>${escapeHtml([details.agencyEmail, details.agencyWebsite].filter(Boolean).join(" | "))}</p></div></div>
      <div class="title-row"><div class="invoice-title">Proforma Invoice</div><div class="billing"><div><span>No.</span><b>${escapeHtml(details.billingNo ?? "")}</b></div><div><span>Date</span><b>${escapeHtml(details.billingDate ?? "")}</b></div></div></div>
      <div class="party">
        <div><span>Party Name</span><b>${escapeHtml(party.name)}</b></div><div><span>Trip ID</span><b>${escapeHtml(detail.invoice.tripId)}</b></div>
        <div><span>Contact No.</span><b>${escapeHtml(details.customerContactNo ?? party.phone)}</b></div><div><span>Mail ID</span><b>${escapeHtml(details.customerEmail ?? party.email)}</b></div>
        <div><span>Trip Start Date</span><b>${escapeHtml(details.tripStartDate ?? "")}</b></div><div><span>Trip End Date</span><b>${escapeHtml(details.tripEndDate ?? "")}</b></div>
        <div><span>No. of Guest</span><b>${escapeHtml(details.noOfGuests ?? "")}</b></div><div><span>Vehicle No.</span><b>${escapeHtml(details.assignedVehicleNo ?? "")}</b></div>
        <div><span>Party GST No.</span><b>${escapeHtml(details.partyGstNo ?? "")}</b></div><div><span>Driver Name</span><b>${escapeHtml(details.driverName ?? "")}</b></div>
      </div>
      <table class="service-table"><thead><tr><th class="sno">S.No</th><th class="desc">Description of Services</th><th class="amount">Amount</th></tr></thead><tbody>${rows}</tbody></table>
      <table class="tax"><tbody><tr><td class="label" colspan="2">Taxable Amount before GST</td><td class="value">${formatInr(taxable)}</td></tr><tr><td class="label" colspan="2">SGST @ ${formatPercent(sgstRate)}</td><td class="value">${formatInr(sgst)}</td></tr><tr><td class="label" colspan="2">CGST @ ${formatPercent(cgstRate)}</td><td class="value">${formatInr(cgst)}</td></tr><tr><td class="label" colspan="2">Total Amount</td><td class="value">${formatInr(totalAmount)}</td></tr></tbody></table>
      <div class="bottom"><div><h3>Bank Details</h3><p>Bank Name: ${escapeHtml(details.bankName ?? "")}</p><p>Account Number: ${escapeHtml(details.bankAccountNumber ?? "")}</p><p>IFSC Code: ${escapeHtml(details.bankIfscCode ?? "")}</p><p>Branch: ${escapeHtml(details.bankBranchLocation ?? "")}</p></div><div>${qr}</div><div class="sign-box"><p>For: ${escapeHtml(agencyName)}</p>${signature}<p>Authorised Signature</p></div></div>
      <div class="terms"><h3>Terms and Conditions</h3><div>${escapeHtml(details.termsAndConditions ?? "")}</div></div>
    </div>
  </div>
</body>
</html>`;
}

async function renderPdfFromHtml(html: string) {
  const { chromium } = await import("playwright");
  const executablePath = browserExecutablePath();
  const browser = await chromium.launch({ headless: true, executablePath });
  try {
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
    await page.setContent(html, { waitUntil: "networkidle" });
    return Buffer.from(await page.pdf({ format: "A4", printBackground: true, margin: { top: "0mm", right: "0mm", bottom: "0mm", left: "0mm" } }));
  } finally {
    await browser.close();
  }
}

function browserExecutablePath() {
  const candidates = [
    process.env.PLAYWRIGHT_CHROMIUM_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/local/bin/chromium"
  ].filter(Boolean) as string[];
  return candidates.find((candidate) => existsSync(candidate)) ?? candidates[candidates.length - 1];
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

function multiline(value: string) {
  return escapeHtml(value).replace(/\n/g, "<br>");
}

function assetUrl(value: string, forPdf: boolean) {
  if (!forPdf || /^https?:\/\//i.test(value) || value.startsWith("data:") || value.startsWith("file:")) return value;
  if (value.startsWith("/storage/")) return pathToFileURL(path.join(process.cwd(), "public", value)).toString();
  return value;
}

function formatPercent(value: number) {
  return Number.isInteger(value) ? `${value}%` : `${value.toFixed(2)}%`;
}

function buildProformaPdf(detail: ProformaDetail) {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 32;
  const tableX = margin;
  const tableWidth = pageWidth - margin * 2;
  const snoWidth = 70;
  const amountWidth = 120;
  const descWidth = tableWidth - snoWidth - amountWidth;
  const headerHeight = 36;
  const footerHeight = 34;
  const lineHeight = 14;
  const rows = detail.invoice.items.map((item) => {
    const descLines = wrapText(item.description, 58);
    return { item, descLines, height: Math.max(72, descLines.length * lineHeight + 28) };
  });
  const tableTop = 670;
  let y = tableTop;
  const party = billingParty(detail);
  const content: string[] = [
    pdfText("Proforma Invoice", pageWidth / 2 - 58, 790, 18, true),
    pdfText(`Company Name: ${detail.invoice.companyName}`, margin, 760, 11),
    pdfText(`Trip ID: ${detail.invoice.tripId}`, margin, 742, 11),
    pdfText(`Customer: ${party.name}`, margin, 724, 11),
    pdfRect(tableX, y - headerHeight, tableWidth, headerHeight, "0.66 0.79 0.75 rg"),
    pdfLine(tableX, y, tableX + tableWidth, y, 1),
    pdfLine(tableX, y - headerHeight, tableX + tableWidth, y - headerHeight, 1),
    pdfLine(tableX, y, tableX, y - headerHeight, 1),
    pdfLine(tableX + snoWidth, y, tableX + snoWidth, y - headerHeight, 1),
    pdfLine(tableX + snoWidth + descWidth, y, tableX + snoWidth + descWidth, y - headerHeight, 1),
    pdfLine(tableX + tableWidth, y, tableX + tableWidth, y - headerHeight, 1),
    pdfText("S.No", tableX + 22, y - 23, 14, true),
    pdfText("Description of Services", tableX + snoWidth + 105, y - 23, 14, true),
    pdfText("Amount", tableX + snoWidth + descWidth + 35, y - 23, 14, true)
  ];
  y -= headerHeight;
  for (const row of rows) {
    const bottom = y - row.height;
    content.push(
      pdfLine(tableX, y, tableX + tableWidth, y, 1),
      pdfLine(tableX, bottom, tableX + tableWidth, bottom, 1),
      pdfLine(tableX, y, tableX, bottom, 1),
      pdfLine(tableX + snoWidth, y, tableX + snoWidth, bottom, 1),
      pdfLine(tableX + snoWidth + descWidth, y, tableX + snoWidth + descWidth, bottom, 1),
      pdfLine(tableX + tableWidth, y, tableX + tableWidth, bottom, 1),
      pdfText(String(row.item.serialNo), tableX + 30, y - 28, 12),
      pdfText(formatInr(Number(row.item.amount)), tableX + snoWidth + descWidth + amountWidth - 84, bottom + 24, 12, true)
    );
    row.descLines.forEach((line, index) => content.push(pdfText(line, tableX + snoWidth + 18, y - 28 - index * lineHeight, 12, index === 0)));
    y = bottom;
  }
  const footerBottom = y - footerHeight;
  content.push(
    pdfLine(tableX, y, tableX + tableWidth, y, 1),
    pdfLine(tableX, footerBottom, tableX + tableWidth, footerBottom, 1),
    pdfLine(tableX, y, tableX, footerBottom, 1),
    pdfLine(tableX + snoWidth, y, tableX + snoWidth, footerBottom, 1),
    pdfLine(tableX + snoWidth + descWidth, y, tableX + snoWidth + descWidth, footerBottom, 1),
    pdfLine(tableX + tableWidth, y, tableX + tableWidth, footerBottom, 1),
    pdfText("Total", tableX + snoWidth + 18, y - 22, 12, true),
    pdfText(formatInr(Number(detail.invoice.totalAmount)), tableX + snoWidth + descWidth + amountWidth - 84, y - 22, 12, true)
  );
  const objects: string[] = [];
  const addObject = (content: string) => { objects.push(content); return objects.length; };
  addObject("<< /Type /Catalog /Pages 2 0 R >>");
  const pagesId = addObject("");
  const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const stream = content.join("\n");
  const contentId = addObject(`<< /Length ${Buffer.byteLength(stream, "utf8")} >>\nstream\n${stream}\nendstream`);
  const pageIds = [addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`)];
  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((pageId) => `${pageId} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const chunks = ["%PDF-1.4\n"], offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(chunks.join(""), "utf8"));
    chunks.push(`${index + 1} 0 obj\n${object}\nendobj\n`);
  }
  const xrefOffset = Buffer.byteLength(chunks.join(""), "utf8");
  chunks.push(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`);
  for (let index = 1; index < offsets.length; index += 1) chunks.push(`${String(offsets[index]).padStart(10, "0")} 00000 n \n`);
  chunks.push(`trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
  return Buffer.from(chunks.join(""), "utf8");
}

function wrapText(value: string, maxChars: number) {
  const wrapped: string[] = [];
  for (const sourceLine of String(value || " ").split("\n")) {
    if (!sourceLine.trim()) { wrapped.push(""); continue; }
    let current = "";
    for (const word of sourceLine.split(/\s+/)) {
      if ((current + " " + word).trim().length > maxChars) { wrapped.push(current); current = word; }
      else current = (current + " " + word).trim();
    }
    if (current) wrapped.push(current);
  }
  return wrapped;
}

function pdfText(value: string, x: number, y: number, size = 11, bold = false) {
  return `BT /F1 ${size} Tf ${bold ? "0.8 Tr" : "0 Tr"} ${x} ${y} Td (${escapePdf(value)}) Tj ET`;
}

function pdfLine(x1: number, y1: number, x2: number, y2: number, width = 1) {
  return `${width} w ${x1} ${y1} m ${x2} ${y2} l S`;
}

function pdfRect(x: number, y: number, width: number, height: number, color: string) {
  return `q ${color} ${x} ${y} ${width} ${height} re f Q`;
}

function escapePdf(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/[^\x00-\x7F]/g, "");
}

function formatInr(value: number) {
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
