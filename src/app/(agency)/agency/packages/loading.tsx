import { Card, CardContent } from "@/components/ui/card";

export default function PackagesLoading() {
  return <div className="space-y-6"><div className="h-20 rounded-xl bg-muted" /><div className="grid gap-3 md:grid-cols-3"><SkeletonCard /><SkeletonCard /><SkeletonCard /></div><div className="h-28 rounded-xl bg-muted" /><div className="rounded-xl border bg-card p-4"><div className="h-10 rounded bg-muted" /><div className="mt-4 space-y-3">{Array.from({ length: 6 }).map((_, index) => <div key={index} className="h-14 rounded bg-muted" />)}</div></div></div>;
}

function SkeletonCard() {
  return <Card className="rounded-xl"><CardContent className="p-4"><div className="h-4 w-24 rounded bg-muted" /><div className="mt-3 h-8 w-16 rounded bg-muted" /></CardContent></Card>;
}
