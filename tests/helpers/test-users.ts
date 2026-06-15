export const testUsers = {
  superAdmin: {
    id: "22222222-2222-2222-2222-222222222222",
    userRole: "SUPER_ADMIN" as const
  },
  agencyAdmin: {
    id: "33333333-3333-3333-3333-333333333333",
    agencyId: "11111111-1111-1111-1111-111111111111",
    userRole: "AGENCY_ADMIN" as const
  },
  staff: {
    id: "44444444-4444-4444-4444-444444444444",
    agencyId: "11111111-1111-1111-1111-111111111111",
    userRole: "STAFF" as const
  },
  driver: {
    id: "55555555-5555-5555-5555-555555555555",
    agencyId: "11111111-1111-1111-1111-111111111111",
    userRole: "DRIVER" as const
  }
};
