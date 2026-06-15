"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardEmptyState } from "./dashboard-empty-state";

export function PackageSalesChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Package-wise Sales</CardTitle></CardHeader><CardContent className="h-72 p-4 pt-0">{data.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data} layout="vertical"><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" fontSize={12} /><YAxis dataKey="name" type="category" fontSize={12} width={110} /><Tooltip /><Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} /></BarChart></ResponsiveContainer> : <DashboardEmptyState title="No package sales" description="Create travel packages to start receiving bookings." ctaLabel="Create package" href="/agency/dashboard/packages/new" />}</CardContent></Card>
  );
}
