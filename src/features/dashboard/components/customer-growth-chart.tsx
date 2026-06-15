"use client";

import { Line, LineChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardEmptyState } from "./dashboard-empty-state";

export function CustomerGrowthChart({ data }: { data: Array<{ month?: string; value: number }> }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Customer Growth</CardTitle></CardHeader><CardContent className="h-72 p-4 pt-0">{data.length ? <ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Line dataKey="value" stroke="#0f766e" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer> : <DashboardEmptyState title="No customers" description="Customer growth appears as records are added." ctaLabel="Add customer" href="/agency/dashboard/customers/new" />}</CardContent></Card>;
}
