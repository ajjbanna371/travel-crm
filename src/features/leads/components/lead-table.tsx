"use client";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { ChevronDown, Edit, Eye, FileText, Mail, MoreHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { sendLeadPackageGmailAction } from "../leads.actions";
import { LeadAssignmentDialog } from "./lead-assignment-dialog";
import { LeadConvertDialog } from "./lead-convert-dialog";
import { LeadDeleteDialog } from "./lead-delete-dialog";
import { LeadSourceBadge } from "./lead-source-badge";
import { LeadStatusBadge } from "./lead-status-badge";
type Row = { id: string; name: string; phone: string; email: string | null; destination: string | null; pickupLocation: string | null; dropLocation: string | null; travelDate: Date | null; tripEndDate: Date | null; vehicleType: string | null; adults: number; children: number; source: string; websitePage?: string | null; websiteFormName?: string | null; requestedBenefits?: string | null; assignedStaffName: string | null; status: string };

function LeadRowActions({ leadId, staff, packages }: { leadId: string; staff: { id: string; name: string }[]; packages: { id: string; title: string }[] }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function onPointerDown(event: MouseEvent | TouchEvent) {
      if (!menuRef.current) return;
      if (!menuRef.current.contains(event.target as Node)) setOpen(false);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <div ref={menuRef} className="relative flex items-center justify-end gap-2">
      <Link href={`/agency/leads/${leadId}`}>
        <Button size="sm" variant="outline" className="h-8 px-2.5">
          <Eye className="h-4 w-4" /> View
        </Button>
      </Link>
      <Button type="button" size="sm" variant="outline" className="h-8 px-2.5" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        <MoreHorizontal className="h-4 w-4" />
        Actions
        <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
      </Button>
      {open ? (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-lg border bg-card p-1.5 shadow-xl">
          <div className="space-y-1">
            <Link href={`/agency/leads/${leadId}/edit`} className="block">
              <Button size="sm" variant="ghost" className="w-full justify-start px-2.5" onClick={() => setOpen(false)}>
                <Edit className="h-4 w-4" /> Edit lead
              </Button>
            </Link>
            <Link href={`/agency/proforma-invoices/new?leadId=${leadId}`} className="block">
              <Button size="sm" variant="ghost" className="w-full justify-start px-2.5" onClick={() => setOpen(false)}>
                <FileText className="h-4 w-4" /> Proforma
              </Button>
            </Link>
            <Link href={`/agency/bookings/new?leadId=${leadId}`} className="block">
              <Button size="sm" variant="ghost" className="w-full justify-start px-2.5" onClick={() => setOpen(false)}>
                <FileText className="h-4 w-4" /> Create Booking
              </Button>
            </Link>
            <LeadAssignmentDialog leadId={leadId} staff={staff} triggerClassName="w-full justify-start border-0 bg-transparent px-2.5 shadow-none hover:bg-accent" />
            <LeadConvertDialog leadId={leadId} packages={packages} triggerClassName="w-full justify-start border-0 bg-transparent px-2.5 shadow-none hover:bg-accent" />
            <form action={sendLeadPackageGmailAction as unknown as (fd: FormData) => Promise<void>}>
              <input type="hidden" name="leadId" value={leadId} />
              <Button size="sm" variant="ghost" className="w-full justify-start px-2.5" onClick={() => setOpen(false)}>
                <Mail className="h-4 w-4" /> Send Gmail
              </Button>
            </form>
            <LeadDeleteDialog leadId={leadId} triggerClassName="w-full justify-start bg-transparent px-2.5 text-destructive shadow-none hover:bg-destructive/10" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function columns(staff: { id: string; name: string }[], packages: { id: string; title: string }[]): ColumnDef<Row>[] {
return [
  { accessorKey: "name", header: "Lead", cell: ({ row }) => <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.phone} · {row.original.email || "No email"}</p></div> },
  { accessorKey: "destination", header: "Destination", cell: ({ row }) => <div className="text-sm"><p>{row.original.destination || "-"}</p><p className="text-xs text-muted-foreground">{row.original.pickupLocation || "Pickup not set"}{row.original.dropLocation ? ` · ${row.original.dropLocation}` : ""}</p></div> },
  { accessorKey: "travelDate", header: "Trip Dates", cell: ({ row }) => [row.original.travelDate?.toLocaleDateString("en-IN"), row.original.tripEndDate?.toLocaleDateString("en-IN")].filter(Boolean).join(" to ") || "-" },
  { id: "travellers", header: "Travellers", cell: ({ row }) => `${row.original.adults} adult${row.original.adults === 1 ? "" : "s"}${row.original.children ? `, ${row.original.children} child${row.original.children === 1 ? "" : "ren"}` : ""}` },
  { accessorKey: "vehicleType", header: "Vehicle", cell: ({ row }) => row.original.vehicleType || "-" },
  { id: "websiteContext", header: "Website Context", cell: ({ row }) => row.original.source === "WEBSITE" ? <div className="max-w-56 text-sm"><p>{row.original.websiteFormName || "Website lead"}</p><p className="truncate text-xs text-muted-foreground">{row.original.websitePage || row.original.requestedBenefits || "No website details"}</p></div> : "-" },
  { accessorKey: "source", header: "Source", cell: ({ row }) => <LeadSourceBadge source={row.original.source} /> },
  { accessorKey: "assignedStaffName", header: "Assigned Staff", cell: ({ row }) => row.original.assignedStaffName || "Unassigned" },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <LeadStatusBadge status={row.original.status} /> },
  { id: "actions", header: () => <span className="block text-right">Actions</span>, cell: ({ row }) => <LeadRowActions leadId={row.original.id} staff={staff} packages={packages} /> }
];
}
export function LeadTable({ leads, staff, packages }: { leads: Row[]; staff: { id: string; name: string }[]; packages: { id: string; title: string }[] }) { return <DataTable columns={columns(staff, packages)} data={leads} searchPlaceholder="Filter visible lead rows..." />; }
