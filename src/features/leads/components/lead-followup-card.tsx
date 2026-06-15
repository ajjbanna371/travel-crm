import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { completeLeadFollowUpAction, createLeadFollowUpAction } from "../leads.actions";
type FollowUp = { id: string; leadId: string; title: string; notes: string | null; followUpAt: Date; isCompleted: boolean };
export function LeadFollowupCard({ leadId, followUps }: { leadId: string; followUps: FollowUp[] }) {
  const next = followUps.find((f) => !f.isCompleted);
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Follow-ups</CardTitle></CardHeader><CardContent className="space-y-4 p-4 pt-0">{next ? <div className="rounded-lg border p-3 text-sm"><p className="font-medium">{next.title}</p><p className={next.followUpAt < new Date() ? "text-red-600" : "text-muted-foreground"}>{next.followUpAt.toLocaleString("en-IN")}</p><form action={completeLeadFollowUpAction as unknown as (fd: FormData) => Promise<void>} className="mt-2"><input type="hidden" name="leadId" value={leadId} /><input type="hidden" name="followUpId" value={next.id} /><Button size="sm" variant="outline">Complete</Button></form></div> : <div className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No follow-ups scheduled for this lead.</div>}<form action={createLeadFollowUpAction as unknown as (fd: FormData) => Promise<void>} className="grid gap-2"><input type="hidden" name="leadId" value={leadId} /><Input name="title" placeholder="Follow-up title" required /><Input name="followUpAt" type="datetime-local" required /><Textarea name="notes" placeholder="Notes" /><Button size="sm">Add follow-up</Button></form></CardContent></Card>;
}
