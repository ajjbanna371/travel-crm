"use client";

import { Printer } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export function CustomItineraryPrintControls() {
  useEffect(() => {
    const handle = window.setTimeout(() => window.print(), 600);
    return () => window.clearTimeout(handle);
  }, []);

  return (
    <div className="print-page-controls sticky top-4 z-40 mb-4 flex justify-end gap-2">
      <Button type="button" variant="outline" onClick={() => window.print()}>
        <Printer className="h-4 w-4" /> Save as PDF
      </Button>
    </div>
  );
}
