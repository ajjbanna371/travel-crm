"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DashboardEmptyState } from "./dashboard-empty-state";

export function DriverExpenseChart({ data }: { data: Array<{ month?: string; value: number }> }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Driver Expense Trend</CardTitle></CardHeader><CardContent className="h-72 p-4 pt-0">{data.length ? <ResponsiveContainer width="100%" height="100%"><BarChart data={data}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="value" fill="#f97316" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer> : <DashboardEmptyState title="No expenses" description="Approved driver expenses in the selected range will appear here." />}</CardContent></Card>;
}
