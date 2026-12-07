import type { ScamType } from "./analysis";

export type ReportDataType = "telefono" | "link" | "usuario" | "email" | "billetera" | "cbu_alias";
export type ReportChannel =
  "whatsapp" | "instagram" | "facebook" | "telegram" | "llamada" | "email" | "otro";
export type ReportStatus = "pending" | "approved" | "rejected";

export interface Report {
  dataType: ReportDataType;
  value: string;
  scamType: ScamType;
  channel: ReportChannel;
  story: string;
  evidenceUrls?: string[];
  /** ISO 8601 */
  createdAt: string;
  status: ReportStatus;
}

/** What the public form sends. Status and date are always set by the service. */
export type NewReport = Omit<Report, "status" | "createdAt">;
