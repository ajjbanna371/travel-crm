'use client';

import { Card, CardContent, CardHeader } from '../ui/Card';
import SectionHeader from '../ui/SectionHeader';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { useState } from 'react';
import type { WhatsappStatus } from '../../services/whatsapp.service';

export default function QRCodeCard({
  status,
  onLogout,
  onReset,
  onRequestPairingCode,
}: {
  status: WhatsappStatus | null;
  onLogout: () => void;
  onReset: () => void;
  onRequestPairingCode: (phoneNumber: string) => Promise<void>;
}) {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [requestingCode, setRequestingCode] = useState(false);

  const requestCode = async () => {
    if (!phoneNumber.trim()) return;
    setRequestingCode(true);
    try {
      await onRequestPairingCode(phoneNumber.trim());
    } finally {
      setRequestingCode(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Session"
          subtitle="Persistent WhatsApp Web session"
          right={
            <Badge variant={status?.ready ? 'success' : 'warning'}>
              {status?.status ?? 'unknown'}
            </Badge>
          }
        />
      </CardHeader>
      <CardContent className="space-y-4">
        {status?.ready ? (
          <>
            <div className="rounded-md border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm">
              Connected as <span className="font-semibold">{status.accountName || status.accountId}</span>
            </div>
            <Button variant="secondary" onClick={onLogout}>Logout</Button>
          </>
        ) : status?.qrCode ? (
          <div className="space-y-4">
            <div className="flex justify-center rounded-md bg-white p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={status.qrCode} alt="WhatsApp QR code" className="h-56 w-56" />
            </div>
            {status.qrUpdatedAt ? (
              <div className="text-xs text-sl-muted">
                Updated {new Date(status.qrUpdatedAt).toLocaleTimeString()}
              </div>
            ) : null}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="text-sm text-sl-muted">Waiting for WhatsApp QR code...</div>
            {status?.lastError ? (
              <div className="rounded-md border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-200">
                {status.lastError}
              </div>
            ) : null}
            <Button variant="secondary" onClick={onReset}>Reset session</Button>
          </div>
        )}

        {!status?.ready ? (
          <div className="space-y-3 border-t border-sl-border/50 pt-4">
            <div className="text-sm font-semibold">Pair with phone number</div>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <Input
                value={phoneNumber}
                onChange={(event) => setPhoneNumber(event.target.value.replace(/\D/g, ''))}
                placeholder="International digits only"
              />
              <Button variant="secondary" onClick={requestCode} loading={requestingCode}>
                Get code
              </Button>
            </div>
            {status?.pairingCode ? (
              <div className="rounded-md border border-sl-system/30 bg-sl-system/10 p-3 text-center font-mono text-lg tracking-[0.3em]">
                {status.pairingCode}
              </div>
            ) : null}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
