"use client";

import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/tables/data-table";
import { FASTAG_PAYMENT_MODE_LABELS } from "../fastag.constants";

type FastagTransactionPayload = {
  paymentMode?: keyof typeof FASTAG_PAYMENT_MODE_LABELS;
  balanceDeducted?: boolean;
  driverName?: string | null;
  notes?: string | null;
};

type Row = { id: string; fastagId: string; vehicleNumber: string; amount: string; tollPlaza: string; transactionDate: Date; providerTransactionId: string | null; rawPayload?: FastagTransactionPayload | null };

const columns: ColumnDef<Row>[] = [
  { accessorKey: "tollPlaza", header: "Toll plaza" },
  { accessorKey: "fastagId", header: "FASTag" },
  { accessorKey: "vehicleNumber", header: "Vehicle" },
  { id: "paymentMode", header: "Payment", cell: ({ row }) => {
    const payload = row.original.rawPayload;
    const mode = payload?.paymentMode;
    const label = mode ? FASTAG_PAYMENT_MODE_LABELS[mode] : "FASTag deduction";
    return <div><p className="font-medium">{label}</p>{payload?.driverName ? <p className="text-xs text-muted-foreground">{payload.driverName}</p> : null}{payload?.notes ? <p className="text-xs text-muted-foreground">{payload.notes}</p> : null}</div>;
  } },
  { accessorKey: "amount", header: "Amount", cell: ({ row }) => `₹${Number(row.original.amount).toLocaleString("en-IN")}` },
  { accessorKey: "transactionDate", header: "Date", cell: ({ row }) => row.original.transactionDate.toLocaleString("en-IN") },
  { accessorKey: "providerTransactionId", header: "Provider Ref", cell: ({ row }) => row.original.providerTransactionId ?? "-" }
];

export function FastagTransactionTable({ transactions }: { transactions: Row[] }) {
  return <DataTable columns={columns} data={transactions} searchPlaceholder="Filter FASTag transactions..." />;
}
