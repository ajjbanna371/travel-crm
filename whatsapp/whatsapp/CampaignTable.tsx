import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import type { WhatsappCampaign } from '../../services/whatsapp.service';

export default function CampaignTable({
  campaigns,
  onRetry,
}: {
  campaigns: WhatsappCampaign[];
  onRetry: (id: string) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader title="Campaign history" subtitle={`${campaigns.length} campaigns`} />
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-sl-muted">
            <tr>
              <th className="px-3 py-2">Campaign</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Progress</th>
              <th className="px-3 py-2">Scheduled</th>
              <th className="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((campaign) => (
              <tr key={campaign._id} className="border-t border-sl-border/40">
                <td className="px-3 py-3">{campaign.name}</td>
                <td className="px-3 py-3"><Badge variant={campaign.status === 'failed' ? 'danger' : campaign.status === 'sent' ? 'success' : 'neutral'}>{campaign.status}</Badge></td>
                <td className="px-3 py-3">{campaign.sentCount}/{campaign.totalRecipients} sent, {campaign.failedCount} failed</td>
                <td className="px-3 py-3">{campaign.scheduledFor ? new Date(campaign.scheduledFor).toLocaleString() : '-'}</td>
                <td className="px-3 py-3">
                  {campaign.failedCount > 0 ? <Button size="sm" variant="secondary" onClick={() => onRetry(campaign._id)}>Retry</Button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
