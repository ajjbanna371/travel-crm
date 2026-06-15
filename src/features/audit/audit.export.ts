import * as XLSX from "xlsx";
import type { AuditExportFormat, AuditExportResult } from "./audit.types";

const EXPORT_COLUMNS = ["createdAt", "agencyName", "userName", "module", "action", "entityType", "entityId", "severity", "description", "ipAddress", "userAgent"] as const;

export function buildAuditExportFilename(scope: "agency" | "platform", format: AuditExportFormat) {
  const date = new Date().toISOString().slice(0, 10);
  return `${scope}-audit-logs-${date}.${format}`;
}

export function mapAuditRowsForExport(rows: Array<Record<string, unknown>>) {
  return rows.map((row) => {
    const mapped: Record<string, string | number | null> = {};
    for (const column of EXPORT_COLUMNS) {
      const value = row[column];
      mapped[column] = value === undefined ? null : value === null ? null : typeof value === "object" ? JSON.stringify(value) : String(value);
    }
    return mapped;
  });
}

export function auditRowsToCsv(rows: Array<Record<string, string | number | null>>) {
  const header = EXPORT_COLUMNS.join(",");
  const lines = rows.map((row) =>
    EXPORT_COLUMNS.map((column) => escapeCsv(row[column]))
      .join(",")
  );
  return [header, ...lines].join("\n");
}

export function auditRowsToXlsx(rows: Array<Record<string, string | number | null>>, sheetName = "Audit Logs") {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
  return XLSX.write(workbook, { bookType: "xlsx", type: "buffer" });
}

export function buildAuditDownloadPayload(result: AuditExportResult) {
  if (result.format === "csv") {
    return {
      filename: result.filename,
      contentType: "text/csv",
      body: auditRowsToCsv(result.rows)
    };
  }
  return {
    filename: result.filename,
    contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    body: auditRowsToXlsx(result.rows)
  };
}

function escapeCsv(value: string | number | null) {
  if (value === null) return "";
  const text = String(value);
  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}
