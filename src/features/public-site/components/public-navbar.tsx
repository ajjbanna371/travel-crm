import Link from "next/link";
import { Compass, LogIn, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PublicAgencyContext } from "../public.types";

export function PublicNavbar({ agency }: { agency: PublicAgencyContext }) {
  const wa = agency.whatsappNumber ? `https://wa.me/${agency.whatsappNumber.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I want to plan a trip with ${agency.agencyName}.`)}` : null;
  return (
    <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-heading font-semibold">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#4F46E5] text-white">
            <Compass className="h-5 w-5" />
          </span>
          {agency.agencyName}
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/packages">Packages</Link>
          {agency.branding.showBlogsPage ? <Link href="/blogs">Blogs</Link> : null}
          {agency.branding.showGalleryPage ? <Link href="/gallery">Gallery</Link> : null}
          <Link href="/about">About</Link>
          <Link href="/reviews">Reviews</Link>
          <Link href="/contact">Contact</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Button asChild size="sm" variant="ghost" className="hidden md:inline-flex">
            <Link href="/login">
              <LogIn className="h-4 w-4" />
              Login
            </Link>
          </Button>
          {wa ? (
            <a href={wa} rel="noreferrer" target="_blank">
              <Button size="sm" variant="outline">
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </Button>
            </a>
          ) : null}
          <Button asChild size="sm" variant="secondary" className="hidden sm:inline-flex">
            <Link href="/custom-package-request">Plan trip</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
