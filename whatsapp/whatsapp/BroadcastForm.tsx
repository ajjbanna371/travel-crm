'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SearchableGroupSelect from './SearchableGroupSelect';
import ContactSelector from './ContactSelector';
import type {
  WhatsappContact,
  WhatsappGroup,
  WhatsappTemplate,
} from '../../services/whatsapp.service';
import { createWhatsappCampaign } from '../../services/whatsapp.service';

export default function BroadcastForm({
  groups,
  contacts,
  templates,
  onCreated,
}: {
  groups: WhatsappGroup[];
  contacts: WhatsappContact[];
  templates: WhatsappTemplate[];
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const send = async () => {
    const recipientIds = [...selectedGroups, ...selectedContacts];
    if (!name.trim() || !templateId || recipientIds.length === 0) return;
    setSending(true);
    try {
      await createWhatsappCampaign({
        name: name.trim(),
        templateId,
        recipientIds,
        recipientTypes: [
          ...selectedGroups.map(() => 'group' as const),
          ...selectedContacts.map(() => 'contact' as const),
        ],
      });
      toast.success('Campaign queued');
      setName('');
      setSelectedGroups([]);
      setSelectedContacts([]);
      onCreated();
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader title="Broadcast center" subtitle="Queue a controlled campaign to groups and contacts" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Campaign name" />
          <select className="select-control" value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
            <option value="">Select template</option>
            {templates.map((template) => (
              <option key={template._id} value={template._id}>{template.name}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div>
            <div className="mb-2 text-sm font-semibold">Groups</div>
            <SearchableGroupSelect groups={groups} selected={selectedGroups} onChange={setSelectedGroups} />
          </div>
          <div>
            <div className="mb-2 text-sm font-semibold">Contacts</div>
            <ContactSelector contacts={contacts} selected={selectedContacts} onChange={setSelectedContacts} />
          </div>
        </div>
        <Button onClick={send} loading={sending}>Queue campaign</Button>
      </CardContent>
    </Card>
  );
}
