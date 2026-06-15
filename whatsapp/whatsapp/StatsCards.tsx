import StatCard from '../ui/StatCard';
import type {
  WhatsappCampaign,
  WhatsappContact,
  WhatsappGroup,
  WhatsappQueueStatus,
  WhatsappScheduledJob,
  WhatsappStatus,
} from '../../services/whatsapp.service';

export default function StatsCards({
  status,
  groups,
  contacts,
  campaigns,
  queue,
  schedules,
}: {
  status: WhatsappStatus | null;
  groups: WhatsappGroup[];
  contacts: WhatsappContact[];
  campaigns: WhatsappCampaign[];
  queue: WhatsappQueueStatus | null;
  schedules: WhatsappScheduledJob[];
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Connection" value={status?.ready ? 'Ready' : status?.status ?? 'Offline'} tone={status?.ready ? 'success' : 'warning'} />
      <StatCard label="Groups" value={groups.length} tone="info" />
      <StatCard label="Contacts" value={contacts.length} tone="neutral" />
      <StatCard
        label="Queue"
        value={queue?.pending ?? 0}
        hint={
          queue?.paused
            ? `Paused${queue.pausedReason ? ` · ${queue.pausedReason}` : ''}`
            : queue?.processing
              ? 'Processing'
              : 'Idle'
        }
        tone={queue?.paused ? 'warning' : 'neutral'}
      />
      <StatCard label="Campaigns" value={campaigns.length} tone="neutral" />
      <StatCard label="Scheduled" value={schedules.filter((item) => item.isActive).length} tone="info" />
      <StatCard label="Failed sends" value={campaigns.reduce((sum, item) => sum + item.failedCount, 0)} tone="danger" />
      <StatCard label="Active sends" value={campaigns.filter((item) => item.status === 'sending' || item.status === 'queued').length} tone="warning" />
      <StatCard label="Sent / min" value={queue?.safety?.sentLastMinute ?? 0} hint={`cap ${queue?.safety?.maxPerMinute ?? 0}`} tone="neutral" />
      <StatCard label="Sent / day" value={queue?.safety?.sentLastDay ?? 0} hint={`cap ${queue?.safety?.maxPerDay ?? 0}`} tone="neutral" />
    </div>
  );
}
