import { CircleCheck, Loader2 } from "lucide-react";

export function AutoSaveIndicator({ state = "idle" }: { state?: "idle" | "saving" | "error" | "manual" }) {
  const text = state === "saving" ? "Saving draft..." : state === "error" ? "Save failed" : state === "manual" ? "Manual save available" : "All changes saved";
  return <div className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs text-muted-foreground">{state === "saving" ? <Loader2 className="h-3 w-3 animate-spin" /> : <CircleCheck className="h-3 w-3" />}{text}</div>;
}
