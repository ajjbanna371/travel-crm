"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardEmptyState } from "./dashboard-empty-state";

const COLORS = ["#f59e0b", "#2563eb", "#4f46e5", "#10b981", "#06b6d4", "#22c55e", "#8b5cf6", "#f97316", "#ef4444"];

export function BookingStatusChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <Card className="rounded-2xl">
      <CardHeader className="p-4"><CardTitle className="text-base">Booking Status Distribution</CardTitle></CardHeader>
      <CardContent className="h-80 p-4 pt-0">
        {data.length ? <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" nameKey="name" innerRadius={56} outerRadius={92}>{data.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer> : <DashboardEmptyState title="No bookings" description="Create your first booking to start tracking trips." ctaLabel="Create booking" href="/agency/dashboard/bookings/new" />}
      </CardContent>
    </Card>
  );
}
