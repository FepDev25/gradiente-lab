"use client";

import { useMemo } from "react";
import { CheckCircle2 } from "lucide-react";
import type { CaseStudyDefinition } from "@/data/cases/types";
import { trainClinicalTree } from "@/lib/cases/supervised";

function PrepShell({
  caseStudy,
  visual,
}: {
  caseStudy: CaseStudyDefinition;
  visual: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-5">
      <div className="space-y-2">
        <h3 className="font-editorial text-2xl font-semibold text-ink">
          {caseStudy.preparationTitle}
        </h3>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed text-pretty max-w-3xl">
          {caseStudy.preparationSummary}
        </p>
      </div>

      <div className="rounded-xl border border-line bg-canvas p-4">
        {visual}
      </div>

      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {caseStudy.preparationBullets.map((item, idx) => (
          <li
            key={idx}
            className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-secondary leading-relaxed"
          >
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-data-ok"
              aria-hidden="true"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HousingPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const rawBars = [
    { label: "Superficie (m²)", min: 35, max: 165, rangeText: "35 – 165 m²", pct: 100 },
    { label: "Antigüedad (años)", min: 0, max: 40, rangeText: "0 – 40 años", pct: 24 },
    { label: "Distancia (km)", min: 0.5, max: 12, rangeText: "0,5 – 12 km", pct: 7 },
    { label: "Habitaciones (ud)", min: 1, max: 5, rangeText: "1 – 5 ud", pct: 3 },
  ];

  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-data-err">Antes · Escalas crudas</span>
              <span className="text-ink-muted">Rango numérico</span>
            </div>
            <div className="space-y-2.5">
              {rawBars.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink">{b.label}</span>
                    <span className="font-mono-tabular text-ink-muted">
                      {b.rangeText}
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full bg-data-err/75"
                      style={{ width: `${Math.max(4, b.pct)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-data-ok">Después · Z-score (μ = 0, σ = 1)</span>
              <span className="text-ink-muted">[-2σ, +2σ]</span>
            </div>
            <div className="space-y-2.5">
              {rawBars.map((b) => (
                <div key={b.label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink">{b.label}</span>
                    <span className="font-mono-tabular text-ink-muted">
                      -1,8 a +1,8 σ
                    </span>
                  </div>
                  <div className="relative h-3 w-full rounded-full bg-subtle overflow-hidden">
                    <div className="absolute left-1/2 top-0 h-full w-px bg-line-strong" />
                    <div
                      className="absolute top-0 h-full rounded-full bg-data-ok/80"
                      style={{ left: "14%", width: "72%" }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}

export function FraudPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="space-y-5">
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-ink">Distribución real de las 500 transacciones</span>
              <span className="font-mono-tabular text-ink-muted">97% vs 3%</span>
            </div>
            <div className="flex h-6 w-full overflow-hidden rounded-lg border border-line">
              <div
                className="flex items-center justify-center bg-data-a/20 text-xs font-medium text-data-a"
                style={{ width: "95%" }}
              >
                485 legítimas (97%)
              </div>
              <div
                className="bg-data-err"
                style={{ width: "5%" }}
                title="15 fraudes (3%)"
              />
            </div>
            <p className="text-xs text-ink-muted">
              La franja roja representa los 15 intentos fraudulentos reales (3% del volumen).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-xl border border-data-err/30 bg-surface p-3.5 space-y-1">
              <div className="text-xs font-semibold text-data-err">
                Antes · Modelo ingenuo (aprobar todo)
              </div>
              <div className="font-mono-tabular text-lg font-semibold text-ink">
                97,0% accuracy · 0% recall
              </div>
              <p className="text-xs text-ink-secondary">
                Parece excelente en una métrica global, pero pierde los 15 fraudes (9 750 € en pérdidas).
              </p>
            </div>
            <div className="rounded-xl border border-data-ok/30 bg-surface p-3.5 space-y-1">
              <div className="text-xs font-semibold text-data-ok">
                Después · Umbral orientado a coste (τ = 0,30)
              </div>
              <div className="font-mono-tabular text-lg font-semibold text-ink">
                Recall alto · Coste mínimo
              </div>
              <p className="text-xs text-ink-secondary">
                Asume unas pocas revisiones manuales (~15 €) para frenar la mayoría de pérdidas (~650 €).
              </p>
            </div>
          </div>
        </div>
      }
    />
  );
}

export function TriagePrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const shallow = useMemo(() => trainClinicalTree(3, 8), []);
  const deep = useMemo(() => trainClinicalTree(8, 1), []);

  const rows = [
    {
      label: "Profundidad 3 (auditable)",
      train: shallow.trainAccuracy * 100,
      val: shallow.valAccuracy * 100,
      note: "3 preguntas máx. · generaliza estable",
      tone: "ok" as const,
    },
    {
      label: "Profundidad 8 (sin poda)",
      train: deep.trainAccuracy * 100,
      val: deep.valAccuracy * 100,
      note: "Memoriza casos concretos en entrenamiento",
      tone: "err" as const,
    },
  ];

  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rows.map((r) => (
            <div
              key={r.label}
              className="rounded-xl border border-line bg-surface p-4 space-y-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{r.label}</span>
                <span
                  className={`text-xs font-medium ${
                    r.tone === "ok" ? "text-data-ok" : "text-data-err"
                  }`}
                >
                  {r.tone === "ok" ? "Recomendado" : "Sobreajuste"}
                </span>
              </div>
              <div className="space-y-2">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-secondary">Entrenamiento (180 pac.)</span>
                    <span className="font-mono-tabular text-ink">
                      {r.train.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full bg-data-a"
                      style={{ width: `${r.train}%` }}
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-secondary">Validación nueva (60 pac.)</span>
                    <span className="font-mono-tabular text-ink">
                      {r.val.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        r.tone === "ok" ? "bg-data-ok" : "bg-data-b"
                      }`}
                      style={{ width: `${r.val}%` }}
                    />
                  </div>
                </div>
              </div>
              <p className="text-xs text-ink-muted">{r.note}</p>
            </div>
          ))}
        </div>
      }
    />
  );
}

export function ChurnPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  // Variación ilustrativa de la probabilidad de baja ante pequeños cambios de muestra
  const singleTreePts = [18, 72, 24, 68, 81, 31, 77];
  const forestPts = [54, 58, 52, 57, 56, 53, 55];

  const toPath = (pts: number[]) =>
    pts
      .map((v, i) => {
        const x = 32 + (i / (pts.length - 1)) * 276;
        const y = 92 - (v / 100) * 72;
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-data-err">1 árbol individual</span>
              <span className="font-mono-tabular text-ink-muted">Rango: 18–81%</span>
            </div>
            <svg
              viewBox="0 0 330 112"
              className="w-full h-auto"
              role="img"
              aria-label="Gráfico de alta varianza en un solo árbol de decisión"
            >
              <line x1="28" y1="20" x2="314" y2="20" stroke="#e2e6ec" strokeDasharray="3 3" />
              <line x1="28" y1="56" x2="314" y2="56" stroke="#e2e6ec" strokeDasharray="3 3" />
              <line x1="28" y1="92" x2="314" y2="92" stroke="#cbd5e1" />
              <path d={toPath(singleTreePts)} fill="none" stroke="var(--data-err)" strokeWidth="2.5" strokeLinejoin="round" />
              {singleTreePts.map((v, i) => {
                const x = 32 + (i / (singleTreePts.length - 1)) * 276;
                const y = 92 - (v / 100) * 72;
                return <circle key={i} cx={x} cy={y} r="3.5" fill="var(--data-err)" />;
              })}
              <text x="170" y="108" textAnchor="middle" fontSize="10" fill="#6b7280">
                7 submuestras distintas de entrenamiento
              </text>
            </svg>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs font-medium">
              <span className="text-data-ok">Comité (15 árboles)</span>
              <span className="font-mono-tabular text-ink-muted">Rango: 52–58%</span>
            </div>
            <svg
              viewBox="0 0 330 112"
              className="w-full h-auto"
              role="img"
              aria-label="Gráfico de baja varianza en un Random Forest de 15 árboles"
            >
              <line x1="28" y1="20" x2="314" y2="20" stroke="#e2e6ec" strokeDasharray="3 3" />
              <line x1="28" y1="56" x2="314" y2="56" stroke="#e2e6ec" strokeDasharray="3 3" />
              <line x1="28" y1="92" x2="314" y2="92" stroke="#cbd5e1" />
              <path d={toPath(forestPts)} fill="none" stroke="var(--data-ok)" strokeWidth="2.5" strokeLinejoin="round" />
              {forestPts.map((v, i) => {
                const x = 32 + (i / (forestPts.length - 1)) * 276;
                const y = 92 - (v / 100) * 72;
                return <circle key={i} cx={x} cy={y} r="3.5" fill="var(--data-ok)" />;
              })}
              <text x="170" y="108" textAnchor="middle" fontSize="10" fill="#6b7280">
                Mismas 7 submuestras promediadas por bagging
              </text>
            </svg>
          </div>
        </div>
      }
    />
  );
}
