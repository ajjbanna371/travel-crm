"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/tables/data-table";
import { GpsFreshnessBadge, GpsStatusBadge } from "./gps-status-badge";
import { GpsMappingDeleteButton, GpsSyncButton } from "./gps-sync-button";

type Row = {
  id: string;
  vehicleName: string;
  vehicleNumber: string;
  providerName: string;
  providerActive: boolean;
  deviceId: string;
  lastLatitude: string | null;
  lastLongitude: string | null;
  lastSpeed: string | null;
  lastLocationAt: Date | null;
  isStale: boolean;
};

function columns(canManage: boolean, canSync: boolean): ColumnDef<Row>[] { return [
  { accessorKey: "deviceId", header: "Device", cell: ({ row }) => <div><p className="font-medium">{row.original.deviceId}</p><p className="text-xs text-muted-foreground">{row.original.providerName}</p></div> },
  { accessorKey: "vehicleNumber", header: "Vehicle", cell: ({ row }) => <div><p>{row.original.vehicleName}</p><p className="text-xs text-muted-foreground">{row.original.vehicleNumber}</p></div> },
  { id: "location", header: "Location", cell: ({ row }) => row.original.lastLatitude && row.original.lastLongitude ? `${row.original.lastLatitude}, ${row.original.lastLongitude}` : "-" },
  { accessorKey: "lastSpeed", header: "Speed", cell: ({ row }) => row.original.lastSpeed ? `${row.original.lastSpeed} km/h` : "-" },
  { accessorKey: "lastLocationAt", header: "Last location", cell: ({ row }) => row.original.lastLocationAt?.toLocaleString("en-IN") ?? "Never" },
  { id: "freshness", header: "Freshness", cell: ({ row }) => <GpsFreshnessBadge stale={row.original.isStale} /> },
  { accessorKey: "providerActive", header: "Provider", cell: ({ row }) => <GpsStatusBadge active={row.original.providerActive} /> },
  { id: "actions", header: "Actions", cell: ({ row }) => <div className="flex flex-wrap gap-2">{canSync ? <GpsSyncButton mappingId={row.original.id} /> : null}{canManage ? <GpsMappingDeleteButton mappingId={row.original.id} /> : null}</div> }
]; }

export function GpsMappingTable({ mappings, canManage = false, canSync = false }: { mappings: Row[]; canManage?: boolean; canSync?: boolean }) {
  return <DataTable columns={columns(canManage, canSync)} data={mappings} searchPlaceholder="Filter GPS mappings..." />;
}
