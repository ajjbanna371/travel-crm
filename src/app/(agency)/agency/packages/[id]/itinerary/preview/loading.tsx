export default function ItineraryPreviewLoading() {
  return <div className="space-y-6"><div className="h-20 rounded-xl bg-muted" /><div className="h-[340px] rounded-xl bg-muted" />{Array.from({ length: 3 }).map((_, index) => <div key={index} className="h-48 rounded-xl bg-muted" />)}</div>;
}
