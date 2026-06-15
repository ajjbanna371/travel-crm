import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Badge from '../ui/Badge';
import type { WhatsappTemplate } from '../../services/whatsapp.service';

export default function TemplateLibrary({
  templates,
}: {
  templates: WhatsappTemplate[];
}) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Saved templates"
          subtitle={`${templates.length} available`}
        />
      </CardHeader>
      <CardContent>
        {templates.length === 0 ? (
          <div className="rounded-md border border-sl-border/60 bg-sl-dark/70 p-4 text-sm text-sl-muted">
            No templates saved yet.
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {templates.map((template) => (
              <article
                key={template._id}
                className="rounded-lg border border-sl-border/70 bg-sl-dark/85 p-4 shadow-sl-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-semibold text-sl-text">
                      {template.name}
                    </h3>
                    <div className="mt-1 text-xs text-sl-muted">
                      {template.category.replace(/-/g, ' ')}
                    </div>
                  </div>
                  <Badge variant="info">{template.type}</Badge>
                </div>
                <div className="mt-4 rounded-md border border-sl-border/60 bg-sl-surface/90 p-3">
                  <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-sl-system">
                    Content
                  </div>
                  <p className="whitespace-pre-wrap text-sm leading-6 text-sl-text/95">
                    {template.body || 'No message body'}
                  </p>
                </div>
                {template.caption ? (
                  <div className="mt-3 text-sm text-sl-muted">
                    <span className="font-semibold text-sl-text/80">Caption:</span>{' '}
                    {template.caption}
                  </div>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
