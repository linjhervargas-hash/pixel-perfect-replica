import { useEffect, useRef, useState, type DragEvent } from "react";
import { ImagePlus, LoaderCircle, LockKeyhole, MessageSquareText, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ANALYSIS_LIMITS,
  AnalysisInputError,
  analyzeConversation,
} from "@/services/analysisService";
import type { AnalysisInput, AnalysisResult } from "@/types/analysis";
import { AnalysisResultView } from "./analysis-result";

interface Shot {
  id: string;
  file: File;
  url: string;
}

type Status = "idle" | "loading" | "error" | "done";

const URL_ONLY = /^(https?:\/\/|www\.)\S+$/i;

export function Analyzer() {
  const [tab, setTab] = useState("capturas");
  const [shots, setShots] = useState<Shot[]>([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [inputError, setInputError] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const blockRef = useRef<HTMLDivElement>(null);
  const shotsRef = useRef(shots);
  shotsRef.current = shots;

  // Release preview URLs when the component goes away.
  useEffect(() => () => shotsRef.current.forEach((s) => URL.revokeObjectURL(s.url)), []);

  useEffect(() => {
    if (status === "done" || status === "error")
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [status]);

  function addFiles(list: FileList | null) {
    if (!list?.length) return;
    const files = Array.from(list);
    const room = ANALYSIS_LIMITS.maxImages - shots.length;
    const accepted: File[] = [];
    let error = "";
    for (const file of files) {
      if (!(ANALYSIS_LIMITS.acceptedTypes as readonly string[]).includes(file.type))
        error = "Usá imágenes PNG, JPG o WEBP.";
      else if (file.size > ANALYSIS_LIMITS.maxImageBytes)
        error = "Cada captura puede pesar hasta 5 MB.";
      else if (accepted.length >= room)
        error = `Podés subir hasta ${ANALYSIS_LIMITS.maxImages} capturas.`;
      else accepted.push(file);
    }
    setShots((s) => [
      ...s,
      ...accepted.map((file) => ({
        id: crypto.randomUUID(),
        file,
        url: URL.createObjectURL(file),
      })),
    ]);
    setInputError(error);
  }

  function removeShot(id: string) {
    setShots((s) => {
      const target = s.find((x) => x.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return s.filter((x) => x.id !== id);
    });
    setInputError("");
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    addFiles(e.dataTransfer.files);
  }

  async function analyze() {
    const trimmed = text.trim();
    const input: AnalysisInput = {
      images: shots.map((s) => s.file),
      ...(URL_ONLY.test(trimmed) ? { link: trimmed } : { text: trimmed }),
    };
    if (!shots.length && !trimmed) {
      setInputError(
        tab === "capturas"
          ? "Subí al menos una captura de la conversación."
          : "Pegá el mensaje o el link que te llegó.",
      );
      return;
    }
    setInputError("");
    setStatus("loading");
    setResult(null);
    try {
      setResult(await analyzeConversation(input));
      setStatus("done");
    } catch (err) {
      if (err instanceof AnalysisInputError) {
        setInputError(err.message);
        setStatus("idle");
      } else setStatus("error");
    }
  }

  function reset() {
    shots.forEach((s) => URL.revokeObjectURL(s.url));
    setShots([]);
    setText("");
    setResult(null);
    setStatus("idle");
    setInputError("");
    blockRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const loading = status === "loading";
  const otherTabNote =
    tab === "capturas" && text.trim()
      ? "También vamos a analizar el mensaje que pegaste."
      : tab === "texto" && shots.length
        ? `También vamos a analizar ${shots.length === 1 ? "la captura que subiste" : `las ${shots.length} capturas que subiste`}.`
        : "";

  return (
    <div id="analizar" ref={blockRef} className="scroll-mt-6">
      <section className="analyzer-card" aria-labelledby="analizar-titulo">
        <h2 id="analizar-titulo" className="flex items-center gap-2 text-base font-bold">
          <Sparkles size={18} className="text-teal" />
          Analizar
        </h2>
        <Tabs value={tab} onValueChange={setTab} className="mt-4">
          <TabsList className="grid h-auto w-full grid-cols-2">
            <TabsTrigger value="capturas" className="min-h-10 gap-2 whitespace-normal">
              <ImagePlus size={16} />
              Subir capturas
            </TabsTrigger>
            <TabsTrigger value="texto" className="min-h-10 gap-2 whitespace-normal">
              <MessageSquareText size={16} />
              Pegar mensaje o link
            </TabsTrigger>
          </TabsList>
          <TabsContent value="capturas" className="mt-4">
            <input
              ref={fileInput}
              id="capturas-input"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="sr-only"
              disabled={loading}
              onChange={(e) => {
                addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            {shots.length < ANALYSIS_LIMITS.maxImages && (
              <label
                htmlFor="capturas-input"
                className={`dropzone ${dragging ? "dropzone-active" : ""}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
              >
                <ImagePlus size={28} className="text-teal" />
                <span className="text-sm font-semibold">
                  Elegí capturas de tu galería
                  <span className="hidden font-normal text-muted-foreground md:inline">
                    {" "}
                    o arrastralas acá
                  </span>
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  De 1 a 5 imágenes PNG, JPG o WEBP, hasta 5 MB cada una.
                </span>
              </label>
            )}
            {shots.length > 0 && (
              <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5" aria-label="Capturas">
                {shots.map((s, i) => (
                  <li key={s.id} className="relative">
                    <img
                      src={s.url}
                      alt={`Captura ${i + 1}`}
                      className="aspect-[3/4] w-full rounded-md border object-cover"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="icon"
                      className="absolute top-1 right-1 h-8 w-8 rounded-full shadow"
                      aria-label={`Quitar captura ${i + 1}`}
                      disabled={loading}
                      onClick={() => removeShot(s.id)}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
            {shots.length > 0 && (
              <p className="mt-2 text-xs text-muted-foreground">
                {shots.length} de {ANALYSIS_LIMITS.maxImages} capturas
              </p>
            )}
          </TabsContent>
          <TabsContent value="texto" className="mt-4">
            <label htmlFor="mensaje-input" className="sr-only">
              Mensaje o link que te llegó
            </label>
            <textarea
              id="mensaje-input"
              rows={5}
              maxLength={ANALYSIS_LIMITS.maxTextLength}
              value={text}
              disabled={loading}
              onChange={(e) => {
                setText(e.target.value);
                setInputError("");
              }}
              placeholder="Pegá acá el mensaje que te mandaron o el link que te pasaron"
              className="resize-y"
            />
          </TabsContent>
        </Tabs>
        {otherTabNote && <p className="mt-2 text-xs text-muted-foreground">{otherTabNote}</p>}
        {inputError && (
          <p role="alert" className="mt-3 text-sm text-danger">
            {inputError}
          </p>
        )}
        <Button
          type="button"
          size="lg"
          className="mt-4 w-full"
          onClick={analyze}
          disabled={loading}
        >
          {loading ? <LoaderCircle className="animate-spin" /> : <Sparkles />}
          {loading ? "Analizando…" : "Analizar con IA"}
        </Button>
        <p className="mt-3 flex items-start gap-2 text-xs sm:items-center sm:justify-center text-muted-foreground">
          <LockKeyhole size={13} className="mt-0.5 shrink-0 sm:mt-0" />
          Tus capturas no se guardan. No necesitás una cuenta.
        </p>
      </section>

      <div ref={resultRef} className="scroll-mt-6" aria-live="polite">
        {loading && (
          <div role="status" className="analysis-status mt-5">
            <LoaderCircle className="animate-spin text-teal" size={22} />
            <span>Analizando la conversación…</span>
          </div>
        )}
        {status === "error" && (
          <div role="alert" className="analysis-status result-danger mt-5 flex-wrap">
            <span className="flex-1">No pudimos analizar. Probá de nuevo.</span>
            <Button type="button" size="sm" variant="outline" onClick={analyze}>
              Reintentar
            </Button>
          </div>
        )}
        {status === "done" && result && <AnalysisResultView result={result} onReset={reset} />}
      </div>
    </div>
  );
}
