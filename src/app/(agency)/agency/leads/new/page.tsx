import { redirect } from "next/navigation";

export default async function NewLeadPage() {
  redirect("/agency/leads/create");
}
