/**
 * Simulated analysis. Only `analysisService` may import this file: the UI must
 * never depend on it, so it can be deleted when the real backend is connected.
 */
import type {
  AnalysisInput,
  AnalysisResult,
  AnalysisSignal,
  ScamType,
  Verdict,
} from "@/types/analysis";
import { NEXT_STEPS } from "@/features/lj/analysis-copy";

interface Rule {
  scamType: ScamType;
  keywords: string[];
  signals: AnalysisSignal[];
  summary: string;
}

const RULES: Rule[] = [
  {
    scamType: "trabajo_tareas",
    keywords: ["tareas", "depositá", "deposita", "ganancia", "desbloquear", "comisión"],
    signals: [
      {
        title: "Pago por tareas simples",
        description: "Ofrecen plata fácil por dar likes, reseñas o completar tareas online.",
      },
      {
        title: "Te piden depositar para seguir",
        description: "Para cobrar o “desbloquear” tus ganancias primero tenés que transferir.",
      },
      {
        title: "Ganancias que suben rápido",
        description: "Te muestran saldos que crecen para que confíes y pongas más dinero.",
      },
    ],
    summary:
      "El mensaje sigue el patrón del trabajo por tareas: primero te pagan poco y después te piden depositar para cobrar.",
  },
  {
    scamType: "falsa_recuperacion",
    keywords: [
      "recuperar tu dinero",
      "recuperar su dinero",
      "recuperamos",
      "recuperación de fondos",
      "gestor",
      "abogado especialista",
    ],
    signals: [
      {
        title: "Prometen recuperar lo que perdiste",
        description: "Nadie puede garantizar la devolución de una estafa a cambio de un pago.",
      },
      {
        title: "Cobro por adelantado",
        description: "Piden honorarios, “tasas” o impuestos antes de hacer cualquier gestión.",
      },
      {
        title: "Te contactaron sin que lo pidas",
        description: "Saben que te estafaron y aprovechan para volver a engañarte.",
      },
    ],
    summary:
      "Es una falsa recuperación de fondos: se presentan como gestores que devuelven tu dinero, pero cobran antes y desaparecen.",
  },
  {
    scamType: "inversion_cripto",
    keywords: ["invertí", "inversión", "inversion", "cripto", "usdt", "rentabilidad", "trading"],
    signals: [
      {
        title: "Rentabilidad garantizada",
        description: "Prometen ganancias altas y seguras, algo que ninguna inversión real ofrece.",
      },
      {
        title: "Presión para entrar ya",
        description: "Te apuran con cupos limitados o una oportunidad que “se termina hoy”.",
      },
    ],
    summary:
      "Tiene señales típicas de inversiones falsas: ganancias aseguradas y urgencia para que transfieras.",
  },
  {
    scamType: "falso_banco",
    keywords: [
      "token",
      "clave",
      "código de verificación",
      "homebanking",
      "tu cuenta fue bloqueada",
    ],
    signals: [
      {
        title: "Te piden claves o códigos",
        description: "Ningún banco te pide claves, tokens ni códigos por chat o teléfono.",
      },
      {
        title: "Urgencia por un supuesto problema",
        description: "Inventan un bloqueo o un movimiento raro para que actúes sin pensar.",
      },
    ],
    summary:
      "Parece alguien haciéndose pasar por un banco para conseguir tus claves o códigos de acceso.",
  },
];

const SUSPICIOUS_KEYWORDS = ["urgente", "transferí", "transferencia", "seña", "alias", "cbu"];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function build(
  verdict: Verdict,
  partial: Omit<AnalysisResult, "verdict" | "nextSteps">,
): AnalysisResult {
  return { verdict, nextSteps: NEXT_STEPS[verdict], ...partial };
}

export async function mockAnalyze(input: AnalysisInput): Promise<AnalysisResult> {
  await delay(1500 + Math.random() * 500);
  const haystack = `${input.text ?? ""} ${input.link ?? ""}`.toLowerCase();

  // Lets testers see the error state on purpose.
  if (haystack.includes("#error")) throw new Error("Simulated analysis failure");

  const matches = RULES.map((rule) => ({
    rule,
    hits: rule.keywords.filter((k) => haystack.includes(k)).length,
  }))
    .filter((m) => m.hits > 0)
    .sort((a, b) => b.hits - a.hits);
  const best = matches[0];
  if (best) {
    return build("high_risk", {
      confidence: best.hits >= 2 ? "high" : "medium",
      scamType: best.rule.scamType,
      signals: best.rule.signals,
      summary: best.rule.summary,
    });
  }

  const hasText = haystack.trim().length > 0;
  const hasImages = (input.images?.length ?? 0) > 0;

  if (SUSPICIOUS_KEYWORDS.some((k) => haystack.includes(k))) {
    return build("suspicious", {
      confidence: "medium",
      scamType: "otro",
      signals: [
        {
          title: "Te piden dinero o datos de pago",
          description: "Antes de transferir, confirmá por otro medio con quién estás hablando.",
        },
        {
          title: "Tono de urgencia",
          description: "Apurarte es una forma común de que no te detengas a revisar.",
        },
      ],
      summary:
        "No encaja en un patrón claro de estafa, pero hay pedidos de dinero o urgencia que conviene revisar.",
    });
  }

  if (hasImages && !hasText) {
    return build("suspicious", {
      confidence: "low",
      signals: [
        {
          title: "Revisión parcial de las capturas",
          description: "Con imágenes solas el análisis es menos preciso. Sumá el texto si podés.",
        },
        {
          title: "Contacto que no esperabas",
          description: "Si no conocés a quien te escribe, tomalo con cuidado hasta confirmarlo.",
        },
      ],
      summary:
        "Revisamos las capturas, pero no pudimos confirmar si es estafa. Tomalo con cuidado y, si podés, pegá también el texto del mensaje.",
    });
  }

  return build("no_signals", {
    confidence: hasText && haystack.trim().length > 60 ? "medium" : "low",
    signals: [],
    summary:
      "No encontramos las señales típicas de estafa en lo que compartiste. Igual, mantené la precaución.",
  });
}
