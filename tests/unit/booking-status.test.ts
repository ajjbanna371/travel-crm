import { describe, expect, it } from "vitest";
import { BOOKING_STATUS_TRANSITIONS } from "@/features/bookings/bookings.constants";

describe("booking status transitions", () => {
  it("allows inquiry to move to discussion", () => {
    expect(BOOKING_STATUS_TRANSITIONS.INQUIRY_RECEIVED).toContain("UNDER_DISCUSSION");
  });

  it("locks completed bookings", () => {
    expect(BOOKING_STATUS_TRANSITIONS.COMPLETED).toHaveLength(0);
  });
});
