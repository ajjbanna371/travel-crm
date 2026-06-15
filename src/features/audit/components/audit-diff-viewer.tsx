import { diffValues, maskSensitiveFields, sanitizeAuditValues } from "@/lib/audit";

export function AuditDiffViewer({ oldValues, newValues }: { oldValues?: Record<string, unknown> | null; newValues?: Record<string, unknown> | null }) {
  const oldJson = maskSensitiveFields(sanitizeAuditValues(oldValues ?? null));
  const newJson = maskSensitiveFields(sanitizeAuditValues(newValues ?? null));
  const diffs = diffValues(oldValues ?? null, newValues ?? null);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <h3 className="mb-2 text-sm font-semibold">Old values</h3>
        <pre className="overflow-auto rounded-lg border bg-muted p-3 text-xs">{JSON.stringify(oldJson, null, 2)}</pre>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold">New values</h3>
        <pre className="overflow-auto rounded-lg border bg-muted p-3 text-xs">{JSON.stringify(newJson, null, 2)}</pre>
      </div>
      <div className="lg:col-span-2">
        <h3 className="mb-2 text-sm font-semibold">Diff</h3>
        <div className="space-y-2">
          {diffs.length ? (
            diffs.map((diff) => (
              <div key={diff.key} className="rounded-lg border p-3 text-sm">
                <p className="font-medium">{diff.key}</p>
                <p className="text-muted-foreground">
                  {diff.changeType}: {stringify(diff.oldValue)} → {stringify(diff.newValue)}
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">No changes detected.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function stringify(value: unknown) {
  if (value === null || value === undefined) return "null";
  if (typeof value === "string") return value;
  return JSON.stringify(value);
}
