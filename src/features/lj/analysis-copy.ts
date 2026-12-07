import type { Confidence, ScamType, Verdict } from "@/types/analysis";
import type { ReportChannel, ReportDataType } from "@/types/report";

export const ANALYSIS_DISCLAIMER =
  "Este análisis es una orientación hecha con IA, no una garantía. Ante la duda, no transfieras dinero ni compartas códigos.";

export const NO_SIGNALS_CAVEAT = "Que no encontremos señales no significa que sea seguro.";

export const VERDICT_COPY: Record<Verdict, { label: string; title: string }> = {
  high_risk: { label: "Alto riesgo", title: "Esto tiene muchas señales de estafa" },
  suspicious: { label: "Dudoso", title: "Hay señales que conviene revisar" },
  no_signals: {
    label: "Sin señales claras",
    title: "No encontramos señales claras de estafa",
  },
};

export const CONFIDENCE_LABEL: Record<Confidence, string> = {
  low: "Bajo",
  medium: "Medio",
  high: "Alto",
};

export const NEXT_STEPS: Record<Verdict, string[]> = {
  high_risk: [
    "No transfieras dinero ni pagues ninguna “tasa” o “desbloqueo”.",
    "No compartas claves, tokens ni códigos que te lleguen por SMS.",
    "Guardá capturas de la conversación y cortá el contacto.",
    "Si ya pagaste, avisá a tu banco o billetera virtual cuanto antes.",
  ],
  suspicious: [
    "Frená antes de responder o pagar: la urgencia es una señal de alerta.",
    "Confirmá por otro medio con quién estás hablando (web oficial, teléfono conocido).",
    "No compartas datos personales, claves ni códigos.",
  ],
  no_signals: [
    "Si te piden dinero o datos más adelante, volvé a analizar la conversación.",
    "Nunca compartas claves, tokens ni códigos, aunque parezca alguien conocido.",
  ],
};

export const SCAM_TYPE_LABEL: Record<ScamType, string> = {
  trabajo_tareas: "Oferta de trabajo por tareas",
  falsa_recuperacion: "Recuperación de fondos",
  inversion_cripto: "Inversión o cripto",
  compra_venta: "Compra o venta falsa",
  falso_banco: "Se hicieron pasar por un banco o familiar",
  otro: "Otra",
};

/** Guide that explains each scam type, when one exists. */
export const SCAM_TYPE_GUIDE: Partial<Record<ScamType, string>> = {
  trabajo_tareas: "trabajo-por-tareas",
  falsa_recuperacion: "recuperacion",
  inversion_cripto: "prevencion",
  compra_venta: "prevencion",
  falso_banco: "prevencion",
};

export const DATA_TYPE_OPTIONS: { value: ReportDataType; label: string }[] = [
  { value: "telefono", label: "Teléfono o WhatsApp" },
  { value: "link", label: "Link" },
  { value: "usuario", label: "Usuario de red social" },
  { value: "email", label: "Email" },
  { value: "billetera", label: "Billetera cripto" },
  { value: "cbu_alias", label: "CBU o alias" },
];

/** Labels used by the current browser-local store and moderation panel. */
export const LEGACY_DATA_TYPE: Record<ReportDataType, string> = {
  telefono: "Teléfono",
  link: "Link",
  usuario: "Usuario de Instagram",
  email: "Email",
  billetera: "Billetera cripto",
  cbu_alias: "CBU o alias",
};

export const CHANNEL_OPTIONS: { value: ReportChannel; label: string }[] = [
  { value: "whatsapp", label: "WhatsApp" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook", label: "Facebook" },
  { value: "telegram", label: "Telegram" },
  { value: "llamada", label: "Llamada" },
  { value: "email", label: "Email" },
  { value: "otro", label: "Otro" },
];

/** Accepts the new slug or an old Spanish label (links from the verifier). */
export function toDataType(value: string | undefined): ReportDataType | "" {
  if (!value) return "";
  if (DATA_TYPE_OPTIONS.some((o) => o.value === value)) return value as ReportDataType;
  if (["Teléfono", "Número de WhatsApp"].includes(value)) return "telefono";
  if (value === "Link") return "link";
  if (value.includes("Usuario")) return "usuario";
  if (value === "Email") return "email";
  if (value === "Billetera cripto") return "billetera";
  if (value === "CBU o alias") return "cbu_alias";
  return "";
}
