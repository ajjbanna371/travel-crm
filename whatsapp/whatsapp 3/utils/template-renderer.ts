export const DEFAULT_WHATSAPP_VARIABLES = [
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

export function renderTemplate(
  input: string,
  variables: Record<string, string | number | undefined>,
): string {
  return input.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key: string) => {
    const value = variables[key];
    return value === undefined || value === null ? '' : String(value);
  });
}

export function extractVariables(input: string): string[] {
  return Array.from(
    new Set(
      [...input.matchAll(/\{\{\s*([\w.-]+)\s*\}\}/g)].map((match) => match[1]),
    ),
  );
}
