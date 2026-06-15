import { describe, expect, it } from "vitest";
import { FILE_UPLOAD_CONFIG } from "@/features/files/files.constants";
import { validateMimeType, validateFileSize, sanitizeFileName } from "@/features/files/files.security";

describe("file security", () => {
  it("sanitizes file names", () => {
    expect(sanitizeFileName("../Hello world.pdf")).toMatch(/Hello-world\.pdf/);
  });

  it("validates mime type", () => {
    expect(() => validateMimeType(new File(["x"], "x.pdf", { type: "application/pdf" }), FILE_UPLOAD_CONFIG.ITINERARY_PDF.allowedTypes)).not.toThrow();
    expect(() => validateMimeType(new File(["x"], "x.html", { type: "text/html" }), FILE_UPLOAD_CONFIG.ITINERARY_PDF.allowedTypes)).toThrow();
  });

  it("validates file size", () => {
    expect(() => validateFileSize(new File([new Uint8Array(10)], "a.pdf", { type: "application/pdf" }), "ITINERARY_PDF")).not.toThrow();
  });
});
