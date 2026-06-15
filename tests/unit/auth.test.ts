import { describe, expect, it } from "vitest";
import { buildPasswordPair, getRoleRedirect } from "../helpers/auth-helpers";
import { verifySessionToken } from "@/lib/session";

describe("auth helpers", () => {
  it("hashes and verifies passwords", async () => {
    const { valid, hash } = await buildPasswordPair();
    expect(hash).toMatch(/\$2[aby]\$/);
    expect(valid).toBe(true);
  });

  it("maps role redirects", () => {
    expect(getRoleRedirect("SUPER_ADMIN")).toBe("/super-admin/dashboard");
    expect(getRoleRedirect("AGENCY_ADMIN")).toBe("/agency/dashboard");
    expect(getRoleRedirect("DRIVER")).toBe("/driver/dashboard");
  });

  it("rejects invalid JWT session tokens", async () => {
    process.env.JWT_SECRET = "test-secret";
    const session = await verifySessionToken("invalid-token");
    expect(session).toBeNull();
  });
});
