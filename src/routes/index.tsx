import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, ArrowUpRight, ShieldCheck, LockKeyhole, Users,
  BriefcaseBusiness, HeartHandshake, TrendingUp, Upload, ScanSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Analyzer } from "@/components/lj/analyzer";
import logoAsset from "@/assets/lj-logo.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LJ · Tu escudo frente a las estafas digitales" },
      { name: "description", content: "Analizá mensajes y capturas para detectar señales de estafa. Orientación clara, reportes anónimos y guías para cuidarte, sin cobros ni cuentas." },
      { property: "og:title", content: "LJ · Tu escudo frente a las estafas digitales" },
      { property: "og:description", content: "Analizá una conversación, reconocé las señales y cuidate junto a la comunidad LJ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
function Home() {
  const cards = [
    { title: "Trabajo por tareas", text: "Te ofrecen pagos por tareas simples. Después, te piden depositar dinero.", slug: "trabajo-por-tareas", Icon: BriefcaseBusiness, tone: "bg-teal-soft text-teal" },
    { title: "Falsa recuperación de fondos", text: "Prometen recuperar lo que perdiste, pero primero te cobran por adelantado.", slug: "recuperacion", Icon: HeartHandshake, tone: "bg-warning-soft text-warning" },
    { title: "Inversión o cripto", text: "Ganancias rápidas y garantizadas que esconden un riesgo muy real.", slug: "prevencion", Icon: TrendingUp, tone: "bg-secondary text-primary" },
  ];
  return (
    <main>
      <section className="home-hero brand-surface">
        <img src={logoAsset.url} className="hero-image" alt="Escudo LJ con águila, circuitos azules y bordes dorados" width={590} height={640} />
        <div className="container-lj">
          <div className="hero-copy">
            <span className="eyebrow">Una comunidad. Más protección.</span>
            <h1 className="hero-title">LJ<span className="text-gold">.</span> Tu escudo digital</h1>
            <p className="hero-subtitle">Antes de responder, tomá un momento.<br />Analizá lo que te llegó y reconocé las señales de estafa.</p>
            <div className="hero-meta">
              <span><ShieldCheck size={15} /> Sin cobros</span>
              <span><LockKeyhole size={15} /> Sin cuenta</span>
              <span><Users size={15} /> Entre todos</span>
            </div>
          </div>
        </div>
      </section>
      <section className="analysis-section">
        <div className="container-lj analysis-layout">
          <div className="analysis-intro">
            <span className="eyebrow">Antes de dar el siguiente paso</span>
            <h2>¿Te llegó algo sospechoso?</h2>
            <p>Subí la conversación o pegá el mensaje. La IA busca señales de estafa y te orienta sobre qué hacer.</p>
            <div className="analysis-intro-links">
              <Button asChild variant="outline" size="sm"><Link to="/guias/$slug" params={{ slug: "me-estafaron" }}><HeartHandshake />Me estafaron, qué hago<ArrowRight /></Link></Button>
              <Button asChild variant="link" size="sm"><Link to="/reportar">Reportar una estafa<ArrowUpRight /></Link></Button>
            </div>
          </div>
          <Analyzer />
        </div>
      </section>
      <section className="container-lj py-12">
        <div className="section-heading">
          <div><span className="eyebrow">Reconocé las señales</span><h2 className="section-title">No todas las estafas parecen estafas.</h2></div>
          <Button asChild variant="link" className="hidden shrink-0 sm:inline-flex"><Link to="/guias">Todas las guías<ArrowRight /></Link></Button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {cards.map((c, i) => (
            <Link to="/guias/$slug" params={{ slug: c.slug }} key={c.title} className="scam-card">
              <span className="scam-index">0{i + 1}</span>
              <div className={`icon-tile ${c.tone}`}><c.Icon size={23} strokeWidth={1.7} /></div>
              <h3 className="mt-5 text-base font-bold">{c.title}</h3>
              <p className="mt-3 text-sm text-muted-foreground">{c.text}</p>
              <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-primary">Conocé las señales<ArrowRight size={14} /></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="container-lj border-t py-10">
        <div className="section-heading"><div><span className="eyebrow">Más claridad, menos dudas</span><h2 className="section-title">Un paso a la vez.</h2></div></div>
        <div className="grid gap-7 md:grid-cols-3">
          {[
            { title: "Compartí lo que te llegó", text: "Capturas, el mensaje o el link que te mandaron.", Icon: Upload },
            { title: "Reconocé las señales", text: "La IA te explica qué encontró y por qué.", Icon: ScanSearch },
            { title: "Cuidate y cuidá a otros", text: "Si era estafa, tu reporte puede ayudar a alguien más.", Icon: Users },
          ].map((s, i) => (
            <div key={s.title} className="flex items-start gap-4">
              <span className="step-number">0{i + 1}</span>
              <div><s.Icon size={20} className="mb-3 text-teal" /><h3 className="text-sm font-bold">{s.title}</h3><p className="mt-2 text-xs text-muted-foreground">{s.text}</p></div>
            </div>
          ))}
        </div>
        <p className="mt-8 text-xs text-muted-foreground">Próximamente: consultá si un dato ya fue reportado por la comunidad.</p>
      </section>
      <section className="community-band brand-surface">
        <div className="container-lj community-inner">
          <div><span className="eyebrow">La protección también se comparte</span><h2>Tu experiencia puede cuidar a alguien más.</h2><p className="text-sm text-muted-foreground">Sin culpas. Sin exponer tu identidad.</p></div>
          <Button asChild variant="outline"><Link to="/reportar"><ShieldCheck />Reportar una estafa<ArrowRight /></Link></Button>
        </div>
      </section>
    </main>
  );
}
