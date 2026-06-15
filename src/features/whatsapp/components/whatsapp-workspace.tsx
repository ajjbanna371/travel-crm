"use client";

import { Bell, CheckCheck, FileText, MessageCircle, Package, Send, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { sendWhatsappMessageAction } from "../whatsapp.actions";
import type { WhatsappWorkspace as WorkspaceData } from "../whatsapp.service";

type Props = {
  workspace: WorkspaceData;
  connected: boolean;
};

export function WhatsAppWorkspace({ workspace, connected }: Props) {
  const router = useRouter();
  const [selectedNumber, setSelectedNumber] = useState(workspace.contacts[0]?.number ?? "");
  const [manualNumber, setManualNumber] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [pending, startTransition] = useTransition();

  const activeNumber = selectedNumber || manualNumber.replace(/\D/g, "");
  const contacts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return workspace.contacts;
    return workspace.contacts.filter((contact) => `${contact.name} ${contact.number} ${contact.detail ?? ""}`.toLowerCase().includes(term));
  }, [search, workspace.contacts]);
  const messages = useMemo(() => workspace.logs.filter((log) => normalize(log.toNumber) === normalize(activeNumber)), [activeNumber, workspace.logs]);
  const activeContact = workspace.contacts.find((contact) => contact.number === selectedNumber);

  useEffect(() => {
    if (!connected) return undefined;
    const timer = window.setInterval(() => router.refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [connected, router]);

  function send() {
    const toNumber = normalize(activeNumber);
    if (!connected) {
      toast.error("WhatsApp inbox is disconnected.");
      return;
    }
    if (!toNumber) {
      toast.error("Select a contact or enter a WhatsApp number.");
      return;
    }
    if (!message.trim()) {
      toast.error("Message cannot be empty.");
      return;
    }
    const formData = new FormData();
    formData.set("toNumber", toNumber);
    formData.set("message", message.trim());
    startTransition(async () => {
      const result = await sendWhatsappMessageAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Message failed.");
        return;
      }
      toast.success(result.message ?? "Message sent.");
      setMessage("");
      router.refresh();
    });
  }

  return (
    <section className="grid min-h-[720px] gap-4 xl:grid-cols-[300px_minmax(0,1fr)_340px]">
      <aside className="min-w-0 rounded-2xl border bg-card">
        <div className="border-b p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Chats</h2>
              <p className="text-xs text-muted-foreground">{workspace.contacts.length} contacts</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-medium ${connected ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
              {connected ? "Connected" : "Offline"}
            </span>
          </div>
          <Input className="mt-3" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search chats" />
        </div>
        <div className="max-h-[620px] overflow-y-auto p-2">
          {contacts.length ? contacts.map((contact) => (
            <button
              key={`${contact.source}-${contact.id}`}
              type="button"
              onClick={() => {
                setSelectedNumber(contact.number);
                setManualNumber("");
              }}
              className={`w-full rounded-xl p-3 text-left transition hover:bg-accent ${selectedNumber === contact.number ? "bg-secondary text-secondary-foreground" : ""}`}
            >
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{contact.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{contact.number}</span>
                  <span className="mt-1 inline-flex rounded-full border px-2 py-0.5 text-[11px] text-muted-foreground">{contact.source}</span>
                </span>
              </div>
            </button>
          )) : <p className="p-4 text-sm text-muted-foreground">No contacts found.</p>}
        </div>
      </aside>

      <main className="flex min-w-0 flex-col rounded-2xl border bg-card">
        <div className="border-b p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold">{activeContact?.name ?? (activeNumber ? activeNumber : "Select a chat")}</h2>
              <p className="text-sm text-muted-foreground">{activeContact?.detail ?? activeNumber ?? "Choose a customer, lead, or enter a number below."}</p>
            </div>
            <div className="w-full max-w-xs">
              <Input
                value={manualNumber}
                onChange={(event) => {
                  setManualNumber(event.target.value);
                  setSelectedNumber("");
                }}
                placeholder="New WhatsApp number"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4">
          {messages.length ? messages.map((item) => {
            const inbound = item.providerMessageId?.startsWith("in_");
            return (
              <div key={item.id} className={`flex ${inbound ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm shadow-sm ${inbound ? "bg-white" : "bg-primary text-primary-foreground"}`}>
                  <p className="whitespace-pre-wrap break-words">{item.message}</p>
                  <p className={`mt-2 flex items-center gap-1 text-[11px] ${inbound ? "text-muted-foreground" : "text-primary-foreground/75"}`}>
                    {formatTime(item.createdAt)}
                    {!inbound ? <CheckCheck className="h-3.5 w-3.5" /> : null}
                    {!inbound ? item.status : null}
                  </p>
                </div>
              </div>
            );
          }) : (
            <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-dashed bg-card p-6 text-center text-sm text-muted-foreground">
              Select a chat or enter a number to start a WhatsApp conversation.
            </div>
          )}
        </div>

        <div className="border-t p-4">
          <Textarea value={message} onChange={(event) => setMessage(event.target.value)} rows={4} placeholder="Type your WhatsApp message" />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">Messages are recorded when the inbox is connected.</p>
            <Button type="button" disabled={pending || !connected} onClick={send}>
              <Send className="h-4 w-4" /> {pending ? "Sending..." : "Send message"}
            </Button>
          </div>
        </div>
      </main>

      <aside className="min-w-0 space-y-4">
        <ToolPanel title="Templates" icon={<MessageCircle className="h-4 w-4" />}>
          <Select onChange={(event) => setMessage(event.target.value)} defaultValue="">
            <option value="">Choose template</option>
            {workspace.templates.map((template) => <option key={template.id} value={template.body}>{template.name}</option>)}
          </Select>
          <QuickList items={workspace.templates.map((template) => ({ id: template.id, title: template.name, subtitle: template.body, message: template.body }))} onPick={setMessage} />
        </ToolPanel>

        <ToolPanel title="Packages" icon={<Package className="h-4 w-4" />}>
          <QuickList
            items={workspace.packages.map((item) => ({
              id: item.id,
              title: item.title,
              subtitle: `${item.destination} - ${item.duration}`,
              message: `Hi, sharing tour package: ${item.title}\nDestination: ${item.destination}\nDuration: ${item.duration}\nPrice: Rs ${formatMoney(item.finalPrice ?? item.startingPrice)} onwards`
            }))}
            onPick={setMessage}
          />
        </ToolPanel>

        <ToolPanel title="Itineraries" icon={<FileText className="h-4 w-4" />}>
          <QuickList
            items={workspace.itineraries.map((item) => ({
              id: item.id,
              title: item.title,
              subtitle: [item.destinationCovered, item.duration].filter(Boolean).join(" - "),
              message: `Hi, sharing custom itinerary: ${item.title}\nDuration: ${item.duration ?? "-"}\nDestinations: ${item.destinationCovered ?? "-"}`
            }))}
            onPick={setMessage}
          />
        </ToolPanel>

        <ToolPanel title="Notifications" icon={<Bell className="h-4 w-4" />}>
          <div className="space-y-2">
            {workspace.notifications.length ? workspace.notifications.map((item) => (
              <div key={item.id} className="rounded-lg border p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium">{item.title}</p>
                  {!item.isRead ? <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-medium text-primary-foreground">New</span> : null}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{item.message}</p>
                <p className="mt-2 text-[11px] text-muted-foreground">{formatTime(item.createdAt)}</p>
              </div>
            )) : <p className="text-sm text-muted-foreground">No notifications yet.</p>}
          </div>
        </ToolPanel>
      </aside>
    </section>
  );
}

function ToolPanel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border bg-card p-4">
      <h3 className="mb-3 flex items-center gap-2 font-semibold">{icon}{title}</h3>
      {children}
    </section>
  );
}

function QuickList({ items, onPick }: { items: Array<{ id: string; title: string; subtitle?: string; message: string }>; onPick: (message: string) => void }) {
  if (!items.length) return <p className="text-sm text-muted-foreground">No items available.</p>;
  return (
    <div className="mt-3 max-h-56 space-y-2 overflow-y-auto">
      {items.slice(0, 8).map((item) => (
        <button key={item.id} type="button" onClick={() => onPick(item.message)} className="w-full rounded-lg border p-3 text-left text-sm transition hover:bg-accent">
          <span className="block truncate font-medium">{item.title}</span>
          {item.subtitle ? <span className="mt-1 line-clamp-2 block text-xs text-muted-foreground">{item.subtitle}</span> : null}
        </button>
      ))}
    </div>
  );
}

function normalize(value: string) {
  return value.replace(/\D/g, "");
}

function formatTime(value: string) {
  return new Date(value).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" });
}

function formatMoney(value: string | null) {
  return Number(value ?? 0).toLocaleString("en-IN");
}
