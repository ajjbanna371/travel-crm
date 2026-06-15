"use client";

import { useState } from "react";
import { CrmRichTextEditor } from "@/components/forms/crm-rich-text-editor";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function itemsToHtml(items: string[]) {
  const cleanItems = items.map((item) => item.trim()).filter(Boolean);
  if (!cleanItems.length) return "";
  return `<ul>${cleanItems.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function htmlToItems(value: string) {
  if (typeof window !== "undefined") {
    const document = new DOMParser().parseFromString(value, "text/html");
    const listItems = Array.from(document.querySelectorAll("li"))
      .map((item) => item.textContent?.trim() ?? "")
      .filter(Boolean);
    if (listItems.length) return listItems;
  }

  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6])>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function PackageListRichTextEditor({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  const [html, setHtml] = useState(() => itemsToHtml(value));

  return (
    <CrmRichTextEditor
      rows={6}
      value={html}
      placeholder="Add one item per line or use bullet points."
      onChange={(event) => {
        const nextHtml = event.target.value;
        setHtml(nextHtml);
        onChange(htmlToItems(nextHtml));
      }}
    />
  );
}
