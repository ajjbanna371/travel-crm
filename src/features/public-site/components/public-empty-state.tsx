export function PublicEmptyState({ text }: { text: string }) {
  return <div className="grid min-h-44 place-items-center rounded-2xl border bg-white p-6 text-center text-muted-foreground">{text}</div>;
}
