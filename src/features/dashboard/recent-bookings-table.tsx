"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { DataTable } from "@/components/tables/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BookingRow } from "@/features/dashboard/mock-data";

const bookingColumns: ColumnDef<BookingRow>[] = [
  {
    id: "select",
    header: ({ table }) => <input type="checkbox" checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} aria-label="Select all rows" />,
    cell: ({ row }) => <input type="checkbox" checked={row.getIsSelected()} onChange={row.getToggleSelectedHandler()} aria-label="Select row" />
  },
  { accessorKey: "id", header: "Booking" },
  { accessorKey: "customer", header: "Customer" },
  { accessorKey: "destination", header: "Destination" },
  { accessorKey: "date", header: "Departure" },
  { accessorKey: "value", header: "Value" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const status = row.original.status;
      return <StatusBadge tone={status === "Confirmed" ? "success" : status === "Pending" ? "warning" : "info"}>{status}</StatusBadge>;
    }
  },
  {
    id: "actions",
    cell: () => (
      <Button variant="ghost" size="icon" aria-label="Open row actions">
        <MoreHorizontal className="h-4 w-4" />
      </Button>
    )
  }
];

export function RecentBookingsTable({ data }: { data: BookingRow[] }) {
  return <DataTable columns={bookingColumns} data={data} searchPlaceholder="Filter bookings..." />;
}
