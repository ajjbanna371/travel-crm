import type { AuthAgency } from "@/features/auth/auth.types";

export type AgencyStatus = "PENDING" | "ACTIVE" | "INACTIVE" | "SUSPENDED" | "EXPIRED" | "REJECTED";

export class AgencyStatusError extends Error {
  constructor(
    public status: AgencyStatus,
    message: string
  ) {
    super(message);
    this.name = "AgencyStatusError";
  }
}

export const agencyBlockedMessages: Record<Exclude<AgencyStatus, "ACTIVE">, string> = {
  PENDING: "Your agency account is pending approval.",
  INACTIVE: "Your agency account is inactive.",
  SUSPENDED: "Your agency account has been suspended.",
  EXPIRED: "Your agency subscription has expired.",
  REJECTED: "Your agency request was rejected."
};

export function assertAgencyIsActive(agency: Pick<AuthAgency, "status"> | null | undefined) {
  if (!agency) {
    throw new AgencyStatusError("INACTIVE", "Your agency account is inactive.");
  }

  if (agency.status !== "ACTIVE") {
    throw new AgencyStatusError(agency.status, agencyBlockedMessages[agency.status]);
  }
}
