import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";

type Message = { id: string; message: string; status: string; toNumber: string; createdAt: Date };

export function CustomerCommunicationCard({ messages }: { messages: Message[] }) {
  return <Card className="rounded-2xl"><CardHeader className="p-4"><CardTitle className="text-base">Communication History</CardTitle></CardHeader><CardContent className="p-4 pt-0">{messages.length ? <div className="divide-y rounded-lg border">{messages.map((message) => <div key={message.id} className="flex justify-between gap-4 p-3 text-sm"><div><p className="line-clamp-1 font-medium">{message.message}</p><p className="text-xs text-muted-foreground">{message.toNumber} · {message.createdAt.toLocaleString("en-IN")}</p></div><StatusBadge tone="neutral">{message.status}</StatusBadge></div>)}</div> : <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">No WhatsApp or email communication yet.</div>}</CardContent></Card>;
}
