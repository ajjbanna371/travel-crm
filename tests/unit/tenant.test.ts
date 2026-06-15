import { describe, expect, it } from "vitest";
import { assertSameAgency } from "../helpers/tenant-helpers";
import { getDashboardPathByRole } from "@/lib/auth";

describe("tenant", () => {
  it("allows same agency access", () => {
    expect(() => assertSameAgency("agency-1", "agency-1")).not.toThrow();
  });

  it("blocks cross-tenant access", () => {
    expect(() => assertSameAgency("agency-2", "agency-1")).toThrow("Tenant access denied.");
  });

  it("routes roles to dashboards", () => {
    expect(getDashboardPathByRole("CUSTOMER")).toBe("/");
  });
});
