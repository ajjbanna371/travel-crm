'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import ProtectedRoute from '../ProtectedRoute';
import AppShell from '../layout/AppShell';
import PageHero from '../ui/PageHero';
import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Button from '../ui/Button';
import Input from '../ui/Input';
import {
  getWhatsappCampaigns,
  getWhatsappContacts,
  getWhatsappGroups,
  getWhatsappQueue,
  getWhatsappSchedules,
  getWhatsappStatus,
  getWhatsappTemplates,
  importWhatsappGroups,
  logoutWhatsapp,
  pauseWhatsappQueue,
  resumeWhatsappQueue,
  retryWhatsappCampaign,
  resetWhatsappSession,
  requestWhatsappPairingCode,
  syncWhatsappContacts,
  syncWhatsappGroups,
  type WhatsappCampaign,
  type WhatsappContact,
  type WhatsappGroup,
  type WhatsappQueueStatus,
  type WhatsappScheduledJob,
  type WhatsappStatus,
  type WhatsappTemplate,
} from '../../services/whatsapp.service';
import QRCodeCard from './QRCodeCard';
import StatsCards from './StatsCards';
import TemplateBuilder from './TemplateBuilder';
import TemplateSendPanel from './TemplateSendPanel';
import TemplateLibrary from './TemplateLibrary';
import CustomMessageForm from './CustomMessageForm';
import BroadcastForm from './BroadcastForm';
import CampaignTable from './CampaignTable';
import SchedulerForm from './SchedulerForm';

export type WhatsappView =
  | 'dashboard'
  | 'session'
  | 'groups'
  | 'contacts'
  | 'templates'
  | 'broadcast'
  | 'reports'
  | 'scheduler'
  | 'history'
  | 'settings';

const NAV = [
  ['Dashboard', '/admin/whatsapp'],
  ['Session', '/admin/whatsapp/session'],
  ['Groups', '/admin/whatsapp/groups'],
  ['Contacts', '/admin/whatsapp/contacts'],
  ['Templates', '/admin/whatsapp/templates'],
  ['Broadcast', '/admin/whatsapp/broadcast'],
  ['Reports', '/admin/whatsapp/reports'],
  ['Scheduler', '/admin/whatsapp/scheduler'],
  ['History', '/admin/whatsapp/history'],
  ['Settings', '/admin/whatsapp/settings'],
] as const;

export default function WhatsAppConsole({ view }: { view: WhatsappView }) {
  const router = useRouter();
  const [status, setStatus] = useState<WhatsappStatus | null>(null);
  const [groups, setGroups] = useState<WhatsappGroup[]>([]);
  const [contacts, setContacts] = useState<WhatsappContact[]>([]);
  const [templates, setTemplates] = useState<WhatsappTemplate[]>([]);
  const [campaigns, setCampaigns] = useState<WhatsappCampaign[]>([]);
  const [queue, setQueue] = useState<WhatsappQueueStatus | null>(null);
  const [schedules, setSchedules] = useState<WhatsappScheduledJob[]>([]);
  const [search, setSearch] = useState('');
  const [importFile, setImportFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    const [statusData, groupData, contactData, templateData, campaignData, queueData, scheduleData] =
      await Promise.all([
        getWhatsappStatus().catch(() => null),
        getWhatsappGroups().catch(() => []),
        getWhatsappContacts().catch(() => []),
        getWhatsappTemplates().catch(() => []),
        getWhatsappCampaigns().catch(() => []),
        getWhatsappQueue().catch(() => null),
        getWhatsappSchedules().catch(() => []),
      ]);
    setStatus(statusData);
    setGroups(groupData);
    setContacts(contactData);
    setTemplates(templateData);
    setCampaigns(campaignData);
    setQueue(queueData);
    setSchedules(scheduleData);
  }, []);

  useEffect(() => {
    void load();
    const interval = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(interval);
  }, [load]);

  const filteredGroups = useMemo(
    () => groups.filter((group) => group.name.toLowerCase().includes(search.toLowerCase())),
    [groups, search],
  );

  const filteredContacts = useMemo(
    () => contacts.filter((contact) =>
      [contact.name, contact.phoneNumber ?? ''].some((value) =>
        value.toLowerCase().includes(search.toLowerCase()),
      ),
    ),
    [contacts, search],
  );

  const header = (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="sm" onClick={() => void load()}>Refresh</Button>
      {queue?.paused ? (
        <Button size="sm" onClick={async () => { setQueue(await resumeWhatsappQueue()); }}>Resume queue</Button>
      ) : (
        <Button variant="secondary" size="sm" onClick={async () => { setQueue(await pauseWhatsappQueue()); }}>Pause queue</Button>
      )}
    </div>
  );

  return (
    <ProtectedRoute>
      <AppShell
        title="WhatsApp Messaging Center"
        subtitle="QR sessions, templates, broadcasts, schedules, and QA report delivery"
        nav={NAV.map(([label, path]) => ({
          label,
          section: 'qa' as const,
          active: false,
          onClick: () => router.push(path),
        }))}
        headerEnd={header}
      >
        <Toaster position="top-right" />
        <div className="space-y-6">
          <PageHero title="WhatsApp Messaging Center" subtitle="Operational workspace for persistent sessions, controlled campaigns, and report sharing." />
          <StatsCards status={status} groups={groups} contacts={contacts} campaigns={campaigns} queue={queue} schedules={schedules} />

          {(view === 'dashboard' || view === 'session') && (
            <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
              <QRCodeCard
                status={status}
                onLogout={async () => {
                  await logoutWhatsapp();
                  toast.success('Session logged out');
                  await load();
                }}
                onReset={async () => {
                  const nextStatus = await resetWhatsappSession();
                  setStatus(nextStatus);
                  toast.success('Session reset');
                }}
                onRequestPairingCode={async (phoneNumber) => {
                  const result = await requestWhatsappPairingCode(phoneNumber);
                  setStatus((current) =>
                    current ? { ...current, pairingCode: result.pairingCode } : current,
                  );
                  toast.success('Pairing code generated');
                }}
              />
              <CampaignTable campaigns={campaigns.slice(0, 5)} onRetry={async (id) => { await retryWhatsappCampaign(id); await load(); }} />
            </div>
          )}

          {(view === 'dashboard' || view === 'templates') && (
            <>
              <TemplateBuilder onCreated={load} />
              <TemplateLibrary templates={templates} />
              <TemplateSendPanel groups={groups} templates={templates} onCreated={load} />
              <CustomMessageForm groups={groups} onCreated={load} />
            </>
          )}

          {(view === 'dashboard' || view === 'broadcast') && (
            <BroadcastForm groups={groups} contacts={contacts} templates={templates} onCreated={load} />
          )}

          {(view === 'dashboard' || view === 'scheduler') && (
            <SchedulerForm groups={groups} templates={templates} onCreated={load} />
          )}

          {(view === 'dashboard' || view === 'groups') && (
            <Card>
              <CardHeader>
                <SectionHeader title="Groups" subtitle="Sync, search, and import Excel group lists" />
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col gap-3 md:flex-row">
                  <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search groups or contacts" />
                  <Button variant="secondary" onClick={async () => { setGroups(await syncWhatsappGroups()); toast.success('Groups synced'); }}>Sync groups</Button>
                </div>
                <div className="flex flex-col gap-3 md:flex-row">
                  <input type="file" accept=".xlsx,.xls" onChange={(event) => setImportFile(event.target.files?.[0] ?? null)} />
                  <Button
                    variant="secondary"
                    disabled={!importFile}
                    onClick={async () => {
                      if (!importFile) return;
                      const result = await importWhatsappGroups(importFile);
                      toast.success(`${result.matched.length} groups matched`);
                    }}
                  >
                    Import Excel
                  </Button>
                </div>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {filteredGroups.map((group) => (
                    <div key={group.groupId} className="rounded-md border border-sl-border/50 p-3 text-sm">
                      <div className="font-semibold">{group.name}</div>
                      <div className="text-xs text-sl-muted">{group.participantCount} participants</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {(view === 'dashboard' || view === 'contacts') && (
            <Card>
              <CardHeader>
                <SectionHeader title="Contacts" subtitle="Direct recipients for individual messaging" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="secondary" onClick={async () => { setContacts(await syncWhatsappContacts()); toast.success('Contacts synced'); }}>Sync contacts</Button>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {filteredContacts.map((contact) => (
                    <div key={contact.contactId} className="rounded-md border border-sl-border/50 p-3 text-sm">
                      <div className="font-semibold">{contact.name}</div>
                      <div className="text-xs text-sl-muted">{contact.phoneNumber || contact.contactId}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {(view === 'dashboard' || view === 'history') && (
            <CampaignTable campaigns={campaigns} onRetry={async (id) => { await retryWhatsappCampaign(id); await load(); }} />
          )}

          {(view === 'reports' || view === 'settings') && (
            <Card>
              <CardHeader>
                <SectionHeader
                  title={view === 'reports' ? 'Report sharing' : 'Settings'}
                  subtitle={
                    view === 'reports'
                      ? 'Use the Send via WhatsApp action from bug detail pages to queue mapped report messages.'
                      : 'JWT protection, persisted sessions, and conservative queue guardrails are enabled.'
                  }
                />
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-sl-muted">
                {view === 'reports' ? (
                  <p>Bug reports are wired first because that is the existing report surface with complete source data in this project.</p>
                ) : (
                  <>
                    <div className="rounded-md border border-amber-500/20 bg-amber-950/20 px-4 py-3 text-amber-100">
                      These controls reduce burst risk. They do not make an unofficial WhatsApp client policy-safe or ban-proof.
                    </div>
                    <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                      <SafetyCell label="Risk profile" value={queue?.safety?.riskProfile ?? 'unknown'} hint="configured in backend" />
                      <SafetyCell label="Per minute" value={`${queue?.safety?.maxPerMinute ?? 0}`} hint={`${queue?.safety?.sentLastMinute ?? 0} sent`} />
                      <SafetyCell label="Per hour" value={`${queue?.safety?.maxPerHour ?? 0}`} hint={`${queue?.safety?.sentLastHour ?? 0} sent`} />
                      <SafetyCell label="Per day" value={`${queue?.safety?.maxPerDay ?? 0}`} hint={`${queue?.safety?.sentLastDay ?? 0} sent`} />
                      <SafetyCell label="Group cooldown" value={`${queue?.safety?.groupCooldownSeconds ?? 0}s`} hint="per same group" />
                      <SafetyCell
                        label="Delay window"
                        value={`${queue?.safety?.minDelaySeconds ?? 0}-${queue?.safety?.maxDelaySeconds ?? 0}s`}
                        hint="between sends"
                      />
                      <SafetyCell
                        label="Failure pause"
                        value={`${queue?.safety?.failurePauseThreshold ?? 0}`}
                        hint="consecutive failures"
                      />
                      <SafetyCell
                        label="Queue state"
                        value={queue?.paused ? 'Paused' : queue?.processing ? 'Sending' : 'Idle'}
                        hint={queue?.pausedReason ?? 'manual control available'}
                      />
                      <SafetyCell
                        label="Next slot"
                        value={queue?.nextAllowedAt ? new Date(queue.nextAllowedAt).toLocaleTimeString() : 'Now'}
                        hint={queue?.paused ? 'resume required' : 'rate window'}
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}

function SafetyCell({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-md border border-sl-border/50 bg-sl-dark/50 px-3 py-3">
      <div className="text-[10px] font-semibold uppercase text-sl-muted">{label}</div>
      <div className="mt-1 text-xl font-semibold text-sl-text">{value}</div>
      <div className="mt-1 text-xs text-sl-muted">{hint}</div>
    </div>
  );
}
