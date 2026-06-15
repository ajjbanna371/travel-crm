"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardEmptyState } from "./dashboard-empty-state";

export function LeadSourceChart({ data }: { data: Array<{ name: string; value: number }> }) {
  return (
    <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Leads by Source</CardTitle></CardHeader><CardContent className="h-72 p-4 pt-0">{data.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="value" fill="#4f46e5" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer> : <DashboardEmptyState title="No leads" description="Add leads or connect your landing page to capture inquiries." ctaLabel="Add lead" href="/agency/dashboard/leads/new" />}</CardContent></Card>
  );
}
