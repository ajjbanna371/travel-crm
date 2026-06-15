"use client";

import { CheckSquare, ChevronLeft, ChevronRight, Mail, PlugZap, Save, Send, Square, Trash2, Unplug, UploadCloud, Users } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createGmailTemplateAction, deleteGmailTemplateAction, disconnectGmailAction, saveGmailConnectionAction, sendBulkGmailMessageAction, sendGmailMessageAction } from "../gmail.actions";
import type { GmailWorkspace as WorkspaceData } from "../gmail.service";

type Props = {
  workspace: WorkspaceData;
};

const LOG_PAGE_SIZE = 10;
const BULK_RECIPIENT_LIMIT = 100;

export function GmailWorkspace({ workspace }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [toEmail, setToEmail] = useState(workspace.recipients[0]?.email ?? "");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [search, setSearch] = useState("");
  const [logPage, setLogPage] = useState(1);
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  const connected = workspace.connection?.status === "CONNECTED";
  const totalLogPages = Math.max(1, Math.ceil(workspace.logs.length / LOG_PAGE_SIZE));
  const currentLogPage = Math.min(logPage, totalLogPages);

  const recipients = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return workspace.recipients;
    return workspace.recipients.filter((item) => `${item.name} ${item.email} ${item.detail ?? ""}`.toLowerCase().includes(term));
  }, [search, workspace.recipients]);

  const visibleLogs = useMemo(() => {
    const start = (currentLogPage - 1) * LOG_PAGE_SIZE;
    return workspace.logs.slice(start, start + LOG_PAGE_SIZE);
  }, [currentLogPage, workspace.logs]);

  const selectedRecipientEmails = useMemo(() => [...selectedEmails], [selectedEmails]);

  function run(action: () => Promise<{ success: boolean; message?: string; error?: string }>, reset?: () => void) {
    startTransition(async () => {
      const result = await action();
      if (!result.success) {
        toast.error(result.error ?? "Action failed.");
        return;
      }
      toast.success(result.message ?? "Saved.");
      reset?.();
      router.refresh();
    });
  }

  function saveConnection(formData: FormData) {
    run(() => saveGmailConnectionAction(formData));
  }

  function sendEmail(formData: FormData) {
    run(() => sendGmailMessageAction(formData), () => {
      setSubject("");
      setBody("");
      setTemplateId("");
      setLogPage(1);
    });
  }

  function sendBulkEmail(formData: FormData) {
    run(() => sendBulkGmailMessageAction(formData), () => {
      setSubject("");
      setBody("");
      setTemplateId("");
      setSelectedEmails(new Set());
      setLogPage(1);
    });
  }

  function createTemplate(formData: FormData) {
    run(() => createGmailTemplateAction(formData), () => {
      const form = document.getElementById("gmail-template-form") as HTMLFormElement | null;
      form?.reset();
    });
  }

  function deleteTemplate(id: string) {
    const formData = new FormData();
    formData.set("templateId", id);
    run(() => deleteGmailTemplateAction(formData), () => {
      if (templateId === id) {
        setTemplateId("");
        setSubject("");
        setBody("");
      }
    });
  }

  function pickTemplate(id: string) {
    setTemplateId(id);
    const template = workspace.templates.find((item) => item.id === id);
    if (!template) return;
    setSubject(template.subject);
    setBody(template.body);
  }

  function toggleRecipient(email: string) {
    setSelectedEmails((current) => {
      const next = new Set(current);
      if (next.has(email)) next.delete(email);
      else next.add(email);
      return next;
    });
  }

  function selectVisibleRecipients() {
    setSelectedEmails((current) => {
      const next = new Set(current);
      for (const recipient of recipients) {
        if (next.size >= BULK_RECIPIENT_LIMIT) break;
        next.add(recipient.email);
      }
      return next;
    });
  }

  async function uploadCsvRecipients(file: File | undefined) {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".csv") && file.type !== "text/csv") {
      toast.error("Upload a CSV file.");
      return;
    }

    try {
      const emails = extractEmailsFromCsv(await file.text());
      if (!emails.length) {
        toast.error("No email addresses found in CSV.");
        return;
      }

      let added = 0;
      let skipped = 0;
      setSelectedEmails((current) => {
        const next = new Set(current);
        for (const email of emails) {
          if (next.has(email)) {
            skipped += 1;
            continue;
          }
          if (next.size >= BULK_RECIPIENT_LIMIT) {
            skipped += 1;
            continue;
          }
          next.add(email);
          added += 1;
        }
        return next;
      });
      toast.success(skipped ? `Added ${added} recipients. ${skipped} skipped.` : `Added ${added} recipients.`);
    } catch {
      toast.error("Could not read CSV file.");
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <aside className="space-y-5">
        <Card className="rounded-lg">
          <CardHeader className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base">Gmail Sender</CardTitle>
                <CardDescription>Use Gmail SMTP with an app password.</CardDescription>
              </div>
              <StatusBadge tone={connected ? "success" : "warning"}>{connected ? "Connected" : "Offline"}</StatusBadge>
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <form action={saveConnection} className="space-y-3">
              <Field name="senderName" label="Sender name" defaultValue={workspace.connection?.senderName} required />
              <Field name="senderEmail" label="Gmail address" type="email" defaultValue={workspace.connection?.senderEmail} required />
              <Field name="appPassword" label="App password" type="password" placeholder={workspace.connection ? "Enter to replace saved password" : ""} required />
              <div className="grid grid-cols-[1fr_96px] gap-2">
                <Field name="smtpHost" label="SMTP host" defaultValue={workspace.connection?.smtpHost ?? "smtp.gmail.com"} required />
                <Field name="smtpPort" label="Port" type="number" defaultValue={workspace.connection?.smtpPort ?? 587} required />
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button disabled={pending}><Save className="h-4 w-4" /> Save Gmail</Button>
                {connected ? (
                  <Button type="button" variant="outline" disabled={pending} onClick={() => run(disconnectGmailAction)}>
                    <Unplug className="h-4 w-4" /> Disconnect
                  </Button>
                ) : null}
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="rounded-lg">
          <CardHeader className="p-4">
            <CardTitle className="text-base">Recipients</CardTitle>
            <CardDescription>{selectedEmails.size ? `${selectedEmails.size} selected for bulk Gmail.` : "Customers, leads, and previous email recipients."}</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <Input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search recipients" />
            <div className="mt-3 flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" disabled={!recipients.length} onClick={selectVisibleRecipients}>
                <CheckSquare className="h-4 w-4" /> Select visible
              </Button>
              <label className="inline-flex h-8 cursor-pointer items-center justify-center gap-2 rounded-lg border bg-card px-3 text-sm font-medium transition hover:bg-accent">
                <UploadCloud className="h-4 w-4" /> Upload CSV
                <input
                  type="file"
                  accept=".csv,text/csv"
                  className="sr-only"
                  onChange={(event) => {
                    void uploadCsvRecipients(event.target.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                />
              </label>
              <Button type="button" size="sm" variant="outline" disabled={!selectedEmails.size} onClick={() => setSelectedEmails(new Set())}>
                Clear
              </Button>
            </div>
            {selectedEmails.size >= BULK_RECIPIENT_LIMIT ? <p className="mt-2 text-xs text-muted-foreground">Bulk selection limit reached.</p> : null}
            <div className="mt-3 max-h-[420px] space-y-2 overflow-y-auto">
              {recipients.length ? recipients.map((item) => {
                const selected = selectedEmails.has(item.email);
                return (
                  <div key={`${item.source}-${item.id}`} className={`flex items-start gap-2 rounded-lg border p-2 text-sm transition hover:bg-accent ${selected ? "border-primary bg-primary/5" : toEmail === item.email ? "border-primary/60 bg-primary/5" : ""}`}>
                    <Button type="button" variant="ghost" size="icon" onClick={() => toggleRecipient(item.email)} aria-label={selected ? `Remove ${item.email} from bulk Gmail` : `Select ${item.email} for bulk Gmail`}>
                      {selected ? <CheckSquare className="h-4 w-4 text-primary" /> : <Square className="h-4 w-4" />}
                    </Button>
                    <button type="button" onClick={() => setToEmail(item.email)} className="min-w-0 flex-1 p-1 text-left">
                      <span className="block truncate font-medium">{item.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{item.email}</span>
                      <span className="mt-2 inline-flex rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">{item.source}</span>
                    </button>
                  </div>
                );
              }) : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No email recipients found.</p>}
            </div>
          </CardContent>
        </Card>
      </aside>

      <main className="space-y-5">
        <Card className="rounded-lg">
          <CardHeader className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <CardTitle className="text-base">Compose Email</CardTitle>
                <CardDescription>Send one-to-one Gmail messages and keep a delivery log.</CardDescription>
              </div>
              <Mail className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <form action={sendEmail} className="space-y-4">
              <input type="hidden" name="templateId" value={templateId} />
              <input type="hidden" name="recipientEmails" value={selectedRecipientEmails.join(",")} />
              <div className="grid gap-3 md:grid-cols-2">
                <Field name="toEmail" label="To" type="email" value={toEmail} onChange={(event) => setToEmail(event.target.value)} required />
                <div>
                  <Label>Template</Label>
                  <Select className="mt-2" value={templateId} onChange={(event) => pickTemplate(event.target.value)}>
                    <option value="">No template</option>
                    {workspace.templates.map((template) => <option key={template.id} value={template.id}>{template.name}</option>)}
                  </Select>
                </div>
                <Field name="cc" label="Cc" placeholder="name@example.com, team@example.com" />
                <Field name="bcc" label="Bcc" placeholder="hidden@example.com" />
              </div>
              <Field name="subject" label="Subject" value={subject} onChange={(event) => setSubject(event.target.value)} required />
              <div>
                <Label>Body</Label>
                <Textarea name="body" className="mt-2 min-h-64" value={body} onChange={(event) => setBody(event.target.value)} required />
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                <Button type="submit" formAction={sendBulkEmail} variant="outline" disabled={pending || !connected || selectedRecipientEmails.length === 0}>
                  <Users className="h-4 w-4" /> {pending ? "Sending..." : `Send bulk${selectedRecipientEmails.length ? ` (${selectedRecipientEmails.length})` : ""}`}
                </Button>
                <Button disabled={pending || !connected}><Send className="h-4 w-4" /> {pending ? "Sending..." : "Send email"}</Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="grid gap-5 lg:grid-cols-[360px_minmax(0,1fr)]">
          <Card className="rounded-lg">
            <CardHeader className="p-4">
              <CardTitle className="text-base">New Template</CardTitle>
              <CardDescription>Save reusable Gmail content.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4 pt-0">
              <form id="gmail-template-form" action={createTemplate} className="space-y-3">
                <Field name="name" label="Template name" required />
                <Field name="subject" label="Subject" required />
                <div>
                  <Label>Body</Label>
                  <Textarea name="body" className="mt-2 min-h-40" required />
                </div>
                <Button disabled={pending} variant="outline"><PlugZap className="h-4 w-4" /> Create template</Button>
              </form>

              <div className="border-t pt-4">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <p className="text-sm font-medium">Saved Templates</p>
                  <span className="text-xs text-muted-foreground">{workspace.templates.length} saved</span>
                </div>
                <div className="max-h-60 space-y-2 overflow-y-auto">
                  {workspace.templates.length ? workspace.templates.map((template) => (
                    <div key={template.id} className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{template.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{template.subject}</p>
                      </div>
                      <Button type="button" size="sm" variant="danger" disabled={pending} onClick={() => deleteTemplate(template.id)} aria-label={`Delete ${template.name}`}>
                        <Trash2 className="h-4 w-4" /> Delete
                      </Button>
                    </div>
                  )) : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No Gmail templates saved.</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-lg">
            <CardHeader className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <CardTitle className="text-base">Recent Email Logs</CardTitle>
                  <CardDescription>Latest SMTP delivery attempts.</CardDescription>
                </div>
                <span className="text-xs text-muted-foreground">{workspace.logs.length} total</span>
              </div>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="max-h-[360px] overflow-y-auto">
                {visibleLogs.length ? visibleLogs.map((log) => (
                  <div key={log.id} className="grid gap-3 border-b py-3 text-sm last:border-b-0 md:grid-cols-[1fr_auto]">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{log.subject}</p>
                      <p className="truncate text-xs text-muted-foreground">{log.toEmail}</p>
                      {log.errorMessage ? <p className="mt-1 line-clamp-2 text-xs text-destructive">{log.errorMessage}</p> : null}
                    </div>
                    <div className="text-left md:text-right">
                      <StatusBadge tone={log.status === "SENT" ? "success" : log.status === "FAILED" ? "danger" : "warning"}>{log.status}</StatusBadge>
                      <p className="mt-2 text-xs text-muted-foreground">{formatTime(log.sentAt ?? log.createdAt)}</p>
                    </div>
                  </div>
                )) : <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">No Gmail logs yet.</p>}
              </div>
              {workspace.logs.length > LOG_PAGE_SIZE ? (
                <div className="mt-3 flex items-center justify-between gap-3 border-t pt-3">
                  <p className="text-xs text-muted-foreground">
                    Page {currentLogPage} of {totalLogPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="icon" disabled={currentLogPage <= 1} onClick={() => setLogPage((page) => Math.max(1, page - 1))} aria-label="Previous email logs page">
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button type="button" variant="outline" size="icon" disabled={currentLogPage >= totalLogPages} onClick={() => setLogPage((page) => Math.min(totalLogPages, page + 1))} aria-label="Next email logs page">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function Field(props: React.ComponentProps<typeof Input> & { label: string; name: string }) {
  const { label, name, className, ...inputProps } = props;
  return (
    <div className={className}>
      <Label>{label}</Label>
      <Input name={name} className="mt-2" {...inputProps} />
    </div>
  );
}

function formatTime(value: string) {
  return new Date(value).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" });
}

function extractEmailsFromCsv(value: string) {
  const emails = new Set<string>();
  for (const row of parseCsv(value)) {
    for (const cell of row) {
      for (const match of cell.matchAll(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi)) {
        emails.add(match[0].toLowerCase());
      }
    }
  }
  return [...emails];
}

function parseCsv(value: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let index = 0; index < value.length; index += 1) {
    const char = value[index];
    const next = value[index + 1];

    if (char === '"' && quoted && next === '"') {
      cell += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }

  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}
