'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../ui/Button';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import GroupSelector from './GroupSelector';
import ContactSelector from './ContactSelector';
import {
  getWhatsappContacts,
  getWhatsappGroups,
  getWhatsappTemplates,
  sendWhatsappReport,
  type WhatsappContact,
  type WhatsappGroup,
  type WhatsappTemplate,
} from '../../services/whatsapp.service';

export default function ReportSender({
  reportType,
  reportId,
  reportData,
}: {
  reportType: 'bug' | 'qa' | 'release' | 'client';
  reportId: string;
  reportData: Record<string, unknown>;
}) {
  const [groups, setGroups] = useState<WhatsappGroup[]>([]);
  const [contacts, setContacts] = useState<WhatsappContact[]>([]);
  const [templates, setTemplates] = useState<WhatsappTemplate[]>([]);
  const [templateId, setTemplateId] = useState('');
  const [groupIds, setGroupIds] = useState<string[]>([]);
  const [contactIds, setContactIds] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    void Promise.all([
      getWhatsappGroups().catch(() => []),
      getWhatsappContacts().catch(() => []),
      getWhatsappTemplates().catch(() => []),
    ]).then(([groupData, contactData, templateData]) => {
      setGroups(groupData);
      setContacts(contactData);
      setTemplates(templateData);
      setTemplateId(templateData[0]?._id ?? '');
    });
  }, []);

  const send = async () => {
    const recipientIds = [...groupIds, ...contactIds];
    if (!templateId || recipientIds.length === 0) return;
    setSending(true);
    try {
      await sendWhatsappReport({
        reportType,
        reportId,
        templateId,
        recipientIds,
        recipientTypes: [
          ...groupIds.map(() => 'group' as const),
          ...contactIds.map(() => 'contact' as const),
        ],
        reportData,
      });
      toast.success('Report queued for WhatsApp');
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader title="Send via WhatsApp" subtitle="Auto-fill report variables from the current record" />
      </CardHeader>
      <CardContent className="space-y-4">
        <select className="select-control" value={templateId} onChange={(event) => setTemplateId(event.target.value)}>
          <option value="">Select template</option>
          {templates.map((template) => <option key={template._id} value={template._id}>{template.name}</option>)}
        </select>
        <div className="grid gap-4 lg:grid-cols-2">
          <GroupSelector groups={groups} selected={groupIds} onChange={setGroupIds} />
          <ContactSelector contacts={contacts} selected={contactIds} onChange={setContactIds} />
        </div>
        <Button onClick={send} loading={sending}>Queue report</Button>
      </CardContent>
    </Card>
  );
}
