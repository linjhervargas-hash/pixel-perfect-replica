import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  RotateCcw,
  ShieldAlert,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AnalysisResult, Verdict } from "@/types/analysis";
import {
  ANALYSIS_DISCLAIMER,
  CONFIDENCE_LABEL,
  NO_SIGNALS_CAVEAT,
  SCAM_TYPE_GUIDE,
  SCAM_TYPE_LABEL,
  VERDICT_COPY,
} from "@/features/lj/analysis-copy";

const VERDICT_STYLE: Record<Verdict, { className: string; Icon: typeof ShieldAlert }> = {
  high_risk: { className: "result-danger", Icon: ShieldAlert },
  suspicious: { className: "result-warning", Icon: TriangleAlert },
  no_signals: { className: "result-none", Icon: CheckCircle2 },
};

const LIGHTS: Verdict[] = ["high_risk", "suspicious", "no_signals"];

export function AnalysisResultView({
  result,
  onReset,
}: {
  result: AnalysisResult;
  onReset: () => void;
}) {
  const { className, Icon } = VERDICT_STYLE[result.verdict];
  const copy = VERDICT_COPY[result.verdict];
  const guide = result.scamType ? SCAM_TYPE_GUIDE[result.scamType] : undefined;
  const showScamType = result.scamType && result.scamType !== "otro";

  return (
    <article className="analysis-result fade-in mt-5" aria-labelledby="veredicto-titulo">
      <header className={`result-card ${className}`}>
        <div className="flex items-start gap-4">
          <Icon className="shrink-0" size={34} aria-hidden />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <p className="text-xs font-bold uppercase tracking-wide">{copy.label}</p>
              <span className="traffic-light" aria-hidden>
                {LIGHTS.map((v) => (
                  <span
                    key={v}
                    className={`traffic-dot traffic-${v} ${v === result.verdict ? "is-on" : ""}`}
                  />
                ))}
              </span>
            </div>
            <h2 id="veredicto-titulo" className="mt-1 text-xl font-bold sm:text-2xl">
              {copy.title}
            </h2>
          </div>
        </div>
        <p className="mt-4 text-sm sm:text-base">{result.summary}</p>
        <p className="mt-4 text-xs font-semibold">
          Nivel de confianza del análisis: {CONFIDENCE_LABEL[result.confidence]}
        </p>
        {result.verdict === "no_signals" && (
          <p className="mt-3 flex items-start gap-2 border-t border-current/20 pt-3 text-sm font-semibold">
            <Info size={16} className="mt-0.5 shrink-0" />
            {NO_SIGNALS_CAVEAT}
          </p>
        )}
      </header>

      <div className="analysis-body">
        {result.signals.length > 0 && (
          <section>
            <h3 className="text-base font-bold">Señales detectadas</h3>
            <ul className="mt-3 space-y-3">
              {result.signals.map((s) => (
                <li key={s.title} className="flex items-start gap-3">
                  <TriangleAlert
                    size={17}
                    className={`mt-1 shrink-0 ${result.verdict === "high_risk" ? "text-danger" : "text-warning"}`}
                    aria-hidden
                  />
                  <div>
                    <p className="text-sm font-semibold">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {showScamType && result.scamType && (
          <section>
            <h3 className="text-base font-bold">Tipo de estafa probable</h3>
            <p className="mt-2 text-sm">{SCAM_TYPE_LABEL[result.scamType]}</p>
            {guide && (
              <Link
                to="/guias/$slug"
                params={{ slug: guide }}
                className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary"
              >
                <BookOpen size={15} />
                Leé la guía para reconocerla
                <ArrowRight size={14} />
              </Link>
            )}
          </section>
        )}

        <section>
          <h3 className="text-base font-bold">Qué hacer ahora</h3>
          <ol className="mt-3 space-y-3">
            {result.nextSteps.map((step, i) => (
              <li key={step} className="flex items-start gap-3 text-sm">
                <span className="step-number h-7 w-7 text-xs">{i + 1}</span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="notice" role="note">
          <Info size={18} />
          <p className="font-semibold">{ANALYSIS_DISCLAIMER}</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {result.verdict !== "no_signals" && (
            <Button asChild className="whitespace-normal">
              <Link to="/reportar" search={result.scamType ? { estafa: result.scamType } : {}}>
                <ShieldAlert />
                Reportar esta estafa
              </Link>
            </Button>
          )}
          <Button type="button" variant="outline" onClick={onReset} className="whitespace-normal">
            <RotateCcw />
            Analizar otra conversación
          </Button>
          <Button asChild variant="ghost" className="whitespace-normal">
            <Link to="/guias/$slug" params={{ slug: "me-estafaron" }}>
              Me estafaron, qué hago
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
