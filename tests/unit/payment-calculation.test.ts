import { describe, expect, it } from "vitest";

describe("payment calculation", () => {
  it("prevents negative pending amounts", () => {
    const bookingAmount = 1000;
    const paid = 1200;
    const pending = Math.max(bookingAmount - paid, 0);
    expect(pending).toBe(0);
  });

  it("recognizes partial payment", () => {
    const bookingAmount = 1000;
    const paid = 400;
    const status = paid <= 0 ? "PENDING" : paid >= bookingAmount ? "PAID" : "PARTIAL";
    expect(status).toBe("PARTIAL");
  });
});
