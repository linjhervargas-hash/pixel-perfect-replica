import { createFileRoute } from "@tanstack/react-router";
import { Page } from "@/components/lj/shared";
import { ReportForm } from "@/components/lj/report-form";
import { isScamType, type ScamType } from "@/types/analysis";
export const Route = createFileRoute("/reportar")({
  validateSearch: (
    s: Record<string, unknown>,
  ): {
    dato?: string | undefined;
    tipo?: string | undefined;
    estafa?: ScamType | undefined;
  } => ({
    dato: typeof s["dato"] === "string" ? s["dato"] : undefined,
    tipo: typeof s["tipo"] === "string" ? s["tipo"] : undefined,
    estafa: isScamType(s["estafa"]) ? s["estafa"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Reportar una estafa · LJ" },
      {
        name: "description",
        content:
          "Compartí tu experiencia de forma anónima para ayudar a prevenir estafas digitales.",
      },
      { property: "og:title", content: "Reportar una estafa · LJ" },
      {
        property: "og:description",
        content: "Tu aviso ayuda a cuidar a otras personas. Sin registro, sin culpas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ReportPage,
});
function ReportPage() {
  const { dato, tipo, estafa } = Route.useSearch();
  return (
    <Page
      title="Tu experiencia puede cuidar a alguien"
      intro="Contanos qué pasó. Revisamos cada reporte antes de mostrarlo públicamente."
      eyebrow="Reportar una estafa"
    >
      <ReportForm initialValue={dato} initialType={tipo} initialScam={estafa} />
    </Page>
  );
}
