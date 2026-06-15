export default function ItineraryBuilderLoading() {
  return <div className="grid gap-4 xl:grid-cols-[260px_1fr_300px]"><div className="h-[520px] rounded-xl bg-muted" /><div className="space-y-4">{Array.from({ length: 5 }).map((_, index) => <div key={index} className="h-44 rounded-xl bg-muted" />)}</div><div className="h-[520px] rounded-xl bg-muted" /></div>;
}
