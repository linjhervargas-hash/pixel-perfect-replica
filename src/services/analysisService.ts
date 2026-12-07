import type { AnalysisInput, AnalysisResult } from "@/types/analysis";
import { mockAnalyze } from "./analysisMock";

export const ANALYSIS_LIMITS = {
  maxImages: 5,
  maxImageBytes: 5 * 1024 * 1024,
  acceptedTypes: ["image/png", "image/jpeg", "image/webp"] as const,
  maxTextLength: 5000,
};

export class AnalysisInputError extends Error {}

function validate(input: AnalysisInput) {
  const images = input.images ?? [];
  const text = input.text?.trim() ?? "";
  const link = input.link?.trim() ?? "";
  if (!images.length && !text && !link)
    throw new AnalysisInputError("Subí al menos una captura o pegá el mensaje.");
  if (images.length > ANALYSIS_LIMITS.maxImages)
    throw new AnalysisInputError(`Podés subir hasta ${ANALYSIS_LIMITS.maxImages} capturas.`);
  if (
    images.some(
      (f) =>
        !(ANALYSIS_LIMITS.acceptedTypes as readonly string[]).includes(f.type) ||
        f.size > ANALYSIS_LIMITS.maxImageBytes,
    )
  )
    throw new AnalysisInputError("Usá imágenes PNG, JPG o WEBP de hasta 5 MB.");
  if (text.length > ANALYSIS_LIMITS.maxTextLength)
    throw new AnalysisInputError("El mensaje es muy largo. Pegá la parte más importante.");
}

/**
 * Analyzes a conversation (screenshots, pasted text and/or a link) and returns
 * a verdict. The UI must only call this function, never the mock directly.
 *
 * TODO: Reemplazar por llamada a Supabase Edge Function que use un modelo de IA
 * con visión. La API key nunca va en el front. The function should receive the
 * images (e.g. as multipart or short-lived storage paths that are deleted after
 * analysis, since we promise screenshots are not stored), validate size/type
 * server-side, and return a JSON object matching `AnalysisResult`.
 */
export async function analyzeConversation(input: AnalysisInput): Promise<AnalysisResult> {
  validate(input);
  return mockAnalyze(input);
}
