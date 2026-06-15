import { describe, expect, it } from "vitest";
import { expandPermissionPatterns } from "@/features/permissions/permissions.constants";

describe("permissions", () => {
  it("expands permission patterns", () => {
    expect(expandPermissionPatterns(["lead.*"])).toContain("lead.view");
  });

  it("keeps exact permission keys", () => {
    expect(expandPermissionPatterns(["audit.view"])).toEqual(["audit.view"]);
  });
});
