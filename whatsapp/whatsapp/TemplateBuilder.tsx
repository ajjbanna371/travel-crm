'use client';

import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { createWhatsappTemplate } from '../../services/whatsapp.service';
import VariableManager from './VariableManager';
import ButtonBuilder, { type BuilderButton } from './ButtonBuilder';
import TemplatePreview from './TemplatePreview';
import MediaUploader from './MediaUploader';

export default function TemplateBuilder({ onCreated }: { onCreated: () => void }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('bug-report');
  const [type, setType] = useState('text');
  const [body, setBody] = useState('Bug: {{bug_title}}\nSeverity: {{severity}}\nStatus: {{bug_status}}');
  const [caption, setCaption] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [buttons, setButtons] = useState<BuilderButton[]>([]);
  const [saving, setSaving] = useState(false);

  const preview = useMemo(() => body, [body]);

  const save = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await createWhatsappTemplate({
        name: name.trim(),
        category,
        type,
        body,
        caption,
        mediaUrl,
        buttons,
        isDraft: false,
      });
      toast.success('Template saved');
      setName('');
      onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card>
        <CardHeader>
          <SectionHeader title="Template builder" subtitle="Reusable message templates with variables and media" />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-3">
            <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Template name" />
            <select className="select-control" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="bug-report">Bug report</option>
              <option value="qa-summary">QA summary</option>
              <option value="release-report">Release report</option>
              <option value="client-update">Client update</option>
              <option value="media-campaign">Media campaign</option>
              <option value="reminder">Reminder</option>
              <option value="group-broadcast">Group broadcast</option>
            </select>
            <select className="select-control" value={type} onChange={(event) => setType(event.target.value)}>
              <option value="text">Text</option>
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="pdf">PDF</option>
              <option value="document">Document</option>
              <option value="audio">Audio</option>
              <option value="report">Report</option>
            </select>
          </div>
          <textarea
            className="text-control min-h-40 leading-6"
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
          <VariableManager onInsert={(variable) => setBody((value) => `${value}${value ? '\n' : ''}${variable}`)} />
          <Input value={caption} onChange={(event) => setCaption(event.target.value)} placeholder="Optional media caption" />
          <MediaUploader onUploaded={(media) => setMediaUrl(media.path)} />
          {mediaUrl ? <div className="text-xs text-sl-muted">Attached: {mediaUrl}</div> : null}
          <ButtonBuilder buttons={buttons} onChange={setButtons} />
          <div className="flex gap-2">
            <Button onClick={save} loading={saving}>Save template</Button>
          </div>
        </CardContent>
      </Card>
      <TemplatePreview body={preview} buttons={buttons} />
    </div>
  );
}
