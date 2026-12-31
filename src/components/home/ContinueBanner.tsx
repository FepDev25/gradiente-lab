"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Download, History, Upload } from "lucide-react";
import { CASE_STUDIES, getCaseSolvedCount } from "@/data/cases";
import { CONCEPTS } from "@/data/concepts";
import { TOPICS } from "@/data/curriculum";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

export function ContinueBanner() {
  const hydrated = useHasHydrated();
  const completedSlugs = useProgressStore((s) => s.completedSlugs);
  const completedCases = useProgressStore((s) => s.completedCases);
  const completedCaseChallenges = useProgressStore(
    (s) => s.completedCaseChallenges
  );
  const exploredConcepts = useProgressStore((s) => s.exploredConcepts);
  const lastVisited = useProgressStore((s) => s.lastVisited);
  const activePathId = useProgressStore((s) => s.activePathId);
  const importProgress = useProgressStore((s) => s.importProgress);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{
    tone: "ok" | "err";
    text: string;
  } | null>(null);

  if (!hydrated) return null;

  const hasActivity =
    Boolean(lastVisited) ||
    completedSlugs.length > 0 ||
    completedCases.length > 0 ||
    exploredConcepts.length > 0 ||
    Object.keys(completedCaseChallenges).length > 0;

  if (!hasActivity) return null;

  const availableLabs = TOPICS.filter((t) => t.status === "disponible").length;
  const totalExercisesSolved = CASE_STUDIES.reduce(
    (sum, c) => sum + getCaseSolvedCount(c.slug, completedCaseChallenges[c.slug]),
    0
  );

  const handleExport = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      state: {
        completedSlugs,
        completedCases,
        completedCaseChallenges,
        exploredConcepts,
        lastVisited,
        activePathId,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gradiente-lab-progreso.json";
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg({ tone: "ok", text: "Respaldo JSON descargado." });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const res = importProgress(parsed);
      if (res.ok) {
        setStatusMsg({ tone: "ok", text: "Progreso importado correctamente." });
      } else {
        setStatusMsg({
          tone: "err",
          text: res.error ?? "No se pudo importar el archivo.",
        });
      }
    } catch {
      setStatusMsg({
        tone: "err",
        text: "Archivo inválido: debe ser un respaldo JSON válido.",
      });
    } finally {
      e.target.value = "";
    }
  };

  const continueHref = lastVisited
    ? lastVisited.type === "case"
      ? `/casos/${lastVisited.slug}`
      : `/tema/${lastVisited.slug}`
    : "/#mapa";

  return (
    <section
      aria-label="Continuar aprendizaje"
      className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4"
    >
      <div className="group flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <OctopusMascot
            pose={
              completedSlugs.length + completedCases.length >= 3
                ? "celebrate"
                : "side"
            }
            className="hidden h-14 w-16 shrink-0 sm:block"
            ariaLabel="Mascota de bienvenida"
          />
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-data-a">
              <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Continuar donde lo dejaste</span>
            </div>
            {lastVisited ? (
              <p className="font-editorial text-2xl font-semibold text-ink truncate">
                {lastVisited.title}
              </p>
            ) : (
              <p className="font-editorial text-2xl font-semibold text-ink">
                Tu progreso local en Gradiente Lab
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {lastVisited && (
            <Link
              href={continueHref}
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-xs sm:text-sm font-medium text-white hover:bg-ink/85 transition-colors"
            >
              <span>
                Retomar {lastVisited.type === "case" ? "caso" : "laboratorio"}
              </span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink transition-colors"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Exportar JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-canvas px-3 py-2.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink transition-colors"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Importar JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
            aria-label="Importar archivo de progreso JSON"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 border-t border-line pt-4 text-xs">
        <StatPill
          label="Laboratorios"
          value={`${completedSlugs.length} / ${availableLabs}`}
          tone="text-data-a"
        />
        <StatPill
          label="Casos reales"
          value={`${completedCases.length} / ${CASE_STUDIES.length}`}
          tone="text-data-b"
        />
        <StatPill
          label="Ejercicios resueltos"
          value={`${totalExercisesSolved}`}
          tone="text-data-ok"
        />
        <StatPill
          label="Conceptos explorados"
          value={`${exploredConcepts.length} / ${CONCEPTS.length}`}
          tone="text-ink"
        />
      </div>

      {statusMsg && (
        <p
          className={`text-xs font-medium ${
            statusMsg.tone === "ok" ? "text-data-ok" : "text-data-err"
          }`}
        >
          {statusMsg.text}
        </p>
      )}
    </section>
  );
}

function StatPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-canvas px-3 py-2">
      <div className="text-ink-muted">{label}</div>
      <div className={`mt-0.5 font-mono-tabular text-base font-semibold ${tone}`}>
        {value}
      </div>
    </div>
  );
}
