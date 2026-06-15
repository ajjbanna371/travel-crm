'use client';

const VARIABLES = [
  'group_name',
  'contact_name',
  'date',
  'time',
  'campaign_name',
  'project_name',
  'bug_title',
  'bug_status',
  'severity',
  'tester_name',
  'developer_name',
  'report_id',
  'module_name',
  'client_name',
  'release_version',
];

export default function VariableManager({
  onInsert,
}: {
  onInsert: (variable: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {VARIABLES.map((variable) => (
        <button
          key={variable}
          type="button"
          className="rounded-md border border-sl-border/60 px-2 py-1 text-xs text-sl-muted transition hover:border-sl-system/50 hover:text-sl-text"
          onClick={() => onInsert(`{{${variable}}}`)}
        >
          {`{{${variable}}}`}
        </button>
      ))}
    </div>
  );
}
