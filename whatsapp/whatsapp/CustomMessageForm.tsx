'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Input from '../ui/Input';
import Button from '../ui/Button';
import SearchableGroupSelect from './SearchableGroupSelect';
import type { WhatsappGroup } from '../../services/whatsapp.service';
import { createWhatsappCampaign } from '../../services/whatsapp.service';
import MediaUploader from './MediaUploader';

export default function CustomMessageForm({
  groups,
  onCreated,
}: {
  groups: WhatsappGroup[];
  onCreated: () => void;
}) {
  const [name, setName] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!messageBody.trim() || selectedGroups.length === 0) return;
    setSending(true);
    try {
      await createWhatsappCampaign({
        name: name.trim() || 'Custom message',
        messageBody: messageBody.trim(),
        recipientIds: selectedGroups,
        recipientTypes: selectedGroups.map(() => 'group' as const),
        mediaUrls,
      });
      toast.success(`Custom message queued for ${selectedGroups.length} group${selectedGroups.length === 1 ? '' : 's'}`);
      setName('');
      setMessageBody('');
      setMediaUrls([]);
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
          title="Send custom message"
          subtitle="Write a one-off message and send it to one or many groups"
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Optional campaign name"
        />
        <textarea
          className="text-control min-h-32 leading-6"
          value={messageBody}
          onChange={(event) => setMessageBody(event.target.value)}
          placeholder="Write your message"
        />
        <div className="space-y-2">
          <MediaUploader
            onUploaded={(media) => setMediaUrls((current) => [...current, media.path])}
          />
          {mediaUrls.length ? (
            <div className="space-y-1 text-xs text-sl-muted">
              {mediaUrls.map((mediaUrl) => (
                <div key={mediaUrl}>Attached: {mediaUrl}</div>
              ))}
            </div>
          ) : null}
        </div>
        <SearchableGroupSelect
          groups={groups}
          selected={selectedGroups}
          onChange={setSelectedGroups}
        />
        <Button
          onClick={send}
          loading={sending}
          disabled={!messageBody.trim() || selectedGroups.length === 0}
        >
          Send custom message
        </Button>
      </CardContent>
    </Card>
  );
}
