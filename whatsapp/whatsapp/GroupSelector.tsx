'use client';

import type { WhatsappGroup } from '../../services/whatsapp.service';

export default function GroupSelector({
  groups,
  selected,
  onChange,
  showBulkActions = true,
}: {
  groups: WhatsappGroup[];
  selected: string[];
  onChange: (ids: string[]) => void;
  showBulkActions?: boolean;
}) {
  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="space-y-2">
      {showBulkActions && groups.length > 0 ? (
        <div className="flex items-center justify-between gap-3 text-xs text-sl-muted">
          <span>{selected.length} of {groups.length} groups selected</span>
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-md border border-sl-border/60 px-2 py-1 transition hover:border-sl-system/50 hover:text-sl-text"
              onClick={() => onChange(groups.map((group) => group.groupId))}
            >
              Select all
            </button>
            <button
              type="button"
              className="rounded-md border border-sl-border/60 px-2 py-1 transition hover:border-sl-system/50 hover:text-sl-text"
              onClick={() => onChange([])}
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}
      {groups.map((group) => (
        <label key={group.groupId} className="flex items-center justify-between gap-3 rounded-md border border-sl-border/60 bg-sl-dark/70 p-3 text-sm transition hover:border-sl-system/40">
          <span>
            <span className="block font-medium text-sl-text">{group.name}</span>
            <span className="text-xs text-sl-muted">{group.participantCount} participants</span>
          </span>
          <input type="checkbox" checked={selected.includes(group.groupId)} onChange={() => toggle(group.groupId)} />
        </label>
      ))}
    </div>
  );
}
