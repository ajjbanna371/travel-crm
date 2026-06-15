import { and, desc, eq, isNull, ne } from "drizzle-orm";
import { db } from "@/db";
import { customItineraries } from "@/db/schema";
import { createAuditLog } from "@/lib/audit";
import type { CreateCustomItineraryInput, UpdateCustomItineraryInput } from "./custom-itinerary.schema";
import type { CustomItinerary, CustomItineraryContext, CustomItineraryData, SimilarCustomItinerary } from "./custom-itinerary.types";

const defaultData: CustomItineraryData = {
  overview: "",
  tourHighlights: [],
  detailedItinerary: {
    heading: "Detailed Itinerary for Rajasthan Forts and Palaces Tour",
    bannerImage: "",
    days: []
  },
  hotelsOffered: {
    heading: "Hotels Offered",
    rows: []
  },
  contentSections: [],
  inclusions: [],
  exclusions: [],
  terms: [],
  days: []
};

function clean(value?: string | null) {
  return value && value.trim() ? value.trim() : null;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 180) || "custom-itinerary";
}

async function uniqueSlug(context: CustomItineraryContext, value: string, currentId?: string) {
  const base = slugify(value);
  let candidate = base;
  let suffix = 2;
  while (true) {
    const [existing] = await db.select({ id: customItineraries.id }).from(customItineraries).where(and(eq(customItineraries.agencyId, context.agencyId), eq(customItineraries.slug, candidate), isNull(customItineraries.deletedAt))).limit(1);
    if (!existing || existing.id === currentId) return candidate;
    candidate = `${base.slice(0, 170)}-${suffix}`;
    suffix += 1;
  }
}

function asCustomItinerary(row: typeof customItineraries.$inferSelect): CustomItinerary {
  return { ...row, data: { ...defaultData, ...(row.data as Partial<CustomItineraryData>) } };
}

export async function listCustomItineraries(context: CustomItineraryContext) {
  const rows = await db.select().from(customItineraries).where(and(eq(customItineraries.agencyId, context.agencyId), isNull(customItineraries.deletedAt))).orderBy(desc(customItineraries.updatedAt));
  return rows.map(asCustomItinerary);
}

export async function getCustomItinerary(context: CustomItineraryContext, id: string) {
  const [row] = await db.select().from(customItineraries).where(and(eq(customItineraries.id, id), eq(customItineraries.agencyId, context.agencyId), isNull(customItineraries.deletedAt))).limit(1);
  return row ? asCustomItinerary(row) : null;
}

export async function listSimilarCustomItineraries(context: CustomItineraryContext, itinerary: CustomItinerary, limit = 5): Promise<SimilarCustomItinerary[]> {
  if (!itinerary.category) return [];
  return db
    .select({
      id: customItineraries.id,
      title: customItineraries.title,
      coverImageUrl: customItineraries.coverImageUrl,
      createdAt: customItineraries.createdAt,
      updatedAt: customItineraries.updatedAt
    })
    .from(customItineraries)
    .where(and(
      eq(customItineraries.agencyId, context.agencyId),
      eq(customItineraries.category, itinerary.category),
      ne(customItineraries.id, itinerary.id),
      isNull(customItineraries.deletedAt)
    ))
    .orderBy(desc(customItineraries.updatedAt))
    .limit(limit);
}

export async function createCustomItinerary(context: CustomItineraryContext, data: CreateCustomItineraryInput) {
  const slug = await uniqueSlug(context, data.slug || data.title);
  const itineraryData: CustomItineraryData = { ...defaultData, tourHighlights: data.tourHighlights, detailedItinerary: data.detailedItinerary, hotelsOffered: data.hotelsOffered, contentSections: data.contentSections };
  const [itinerary] = await db.insert(customItineraries).values({
    agencyId: context.agencyId,
    title: data.title,
    slug,
    category: clean(data.category),
    metaTitle: clean(data.metaTitle),
    metaDescription: clean(data.metaDescription),
    coverImageUrl: clean(data.coverImageUrl),
    duration: clean(data.duration),
    destinationCovered: clean(data.destinationCovered),
    data: itineraryData,
    createdById: context.userId
  }).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOM_ITINERARY_CREATED", entityType: "CustomItinerary", entityId: itinerary.id, newValues: itinerary });
  return asCustomItinerary(itinerary);
}

export async function updateCustomItinerary(context: CustomItineraryContext, input: UpdateCustomItineraryInput) {
  const old = await getCustomItinerary(context, input.id);
  if (!old) throw new Error("Custom itinerary not found.");
  const slug = await uniqueSlug(context, input.slug || input.title, input.id);
  const [itinerary] = await db.update(customItineraries).set({
    title: input.title,
    slug,
    category: clean(input.category),
    metaTitle: clean(input.metaTitle),
    metaDescription: clean(input.metaDescription),
    duration: clean(input.duration),
    destinationCovered: clean(input.destinationCovered),
    status: input.status,
    coverImageUrl: clean(input.coverImageUrl),
    data: input.data,
    updatedAt: new Date()
  }).where(and(eq(customItineraries.id, input.id), eq(customItineraries.agencyId, context.agencyId))).returning();
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOM_ITINERARY_UPDATED", entityType: "CustomItinerary", entityId: input.id, oldValues: old, newValues: itinerary });
  return asCustomItinerary(itinerary);
}

export async function deleteCustomItinerary(context: CustomItineraryContext, id: string) {
  const old = await getCustomItinerary(context, id);
  if (!old) throw new Error("Custom itinerary not found.");
  await db.update(customItineraries).set({ deletedAt: new Date(), updatedAt: new Date() }).where(and(eq(customItineraries.id, id), eq(customItineraries.agencyId, context.agencyId)));
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOM_ITINERARY_DELETED", entityType: "CustomItinerary", entityId: id, oldValues: old });
}

export async function exportCustomItineraryPdf(context: CustomItineraryContext, id: string) {
  const itinerary = await getCustomItinerary(context, id);
  if (!itinerary) throw new Error("Custom itinerary not found.");
  const data = itinerary.data;
  const hotelRows = data.hotelsOffered.rows.filter((row) => row.city || row.basic3Star || row.threeStar || row.basic4Star || row.fourStar);
  const lines: string[] = [
    itinerary.title,
    `${itinerary.duration || "-"} | ${itinerary.destinationCovered || "-"}`,
    "",
    "Itinerary Summary",
    `Status: ${itinerary.status}`,
    `Category: ${itinerary.category || "-"}`,
    `Slug: ${itinerary.slug}`,
    `Cover Image: ${itinerary.coverImageUrl || data.detailedItinerary.bannerImage || "-"}`,
    "",
    "Trip Overview",
    stripHtml(data.overview || itinerary.destinationCovered || "Not added."),
    "",
    "Tour Highlights",
    ...listLines(data.tourHighlights.map((highlight) => `${highlight.city || "-"}: ${highlight.placesToVisit || "-"}`)),
    "",
    data.detailedItinerary.heading || "Detailed Itinerary",
    ...data.detailedItinerary.days.flatMap((day) => [
      `Day ${day.dayNumber}: ${day.title || day.label || "-"}`,
      stripHtml(day.descriptionHtml || "No description added."),
      ...day.images.map((image, index) => `Image ${index + 1}: ${image}`)
    ]),
    "",
    data.hotelsOffered.heading || "Hotels Offered",
    ...listLines(hotelRows.map((row) => `${row.city || "-"} | Basic 3 Star: ${row.basic3Star || "-"} | 3 Star: ${row.threeStar || "-"} | Basic 4 Star: ${row.basic4Star || "-"} | 4 Star: ${row.fourStar || "-"}`)),
    "",
    "Custom Sections",
    ...listLines(data.contentSections.map((section) => `${section.title}: ${stripHtml(section.contentHtml || "")}`)),
    "",
    "Inclusions",
    ...listLines(data.inclusions ?? []),
    "",
    "Exclusions",
    ...listLines(data.exclusions ?? []),
    "",
    "Terms",
    ...listLines(data.terms ?? []),
    "",
    "Day Planner",
    ...listLines((data.days ?? []).map((day) => `Day ${day.dayNumber}: ${day.title} | ${day.city || "-"} | ${day.summary || day.notes || "-"}`))
  ];
  const pdf = buildPdf(lines);
  const filename = `${itinerary.slug || slugify(itinerary.title)}.pdf`;
  await createAuditLog({ agencyId: context.agencyId, userId: context.userId, action: "CUSTOM_ITINERARY_EXPORTED", entityType: "CustomItinerary", entityId: id, newValues: { format: "pdf", filename } });
  return { base64: pdf.toString("base64"), filename };
}

function listLines(items: string[]) {
  return items.length ? items.map((item) => `- ${stripHtml(item)}`) : ["Not added."];
}

function stripHtml(value: string) {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function buildPdf(lines: string[]) {
  const pageWidth = 595;
  const pageHeight = 842;
  const margin = 48;
  const lineHeight = 15;
  const maxChars = 92;
  const pages: string[][] = [[]];
  let y = pageHeight - margin;

  for (const line of lines.flatMap((item) => wrapLine(item, maxChars))) {
    if (y < margin) {
      pages.push([]);
      y = pageHeight - margin;
    }
    pages[pages.length - 1].push(line);
    y -= lineHeight;
  }

  const objects: string[] = [];
  const addObject = (content: string) => {
    objects.push(content);
    return objects.length;
  };
  addObject("<< /Type /Catalog /Pages 2 0 R >>");
  const pagesId = addObject("");
  const fontId = addObject("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const pageIds: number[] = [];

  for (const pageLines of pages) {
    const content = renderPdfContent(pageLines, pageHeight, margin, lineHeight);
    const contentId = addObject(`<< /Length ${Buffer.byteLength(content, "utf8")} >>\nstream\n${content}\nendstream`);
    const pageId = addObject(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    pageIds.push(pageId);
  }

  objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((pageId) => `${pageId} 0 R`).join(" ")}] /Count ${pageIds.length} >>`;
  const chunks = ["%PDF-1.4\n"];
  const offsets = [0];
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

function wrapLine(value: string, maxChars: number) {
  const wrapped: string[] = [];
  for (const sourceLine of String(value || " ").split("\n")) {
    if (!sourceLine.trim()) {
      wrapped.push("");
      continue;
    }
    let current = "";
    for (const word of sourceLine.split(/\s+/)) {
      if ((current + " " + word).trim().length > maxChars) {
        wrapped.push(current);
        current = word;
      } else {
        current = `${current} ${word}`.trim();
      }
    }
    wrapped.push(current);
  }
  return wrapped;
}

function renderPdfContent(lines: string[], pageHeight: number, margin: number, lineHeight: number) {
  const headings = new Set(["Itinerary Summary", "Trip Overview", "Tour Highlights", "Detailed Itinerary", "Hotels Offered", "Custom Sections", "Inclusions", "Exclusions", "Terms", "Day Planner"]);
  const commands = ["BT", "/F1 11 Tf"];
  let y = pageHeight - margin;
  for (const [index, line] of lines.entries()) {
    const fontSize = index === 0 ? 18 : headings.has(line) ? 13 : 11;
    commands.push(`/F1 ${fontSize} Tf`, `1 0 0 1 ${margin} ${y} Tm`, `(${escapePdfText(line)}) Tj`);
    y -= lineHeight + (fontSize > 11 ? 4 : 0);
  }
  commands.push("ET");
  return commands.join("\n");
}

function escapePdfText(value: string) {
  return value.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, "").replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}
