'use client';

import { useMemo, useState } from 'react';
import type { WhatsappGroup } from '../../services/whatsapp.service';

export default function SearchableGroupSelect({
  groups,
  selected,
  onChange,
}: {
  groups: WhatsappGroup[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const selectedGroups = useMemo(
    () => groups.filter((group) => selected.includes(group.groupId)),
    [groups, selected],
  );

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;
    return groups.filter((group) => group.name.toLowerCase().includes(query));
  }, [groups, search]);

  const toggle = (id: string) =>
    onChange(
      selected.includes(id)
        ? selected.filter((item) => item !== id)
        : [...selected, id],
    );

  return (
    <div className="relative space-y-2">
      <button
        type="button"
        className="flex min-h-10 w-full items-center justify-between gap-3 rounded-md border border-sl-border/60 bg-sl-dark/80 px-3 py-2 text-left text-sm text-sl-text transition hover:border-sl-system/50"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="min-w-0 truncate">
          {selectedGroups.length === 0
            ? 'Select groups'
            : `${selectedGroups.length} group${selectedGroups.length === 1 ? '' : 's'} selected`}
        </span>
        <span className="text-sl-muted">{open ? '▲' : '▼'}</span>
      </button>

      {selectedGroups.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {selectedGroups.map((group) => (
            <span
              key={group.groupId}
              className="inline-flex items-center gap-2 rounded-md border border-sl-system/30 bg-sl-system/10 px-2 py-1 text-xs text-sl-text"
            >
              {group.name}
              <button type="button" onClick={() => toggle(group.groupId)} className="text-sl-muted hover:text-sl-text">
                x
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {open ? (
        <div className="absolute z-20 mt-1 w-full rounded-lg border border-sl-border/70 bg-sl-dark/95 p-3 shadow-sl backdrop-blur">
          <input
            className="h-10 w-full rounded-md border border-sl-border/60 bg-sl-surface px-3 text-sm text-sl-text outline-none placeholder:text-sl-muted/70"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search group name"
          />
          <div className="mt-3 flex items-center justify-between text-xs text-sl-muted">
            <span>{filteredGroups.length} result{filteredGroups.length === 1 ? '' : 's'}</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => onChange(groups.map((group) => group.groupId))}>
                Select all
              </button>
              <button type="button" onClick={() => onChange([])}>
                Clear
              </button>
            </div>
          </div>
          <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
            {filteredGroups.map((group) => (
              <label
                key={group.groupId}
                className="flex items-center justify-between gap-3 rounded-md border border-sl-border/50 bg-sl-surface/70 p-3 text-sm"
              >
                <span>
                  <span className="block font-medium text-sl-text">{group.name}</span>
                  <span className="text-xs text-sl-muted">{group.participantCount} participants</span>
                </span>
                <input
                  type="checkbox"
                  checked={selected.includes(group.groupId)}
                  onChange={() => toggle(group.groupId)}
                />
              </label>
            ))}
            {filteredGroups.length === 0 ? (
              <div className="rounded-md border border-sl-border/50 p-3 text-sm text-sl-muted">
                No matching groups.
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
