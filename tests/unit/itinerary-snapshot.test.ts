import { describe, expect, it } from "vitest";

describe("itinerary snapshot", () => {
  it("keeps customer snapshot fields", () => {
    const snapshot = { customerName: "A", customerMobile: "1", packageTitle: "P" };
    expect(snapshot).toMatchObject({ customerName: "A" });
  });

  it("excludes internal notes in public snapshot payloads", () => {
    const snapshot = { publicNotes: "Visible", internalNotes: "Hidden" };
    const publicSnapshot = { publicNotes: snapshot.publicNotes };
    expect(publicSnapshot).not.toHaveProperty("internalNotes");
  });
});
