'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Button from '../ui/Button';
import Input from '../ui/Input';
import SearchableGroupSelect from './SearchableGroupSelect';
import type {
  WhatsappGroup,
  WhatsappTemplate,
} from '../../services/whatsapp.service';
import { createWhatsappCampaign } from '../../services/whatsapp.service';

export default function TemplateSendPanel({
  groups,
  templates,
  onCreated,
}: {
  groups: WhatsappGroup[];
  templates: WhatsappTemplate[];
  onCreated: () => void;
}) {
  const [campaignName, setCampaignName] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const selectedTemplate = useMemo(
    () => templates.find((template) => template._id === templateId) ?? null,
    [templateId, templates],
  );

  const send = async () => {
    if (!templateId || selectedGroups.length === 0) return;
    setSending(true);
    try {
      await createWhatsappCampaign({
        name: campaignName.trim() || selectedTemplate?.name || 'Template broadcast',
        templateId,
        recipientIds: selectedGroups,
        recipientTypes: selectedGroups.map(() => 'group' as const),
      });
      toast.success(`Template queued for ${selectedGroups.length} group${selectedGroups.length === 1 ? '' : 's'}`);
      setCampaignName('');
      setSelectedGroups([]);
      onCreated();
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Send template to groups"
          subtitle="Choose one saved template and deliver it to one or many groups"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          <select
            className="select-control"
            value={templateId}
            onChange={(event) => setTemplateId(event.target.value)}
          >
            <option value="">Select template</option>
            {templates.map((template) => (
              <option key={template._id} value={template._id}>
                {template.name}
              </option>
            ))}
          </select>
          <Input
            value={campaignName}
            onChange={(event) => setCampaignName(event.target.value)}
            placeholder="Optional campaign name"
          />
        </div>

        {selectedTemplate ? (
          <div className="rounded-md border border-sl-border/70 bg-sl-dark/90 p-3 text-sm">
            <div className="font-semibold text-sl-text">{selectedTemplate.name}</div>
            <div className="mt-2 line-clamp-3 whitespace-pre-wrap leading-6 text-sl-text/85">
              {selectedTemplate.body}
            </div>
            {selectedTemplate.mediaUrl ? (
              <div className="mt-2 text-xs text-sl-muted">
                Media attached: {selectedTemplate.mediaUrl}
              </div>
            ) : null}
          </div>
        ) : null}

        <SearchableGroupSelect
          groups={groups}
          selected={selectedGroups}
          onChange={setSelectedGroups}
        />

        <Button
          onClick={send}
          loading={sending}
          disabled={!templateId || selectedGroups.length === 0}
        >
          Send to {selectedGroups.length || 0} group{selectedGroups.length === 1 ? '' : 's'}
        </Button>
      </CardContent>
    </Card>
  );
}
