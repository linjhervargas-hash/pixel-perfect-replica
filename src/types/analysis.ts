export type Verdict = "high_risk" | "suspicious" | "no_signals";
export type Confidence = "low" | "medium" | "high";
export type ScamType =
  | "trabajo_tareas"
  | "falsa_recuperacion"
  | "inversion_cripto"
  | "compra_venta"
  | "falso_banco"
  | "otro";

export interface AnalysisSignal {
  title: string;
  description: string;
}

export interface AnalysisInput {
  images?: File[];
  text?: string;
  link?: string;
}

export interface AnalysisResult {
  verdict: Verdict;
  confidence: Confidence;
  scamType?: ScamType;
  signals: AnalysisSignal[];
  nextSteps: string[];
  summary: string;
}

export const SCAM_TYPE_VALUES: readonly ScamType[] = [
  "trabajo_tareas",
  "falsa_recuperacion",
  "inversion_cripto",
  "compra_venta",
  "falso_banco",
  "otro",
];

export function isScamType(value: unknown): value is ScamType {
  return typeof value === "string" && (SCAM_TYPE_VALUES as readonly string[]).includes(value);
}
