"use client";

import { ColumnDef } from "@tanstack/react-table";
import { CheckCircle, Power, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { deleteSubscriptionPlanAction, toggleSubscriptionPlanAction } from "../super-admin.actions";

const toggleAction = toggleSubscriptionPlanAction as unknown as (formData: FormData) => Promise<void>;
const deleteAction = deleteSubscriptionPlanAction as unknown as (formData: FormData) => Promise<void>;

type PlanRow = {
  id: string;
  name: string;
  description: string | null;
  priceMonthly: string;
  priceYearly: string;
  maxUsers: number;
  maxDrivers: number;
  maxVehicles: number;
  maxPackages: number;
  modules: string[];
  isActive: boolean;
  agencyCount: number;
};

const money = (value: string) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value));

const columns: ColumnDef<PlanRow>[] = [
  { accessorKey: "name", header: "Plan", cell: ({ row }) => <div><p className="font-medium">{row.original.name}</p><p className="text-xs text-muted-foreground">{row.original.description || "No description"}</p></div> },
  { accessorKey: "priceMonthly", header: "Monthly", cell: ({ row }) => money(row.original.priceMonthly) },
  { accessorKey: "priceYearly", header: "Yearly", cell: ({ row }) => money(row.original.priceYearly) },
  { accessorKey: "maxUsers", header: "Limits", cell: ({ row }) => `${row.original.maxUsers} users · ${row.original.maxDrivers} drivers` },
  { accessorKey: "modules", header: "Modules", cell: ({ row }) => row.original.modules.length },
  { accessorKey: "agencyCount", header: "Agencies" },
  { accessorKey: "isActive", header: "Status", cell: ({ row }) => <StatusBadge tone={row.original.isActive ? "success" : "neutral"}>{row.original.isActive ? "ACTIVE" : "INACTIVE"}</StatusBadge> },
  {
    id: "actions",
    header: "",
    cell: ({ row }) => (
      <div className="flex gap-2">
        <form action={toggleAction}>
          <input type="hidden" name="id" value={row.original.id} />
          <Button variant="outline" size="sm"><Power className="h-4 w-4" /> Toggle</Button>
        </form>
        <form action={deleteAction}>
          <input type="hidden" name="id" value={row.original.id} />
          <Button variant="danger" size="sm" disabled={row.original.agencyCount > 0}><Trash2 className="h-4 w-4" /> Delete</Button>
        </form>
      </div>
    )
  }
];

export function SubscriptionPlanTable({ plans }: { plans: PlanRow[] }) {
  return <DataTable columns={columns} data={plans} searchPlaceholder="Search plans..." />;
}
