import { describe, expect, it } from "vitest";
import { getAgencyStorageUsage } from "@/features/billing/billing.usage";

describe("billing", () => {
  it("exports a callable storage usage helper", () => {
    expect(typeof getAgencyStorageUsage).toBe("function");
  });
});
