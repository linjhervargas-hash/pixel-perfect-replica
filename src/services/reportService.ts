import type { NewReport, Report } from "@/types/report";

const STORAGE_KEY = "lj-reports-v2";

/**
 * Saves a community report. New reports always enter as "pending": nothing is
 * shown publicly until a moderator approves it.
 *
 * TODO: Reemplazar por insert en Supabase (tabla `reportes`) vía Edge Function o
 * RLS que solo permita crear filas con status "pending". Las evidencias van a
 * storage privado; `evidenceUrls` debe guardar rutas privadas, nunca data URLs.
 */
export async function submitReport(report: NewReport): Promise<Report> {
  const saved: Report = {
    ...report,
    value: report.value.trim(),
    story: report.story.trim(),
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  const existing = readReports();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...existing, saved]));
  return saved;
}

function readReports(): Report[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as Report[]) : [];
  } catch {
    return [];
  }
}
