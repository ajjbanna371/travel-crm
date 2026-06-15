'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Input from '../ui/Input';
import Button from '../ui/Button';
import type {
  WhatsappGroup,
  WhatsappTemplate,
} from '../../services/whatsapp.service';
import { createWhatsappCampaign } from '../../services/whatsapp.service';

export default function SchedulerForm({
  groups,
  templates,
  onCreated,
}: {
  groups: WhatsappGroup[];
  templates: WhatsappTemplate[];
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [groupId, setGroupId] = useState('');
  const [scheduledFor, setScheduledFor] = useState('');
  const [recurrence, setRecurrence] = useState<'once' | 'daily' | 'weekly' | 'monthly'>('once');

  const save = async () => {
    if (!name || !templateId || !groupId || !scheduledFor) return;
    await createWhatsappCampaign({
      name,
      templateId,
      recipientIds: [groupId],
      recipientTypes: ['group'],
      scheduledFor: new Date(scheduledFor).toISOString(),
      recurrence,
    });
    toast.success('Campaign scheduled');
    onCreated();
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader title="Scheduler" subtitle="One-time and recurring campaign runs" />
      </CardHeader>
      <CardContent className="grid gap-3 md:grid-cols-2">
        <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Campaign name" />
        <select className="select-control" value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
          <option value="">Select template</option>
          {templates.map((template) => <option key={template._id} value={template._id}>{template.name}</option>)}
        </select>
        <select className="select-control" value={groupId} onChange={(event) => setGroupId(event.target.value)}>
          <option value="">Select group</option>
          {groups.map((group) => <option key={group.groupId} value={group.groupId}>{group.name}</option>)}
        </select>
        <Input type="datetime-local" value={scheduledFor} onChange={(event) => setScheduledFor(event.target.value)} />
        <select className="select-control" value={recurrence} onChange={(event) => setRecurrence(event.target.value as typeof recurrence)}>
          <option value="once">One-time</option>
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="monthly">Monthly</option>
        </select>
        <div>
          <Button onClick={save}>Schedule</Button>
        </div>
      </CardContent>
    </Card>
  );
}
