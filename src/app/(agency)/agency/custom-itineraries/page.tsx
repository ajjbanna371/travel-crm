/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { Clock, Eye, Link2, Pencil, Plus, Tags } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { requirePermission } from "@/lib/permissions";
import { requireTenant } from "@/lib/tenant";
import { CustomItineraryDeleteButton } from "@/features/custom-itinerary/components/custom-itinerary-delete-button";
import { CustomItineraryPdfDownloadButton } from "@/features/custom-itinerary/components/custom-itinerary-pdf-download-button";
import { listCustomItineraries } from "@/features/custom-itinerary/custom-itinerary.service";

export default async function CustomItinerariesPage() {
  const tenant = await requireTenant();
  await requirePermission("itinerary.view");
  const itineraries = await listCustomItineraries({ agencyId: tenant.agencyId, userId: tenant.userId });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <PageHeader eyebrow="Travel" title="Custom Itineraries" description="Build fully customized day-wise itineraries outside package templates." />
        <Link href="/agency/custom-itineraries/new"><Button><Plus className="h-4 w-4" /> New custom itinerary</Button></Link>
      </div>
      {itineraries.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {itineraries.map((itinerary) => (
            <Card key={itinerary.id} className="rounded-xl">
              {itinerary.coverImageUrl ? <img src={itinerary.coverImageUrl} alt="" className="h-36 w-full rounded-t-xl object-cover" /> : null}
              <CardContent className="space-y-4 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/agency/custom-itineraries/${itinerary.id}`} className="font-semibold hover:text-primary">{itinerary.title}</Link>
                    <p className="mt-1 truncate text-sm text-muted-foreground">{itinerary.destinationCovered || "Destination covered pending"}</p>
                  </div>
                  <StatusBadge>{itinerary.status}</StatusBadge>
                </div>
                <div className="grid gap-2 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><Tags className="h-4 w-4" /> {itinerary.category || "Category pending"}</p>
                  <p className="flex items-center gap-2"><Link2 className="h-4 w-4" /> {itinerary.slug}</p>
                  <p className="flex items-center gap-2"><Clock className="h-4 w-4" /> {itinerary.duration || "Duration pending"}</p>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/agency/custom-itineraries/${itinerary.id}`}><Button variant="outline" size="sm"><Eye className="h-4 w-4" /> View</Button></Link>
                    <Link href={`/agency/custom-itineraries/${itinerary.id}/edit`}><Button variant="outline" size="sm"><Pencil className="h-4 w-4" /> Edit</Button></Link>
                    <CustomItineraryPdfDownloadButton id={itinerary.id} size="sm" />
                  </div>
                  <CustomItineraryDeleteButton id={itinerary.id} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rounded-xl"><CardContent className="grid min-h-64 place-items-center p-6 text-center"><div><p className="font-medium">No custom itineraries yet</p><p className="mt-1 text-sm text-muted-foreground">Create a flexible itinerary without linking it to a package.</p><div className="mt-4"><Link href="/agency/custom-itineraries/new"><Button><Plus className="h-4 w-4" /> New custom itinerary</Button></Link></div></div></CardContent></Card>
      )}
    </div>
  );
}
