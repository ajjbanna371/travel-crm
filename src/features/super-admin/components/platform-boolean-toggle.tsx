"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function PlatformBooleanToggle({
  name,
  label,
  defaultChecked = false,
  className
}: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  className?: string;
}) {
  const [checked, setChecked] = useState(defaultChecked);

  return (
    <label className={cn("flex items-center gap-2 rounded-lg border p-3 text-sm", className)}>
      <input type="hidden" name={name} value={checked ? "true" : "false"} />
      <input type="checkbox" checked={checked} onChange={(event) => setChecked(event.currentTarget.checked)} />
      {label}
    </label>
  );
}
