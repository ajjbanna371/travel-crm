'use client';

import Button from '../ui/Button';
import Input from '../ui/Input';

export type BuilderButton = {
  type: 'quick-reply' | 'cta' | 'url' | 'call';
  label: string;
  value?: string;
};

export default function ButtonBuilder({
  buttons,
  onChange,
}: {
  buttons: BuilderButton[];
  onChange: (buttons: BuilderButton[]) => void;
}) {
  const update = (index: number, patch: Partial<BuilderButton>) =>
    onChange(buttons.map((button, itemIndex) => (itemIndex === index ? { ...button, ...patch } : button)));

  return (
    <div className="space-y-3">
      {buttons.map((button, index) => (
        <div key={`${button.type}-${index}`} className="grid gap-2 md:grid-cols-[140px_1fr_1fr_auto]">
          <select
            className="select-control"
            value={button.type}
            onChange={(event) => update(index, { type: event.target.value as BuilderButton['type'] })}
          >
            <option value="quick-reply">Quick reply</option>
            <option value="cta">CTA</option>
            <option value="url">URL</option>
            <option value="call">Call</option>
          </select>
          <Input value={button.label} onChange={(event) => update(index, { label: event.target.value })} placeholder="Label" />
          <Input value={button.value ?? ''} onChange={(event) => update(index, { value: event.target.value })} placeholder="URL / phone / payload" />
          <Button variant="ghost" onClick={() => onChange(buttons.filter((_, itemIndex) => itemIndex !== index))}>Remove</Button>
        </div>
      ))}
      <Button variant="secondary" onClick={() => onChange([...buttons, { type: 'quick-reply', label: 'Reply' }])}>
        Add button
      </Button>
    </div>
  );
}
