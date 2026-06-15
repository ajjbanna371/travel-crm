import { loadEnvConfig } from "@next/env";
import { startBillingWorker } from "@/workers/billing.worker";
import { startCleanupWorker } from "@/workers/cleanup.worker";
import { startFastagWorker } from "@/workers/fastag.worker";
import { startGpsWorker } from "@/workers/gps.worker";
import { startNotificationWorker } from "@/workers/notification.worker";
import { startPdfWorker } from "@/workers/pdf.worker";
import { startReminderWorker } from "@/workers/reminder.worker";
import { startReportWorker } from "@/workers/report.worker";
import { startWhatsAppWorker } from "@/workers/whatsapp.worker";

loadEnvConfig(process.cwd());

const workers = [
  startWhatsAppWorker(),
  startPdfWorker(),
  startFastagWorker(),
  startGpsWorker(),
  startNotificationWorker(),
  startReminderWorker(),
  startBillingWorker(),
  startReportWorker(),
  startCleanupWorker()
].filter(Boolean);

console.log(`[workers] ${workers.length} worker(s) active.`);

async function shutdown() {
  await Promise.all(workers.map((worker) => worker?.close()));
  process.exit(0);
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
