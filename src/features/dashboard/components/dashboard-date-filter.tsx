import { RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { DashboardDateRange } from "../dashboard.types";

export function DashboardDateFilter({ dateRange }: { dateRange: DashboardDateRange }) {
  return (
    <form className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <Select name="range" defaultValue={dateRange.key} className="w-full sm:w-44">
        <option value="today">Today</option>
        <option value="last_7_days">Last 7 Days</option>
        <option value="last_30_days">Last 30 Days</option>
        <option value="this_month">This Month</option>
        <option value="last_month">Last Month</option>
        <option value="this_year">This Year</option>
        <option value="custom">Custom Range</option>
      </Select>
      <Input name="from" type="date" defaultValue={dateRange.from.toISOString().slice(0, 10)} className="sm:w-40" />
      <Input name="to" type="date" defaultValue={dateRange.to.toISOString().slice(0, 10)} className="sm:w-40" />
      <Button variant="outline" type="submit"><RefreshCcw className="h-4 w-4" /> Refresh</Button>
    </form>
  );
}
