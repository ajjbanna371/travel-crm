'use client';

import type { WhatsappContact } from '../../services/whatsapp.service';

export default function ContactSelector({
  contacts,
  selected,
  onChange,
}: {
  contacts: WhatsappContact[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  return (
    <div className="space-y-2">
      {contacts.map((contact) => (
        <label key={contact.contactId} className="flex items-center justify-between gap-3 rounded-md border border-sl-border/60 bg-sl-dark/70 p-3 text-sm transition hover:border-sl-system/40">
          <span>
            <span className="block font-medium text-sl-text">{contact.name}</span>
            <span className="text-xs text-sl-muted">{contact.phoneNumber || contact.contactId}</span>
          </span>
          <input type="checkbox" checked={selected.includes(contact.contactId)} onChange={() => toggle(contact.contactId)} />
        </label>
      ))}
    </div>
  );
}
