"use client";

import { MessageCircle, RefreshCw, ShieldCheck, Unplug } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type WhatsappConnectionView = {
  id: string;
  businessName: string;
  phoneNumber: string;
  phoneNumberId: string;
  businessAccountId: string | null;
  webhookVerifyToken: string | null;
  status: "CONNECTED" | "DISCONNECTED";
  connectedAt: Date | string;
};

type WhatsappSessionView = {
  status: "idle" | "qr" | "connecting" | "connected" | "disconnected";
  qr: null;
  userId: string | null;
  lastError: string | null;
  connectedAt: string | Date | null;
};

export function WhatsAppLoginPanel({ connection }: { connection: WhatsappConnectionView | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [session, setSession] = useState<WhatsappSessionView>({
    status: connection?.status === "CONNECTED" ? "connected" : "disconnected",
    qr: null,
    userId: connection?.phoneNumberId ?? null,
    lastError: connection?.status === "CONNECTED" ? null : "WhatsApp inbox is disconnected.",
    connectedAt: connection?.connectedAt ?? null
  });
  const lastStatus = useRef(session.status);

  const loadStatus = useCallback(async () => {
    const response = await fetch("/api/whatsapp/session", { cache: "no-store" });
    if (!response.ok) return;
    const next = await response.json() as WhatsappSessionView;
    setSession(next);
    if (lastStatus.current !== next.status) router.refresh();
    lastStatus.current = next.status;
  }, [router]);

  useEffect(() => {
    const initialTimer = window.setTimeout(() => {
      void loadStatus();
    }, 0);
    const intervalId = window.setInterval(() => {
      void loadStatus();
    }, 10000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(intervalId);
    };
  }, [loadStatus]);

  function connect() {
    startTransition(async () => {
      const response = await fetch("/api/whatsapp/session/start", { method: "POST" });
      if (!response.ok) {
        toast.error("Could not connect WhatsApp inbox.");
        return;
      }
      const next = await response.json() as WhatsappSessionView;
      setSession(next);
      lastStatus.current = next.status;
      router.refresh();
      toast.success("WhatsApp inbox connected.");
    });
  }

  function disconnect() {
    startTransition(async () => {
      const response = await fetch("/api/whatsapp/session/disconnect", { method: "POST" });
      if (!response.ok) {
        toast.error("Could not disconnect WhatsApp inbox.");
        return;
      }
      const next = await response.json() as WhatsappSessionView;
      setSession(next);
      lastStatus.current = next.status;
      router.refresh();
      toast.success("WhatsApp inbox disconnected.");
    });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
      <section className="rounded-xl border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-semibold">WhatsApp Inbox</p>
            <p className="mt-1 text-sm text-muted-foreground">Connection state for outbound message logging.</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${session.status === "connected" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
            {session.status === "connected" ? "Connected" : "Disconnected"}
          </span>
        </div>

        <div className="mt-5 space-y-3 text-sm">
          <Info icon={<MessageCircle className="h-4 w-4" />} label="Business" value={connection?.businessName || "-"} />
          <Info icon={<ShieldCheck className="h-4 w-4" />} label="Session" value={session.userId || connection?.phoneNumberId || "-"} />
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {session.status === "connected" ? (
            <Button type="button" variant="outline" disabled={pending} onClick={disconnect}>
              <Unplug className="h-4 w-4" /> Disconnect
            </Button>
          ) : (
            <Button type="button" disabled={pending} onClick={connect}>
              <MessageCircle className="h-4 w-4" /> Connect
            </Button>
          )}
        </div>
      </section>

      <section className="rounded-xl border bg-card p-5">
        <p className="font-semibold">Inbox status</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Messages are recorded in the WhatsApp log and notifications feed when the inbox is connected.
        </p>
        <div className="mt-5 rounded-lg border bg-muted/30 p-4 text-sm">
          <p className="font-medium">Connected at</p>
          <p className="mt-1 text-muted-foreground">{session.connectedAt ? new Date(session.connectedAt).toLocaleString("en-IN") : connection?.connectedAt ? new Date(connection.connectedAt).toLocaleString("en-IN") : "-"}</p>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{session.lastError ?? "Ready."}</span>
          <button type="button" className="inline-flex items-center gap-1" onClick={() => { void loadStatus(); }} disabled={pending}>
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      </section>
    </div>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="break-words font-medium">{value}</p>
      </div>
    </div>
  );
}
