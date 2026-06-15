"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardEmptyState } from "./dashboard-empty-state";

export function RevenueChart({ data, title = "Sales by Month" }: { data: Array<{ month?: string; value: number }>; title?: string }) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="p-4"><CardTitle className="text-base">{title}</CardTitle></CardHeader>
      <CardContent className="h-80 p-4 pt-0">
        {data.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Area type="monotone" dataKey="value" stroke="#2563eb" fill="#2563eb22" strokeWidth={2} /></AreaChart></ResponsiveContainer> : <DashboardEmptyState title="No revenue yet" description="Paid payments in the selected date range will appear here." />}
      </CardContent>
    </Card>
  );
}
