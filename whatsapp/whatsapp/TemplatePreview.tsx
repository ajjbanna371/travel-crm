import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import type { BuilderButton } from './ButtonBuilder';

export default function TemplatePreview({
  body,
  buttons,
}: {
  body: string;
  buttons: BuilderButton[];
}) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader title="Live preview" subtitle="Rendered message body and fallback buttons" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="whitespace-pre-wrap rounded-md border border-sl-border/60 bg-sl-dark/95 p-4 text-sm leading-6 text-sl-text">
          {body || 'Message preview'}
        </div>
        {buttons.length > 0 && (
          <div className="space-y-2">
            {buttons.map((button, index) => (
              <div key={`${button.label}-${index}`} className="rounded-md border border-sl-border/50 px-3 py-2 text-sm">
                {button.label}
                {button.value ? <span className="ml-2 text-sl-muted">{button.value}</span> : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
