"use client";

import { Play, Trash2 } from "lucide-react";
import { useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { ColumnDef } from "@tanstack/react-table";
import { Select } from "@/components/ui/select";
import { applyItineraryTemplateAction, deleteItineraryTemplateAction } from "../itinerary.actions";

type TemplateRow = { id: string; name: string; description: string | null; sourcePackageTitle: string | null; daysCount: number; createdAt: Date };
type PackageOption = { id: string; title: string };

function columns(packages: PackageOption[]): ColumnDef<TemplateRow>[] {
  return [
  { accessorKey: "name", header: "Template", cell: ({ row }) => <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.description || "No description"}</p></div> },
  { accessorKey: "sourcePackageTitle", header: "Source package", cell: ({ row }) => row.original.sourcePackageTitle || "-" },
  { accessorKey: "daysCount", header: "Days" },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => row.original.createdAt.toLocaleDateString("en-IN") },
  { id: "actions", header: "Actions", cell: ({ row }) => <div className="flex flex-wrap gap-2"><ApplyTemplateButton templateId={row.original.id} packages={packages} /><DeleteTemplateButton templateId={row.original.id} /></div> }
  ];
}

function ApplyTemplateButton({ templateId, packages }: { templateId: string; packages: PackageOption[] }) {
  const [pending, startTransition] = useTransition();
  return <form className="flex flex-wrap gap-2" onSubmit={(event) => { event.preventDefault(); const fd = new FormData(event.currentTarget); fd.set("templateId", templateId); startTransition(async () => { const result = await applyItineraryTemplateAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); }); }}><Select name="packageId" className="h-8 w-44" required><option value="">Apply to package</option>{packages.map((pkg) => <option key={pkg.id} value={pkg.id}>{pkg.title}</option>)}</Select><Select name="mode" className="h-8 w-28" defaultValue="append"><option value="append">Append</option><option value="replace">Replace</option></Select><Button size="sm" variant="outline" disabled={pending}><Play className="h-4 w-4" /> Apply</Button></form>;
}

function DeleteTemplateButton({ templateId }: { templateId: string }) {
  const [pending, startTransition] = useTransition();
  return <Button size="sm" variant="danger" disabled={pending} onClick={() => startTransition(async () => { const fd = new FormData(); fd.set("templateId", templateId); const result = await deleteItineraryTemplateAction(fd); if (!result.success) toast.error(result.error); else toast.success(result.message); })}><Trash2 className="h-4 w-4" /> Delete</Button>;
}

export function ItineraryTemplateTable({ templates, packages }: { templates: TemplateRow[]; packages: PackageOption[] }) {
  return <DataTable columns={columns(packages)} data={templates} searchPlaceholder="Filter templates..." />;
}
