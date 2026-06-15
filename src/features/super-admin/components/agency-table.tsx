"use client";

import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { ArrowUpDown, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { AgencyApprovalDialog } from "./agency-approval-dialog";
import { AgencyRejectionDialog } from "./agency-rejection-dialog";
import { AgencyStatusBadge } from "./agency-status-badge";
import type { AgencyStatus } from "../super-admin.types";

type AgencyPlanOption = { id: string; name: string };

type AgencyRow = {
  id: string;
  name: string;
  slug: string;
  ownerName: string;
  ownerEmail: string;
  city: string | null;
  state: string | null;
  status: AgencyStatus;
  planName: string | null;
  subscriptionStatus: string | null;
  createdAt: Date;
};

type AgencyTableMeta = {
  plans?: AgencyPlanOption[];
  showApprovalActions?: boolean;
};

function SortButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 font-semibold">
      {label}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  );
}

const columns: ColumnDef<AgencyRow>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <SortButton label="Agency" onClick={() => column.toggleSorting(column.getIsSorted() === "asc")} />,
    cell: ({ row }) => (
      <div>
        <p className="font-medium">{row.original.name}</p>
        <p className="text-xs text-muted-foreground">{row.original.slug}</p>
      </div>
    )
  },
  { accessorKey: "ownerEmail", header: "Owner", cell: ({ row }) => <div><p>{row.original.ownerName}</p><p className="text-xs text-muted-foreground">{row.original.ownerEmail}</p></div> },
  { accessorKey: "status", header: "Status", cell: ({ row }) => <AgencyStatusBadge status={row.original.status} /> },
  { accessorKey: "planName", header: "Plan", cell: ({ row }) => row.original.planName || "Unassigned" },
  { accessorKey: "city", header: "Location", cell: ({ row }) => [row.original.city, row.original.state].filter(Boolean).join(", ") || "-" },
  { accessorKey: "createdAt", header: "Created", cell: ({ row }) => new Intl.DateTimeFormat("en-IN").format(row.original.createdAt) },
  {
    id: "actions",
    header: "",
    cell: ({ row, table }) => {
      const meta = table.options.meta as AgencyTableMeta | undefined;
      const showApprovalActions = meta?.showApprovalActions && row.original.status === "PENDING";

      return (
        <div className="flex flex-wrap justify-end gap-2">
          {showApprovalActions ? <AgencyApprovalDialog agencyId={row.original.id} plans={meta?.plans ?? []} /> : null}
          {showApprovalActions ? <AgencyRejectionDialog agencyId={row.original.id} /> : null}
          <Link href={`/super-admin/agencies/${row.original.id}`}>
            <Button variant="outline" size="sm"><Eye className="h-4 w-4" /> View</Button>
          </Link>
        </div>
      );
    }
  }
];

export function AgencyTable({
  agencies,
  plans = [],
  showApprovalActions = false
}: {
  agencies: AgencyRow[];
  plans?: AgencyPlanOption[];
  showApprovalActions?: boolean;
}) {
  return <DataTable columns={columns} data={agencies} searchPlaceholder="Search agencies, slug, owner..." meta={{ plans, showApprovalActions }} />;
}
