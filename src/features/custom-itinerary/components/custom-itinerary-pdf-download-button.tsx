"use client";

import { Download } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CustomItineraryPdfDownloadButton({ id, size = "md" }: { id: string; size?: "sm" | "md" }) {
  return (
    <Link href={`/agency/custom-itineraries/${id}/print`} target="_blank">
      <Button type="button" variant="outline" size={size}>
        <Download className="h-4 w-4" /> PDF
      </Button>
    </Link>
  );
}
