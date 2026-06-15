import type { InferSelectModel } from "drizzle-orm";
import type { agencies, users } from "@/db/schema";

export type AuthRole = "SUPER_ADMIN" | "AGENCY_ADMIN" | "STAFF" | "DRIVER" | "CUSTOMER";

export type AuthSession = {
  userId: string;
  agencyId: string | null;
  userRole: AuthRole;
  roleId: string | null;
  email: string;
  name: string;
};

export type AuthAgency = Pick<InferSelectModel<typeof agencies>, "id" | "name" | "slug" | "status">;

export type AuthUser = Pick<
  InferSelectModel<typeof users>,
  "id" | "agencyId" | "name" | "email" | "mobile" | "userRole" | "roleId" | "isActive"
> & {
  agency: AuthAgency | null;
};

export type AuthResult =
  | {
      ok: true;
      session: AuthSession;
      redirectTo: string;
    }
  | {
      ok: false;
      error: string;
    };
