import { PublicFooter } from "@/features/public-site/components/public-footer";
import { PublicNavbar } from "@/features/public-site/components/public-navbar";
import { getPublicAgencyContext } from "@/features/public-site/public.service";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const agency = await getPublicAgencyContext();
  return <div className="min-h-screen bg-white"><PublicNavbar agency={agency} />{children}<PublicFooter agency={agency} /></div>;
}
