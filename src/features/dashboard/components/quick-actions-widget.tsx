import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { QUICK_ACTIONS } from "../dashboard.constants";

export function QuickActionsWidget({ permissions }: { permissions: string[] }) {
  const canSeeAll = permissions.includes("*");
  const actions = QUICK_ACTIONS.filter((action) => canSeeAll || permissions.includes(action.permission));
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader><CardContent className="grid gap-2 p-4 pt-0 sm:grid-cols-2 xl:grid-cols-1">{actions.length ? actions.map((action) => <Link key={action.label} href={action.href}><Button variant="outline" className="w-full justify-start"><Plus className="h-4 w-4" />{action.label}</Button></Link>) : <p className="text-sm text-muted-foreground">No quick actions available for your permissions.</p>}</CardContent></Card>;
}
