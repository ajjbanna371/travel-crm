"use client";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import { Edit, Eye, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/tables/data-table";
import { BookingAssignmentDialog } from "./booking-assignment-dialog";
import { BookingDeleteDialog } from "./booking-delete-dialog";
import { BookingStatusBadge } from "./booking-status-badge";
import { PaymentStatusBadge } from "./payment-status-badge";
import { TripStatusBadge } from "./trip-status-badge";
import type { BookingListRow } from "../bookings.types";
type DriverOption = { id: string; name: string; mobile: string; status: string };
type VehicleOption = { id: string; name: string; number: string; status: string };
type StaffOption = { id: string; name: string };
function columns(drivers: DriverOption[], vehicles: VehicleOption[], staff: StaffOption[]): ColumnDef<BookingListRow>[] {
return [
  { accessorKey: "bookingNumber", header: "Booking", cell: ({ row }) => <div><p className="font-medium">{row.original.bookingNumber}</p><p className="text-xs text-muted-foreground">{row.original.createdAt.toLocaleDateString("en-IN")}</p></div> },
  { accessorKey: "customerName", header: "Customer", cell: ({ row }) => <div><p>{row.original.customerName}</p><p className="text-xs text-muted-foreground">{row.original.customerMobile}</p></div> },
  { accessorKey: "packageTitle", header: "Package", cell: ({ row }) => row.original.packageTitle || "Custom" },
  { accessorKey: "travelDate", header: "Travel", cell: ({ row }) => row.original.travelDate.toLocaleDateString("en-IN") },
  { accessorKey: "returnDate", header: "Return", cell: ({ row }) => row.original.returnDate?.toLocaleDateString("en-IN") ?? "-" },
  { accessorKey: "passengers", header: "Pax" },
  { accessorKey: "bookingAmount", header: "Amount", cell: ({ row }) => `₹${Number(row.original.bookingAmount).toLocaleString("en-IN")}` },
  { accessorKey: "advanceAmount", header: "Paid", cell: ({ row }) => `₹${Number(row.original.advanceAmount).toLocaleString("en-IN")}` },
  { accessorKey: "pendingAmount", header: "Pending", cell: ({ row }) => `₹${Number(row.original.pendingAmount).toLocaleString("en-IN")}` },
  { accessorKey: "paymentStatus", header: "Payment", cell: ({ row }) => <PaymentStatusBadge status={row.original.paymentStatus} /> },
  { accessorKey: "bookingStatus", header: "Status", cell: ({ row }) => <BookingStatusBadge status={row.original.bookingStatus} /> },
  { accessorKey: "tripStatus", header: "Trip", cell: ({ row }) => <TripStatusBadge status={row.original.tripStatus} /> },
  { accessorKey: "assignedStaffName", header: "Staff", cell: ({ row }) => row.original.assignedStaffName || "-" },
  { id: "actions", header: () => <span className="sr-only">Actions</span>, cell: ({ row }) => (
    <div className="flex w-[170px] items-center justify-end gap-1">
      <Button asChild size="icon" variant="outline" className="h-8 w-8" title="View booking" aria-label="View booking">
        <Link href={`/agency/bookings/${row.original.id}`}><Eye className="h-4 w-4" /></Link>
      </Button>
      <Button asChild size="icon" variant="outline" className="h-8 w-8" title="Edit booking" aria-label="Edit booking">
        <Link href={`/agency/bookings/${row.original.id}/edit`}><Edit className="h-4 w-4" /></Link>
      </Button>
      <BookingAssignmentDialog
        bookingId={row.original.id}
        bookingNumber={row.original.bookingNumber}
        assignedDriverId={row.original.assignedDriverId}
        assignedVehicleId={row.original.assignedVehicleId}
        assignedStaffId={row.original.assignedStaffId}
        drivers={drivers}
        vehicles={vehicles}
        staff={staff}
        triggerClassName="h-8 w-8 px-0"
      />
      <BookingDeleteDialog bookingId={row.original.id} compact />
    </div>
  ) }
];
}
export function BookingTable({ bookings, drivers, vehicles, staff }: { bookings: BookingListRow[]; drivers: DriverOption[]; vehicles: VehicleOption[]; staff: StaffOption[] }) {
  return <DataTable columns={columns(drivers, vehicles, staff)} data={bookings} searchPlaceholder="Filter visible bookings..." />;
}
