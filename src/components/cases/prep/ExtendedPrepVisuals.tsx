"use client";

import { CheckCircle2 } from "lucide-react";
import type { CaseStudyDefinition } from "@/data/cases/types";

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

      <div className="rounded-xl border border-line bg-canvas p-4">{visual}</div>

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

export function SpamPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const rows = [
    { word: "«calidad»", ham: "26/220", spam: "1/240", ok: true },
    { word: "«excelente»", ham: "24/220", spam: "0/240 (sin α → 0)", ok: false },
    { word: "«oferta»", ham: "0/220 (sin α → 0)", spam: "16/240", ok: false },
  ];
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-data-err/30 bg-surface p-4 space-y-2.5 text-xs">
            <div className="font-semibold text-data-err">
              Sin suavizado (α = 0) · Colapso por cero
            </div>
            {rows.map((r) => (
              <div key={r.word} className="flex justify-between gap-2 border-b border-line pb-1.5 last:border-0 last:pb-0">
                <span className="font-medium text-ink">{r.word}</span>
                <span className="font-mono-tabular text-ink-secondary">
                  L: {r.ham}
                </span>
              </div>
            ))}
            <p className="text-ink-muted pt-1">
              Basta un único 0 para anular toda la multiplicación de probabilidades.
            </p>
          </div>
          <div className="rounded-lg border border-data-ok/30 bg-surface p-4 space-y-2.5 text-xs">
            <div className="font-semibold text-data-ok">
              Con Laplace (α = 1) · Evidencia suave y estable
            </div>
            <div className="flex justify-between border-b border-line pb-1.5">
              <span className="font-medium text-ink">«calidad»</span>
              <span className="font-mono-tabular text-ink-secondary">L: 27/239 · S: 2/259</span>
            </div>
            <div className="flex justify-between border-b border-line pb-1.5">
              <span className="font-medium text-ink">«excelente»</span>
              <span className="font-mono-tabular text-ink-secondary">L: 25/239 · S: 1/259</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium text-ink">«oferta»</span>
              <span className="font-mono-tabular text-ink-secondary">L: 1/239 · S: 17/259</span>
            </div>
            <p className="text-ink-muted pt-1">
              Todos los términos son positivos y el clasificador suma evidencia en log-odds.
            </p>
          </div>
        </div>
      }
    />
  );
}

export function CreditSvmPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-2.5 text-xs">
            <div className="font-semibold text-data-err">
              Antes · Distancias dominadas por euros
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Ingresos (20 000 – 120 000 €)</span>
                <span className="font-mono-tabular text-ink-muted">Δ = 100 000</span>
              </div>
              <div className="h-3 rounded-full bg-subtle overflow-hidden">
                <div className="h-full w-full rounded-full bg-data-err/75" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Ratio deuda (5 – 65 %)</span>
                <span className="font-mono-tabular text-ink-muted">Δ = 60</span>
              </div>
              <div className="h-3 rounded-full bg-subtle overflow-hidden">
                <div className="h-full w-[2%] rounded-full bg-data-err/75" />
              </div>
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="font-semibold text-data-ok">
              Después · Estandarizado (z-score)
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Ingresos (z-score)</span>
                <span className="font-mono-tabular text-ink-muted">μ = 0 · σ = 1</span>
              </div>
              <div className="h-3 rounded-full bg-subtle overflow-hidden">
                <div className="h-full w-[70%] rounded-full bg-data-ok/80" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Ratio deuda (z-score)</span>
                <span className="font-mono-tabular text-ink-muted">μ = 0 · σ = 1</span>
              </div>
              <div className="h-3 rounded-full bg-subtle overflow-hidden">
                <div className="h-full w-[70%] rounded-full bg-data-ok/80" />
              </div>
            </div>
          </div>
        </div>
      }
    />
  );
}

export function SensorPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="rounded-lg border border-line bg-surface p-4 flex items-center gap-4">
            <svg viewBox="0 0 110 80" className="w-28 shrink-0" aria-hidden="true">
              <rect x="4" y="4" width="102" height="72" rx="6" fill="#f7f8fa" stroke="#e2e6ec" />
              <ellipse cx="55" cy="40" rx="10" ry="30" fill="#dc2626" fillOpacity="0.12" stroke="#dc2626" strokeDasharray="3 2" />
              <circle cx="55" cy="40" r="2.5" fill="#dc2626" />
              <text x="55" y="71" textAnchor="middle" fontSize="8" fill="#6b7280">Vib. (cruda)</text>
            </svg>
            <div className="space-y-1">
              <div className="font-semibold text-data-err">Sin escalar</div>
              <p className="text-ink-secondary leading-relaxed">
                Un radio ε numérico en ºC y mm/s se estira como una elipse estrecha y confunde variaciones térmicas benignas con vibraciones críticas.
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-line bg-surface p-4 flex items-center gap-4">
            <svg viewBox="0 0 110 80" className="w-28 shrink-0" aria-hidden="true">
              <rect x="4" y="4" width="102" height="72" rx="6" fill="#f7f8fa" stroke="#e2e6ec" />
              <circle cx="55" cy="37" r="22" fill="#059669" fillOpacity="0.12" stroke="#059669" strokeDasharray="3 2" />
              <circle cx="55" cy="37" r="2.5" fill="#059669" />
              <text x="55" y="71" textAnchor="middle" fontSize="8" fill="#6b7280">Ambos en σ</text>
            </svg>
            <div className="space-y-1">
              <div className="font-semibold text-data-ok">Estandarizado</div>
              <p className="text-ink-secondary leading-relaxed">
                El radio ε forma un círculo isotrópico en desviaciones típicas (σ), dando igual sensibilidad a ambos sensores.
              </p>
            </div>
          </div>
        </div>
      }
    />
  );
}

export function VisionPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs">
          <div className="rounded-xl border border-line bg-surface p-3 text-center space-y-1">
            <div className="font-mono-tabular font-semibold text-ink">10 × 10</div>
            <div className="text-ink-muted">Pieza normalizada [0, 1]</div>
          </div>
          <span className="font-mono-tabular text-data-a font-semibold">→ Kernel 3×3 →</span>
          <div className="rounded-xl border border-data-a/30 bg-data-a/5 p-3 text-center space-y-1">
            <div className="font-mono-tabular font-semibold text-data-a">8 × 8</div>
            <div className="text-ink-secondary">Mapa de bordes + ReLU</div>
          </div>
          <span className="font-mono-tabular text-data-ok font-semibold">→ MaxPool 2×2 →</span>
          <div className="rounded-xl border border-data-ok/30 bg-data-ok/5 p-3 text-center space-y-1">
            <div className="font-mono-tabular font-semibold text-data-ok">4 × 4</div>
            <div className="text-ink-secondary">Resumen invariante</div>
          </div>
        </div>
      }
    />
  );
}

export function WarehousePrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const rewards = [
    { label: "Meta (4,4)", val: "+20 pts", color: "text-data-ok bg-data-ok/10 border-data-ok/30" },
    { label: "Paso libre", val: "−1 pt", color: "text-data-a bg-data-a/10 border-data-a/30" },
    { label: "Pasillo congestionado", val: "−7 pts", color: "text-data-err bg-data-err/10 border-data-err/30" },
  ];
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          {rewards.map((r) => (
            <div key={r.label} className={`rounded-xl border p-4 text-center space-y-1 ${r.color}`}>
              <div className="font-mono-tabular text-xl font-semibold">{r.val}</div>
              <div className="font-medium text-ink">{r.label}</div>
            </div>
          ))}
        </div>
      }
    />
  );
}

export function AttentionPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
          <div className="rounded-lg border border-data-err/30 bg-surface p-4 space-y-2">
            <div className="font-semibold text-data-err">Bag-of-Words (sin contexto)</div>
            <div className="flex flex-wrap gap-1.5 font-mono-tabular">
              {["Consulta", "factura", "no", "hubo", "cobro", "duplicado"].map((t) => (
                <span
                  key={t}
                  className={`rounded border px-2 py-0.5 ${
                    t === "cobro" || t === "duplicado"
                      ? "border-data-err/40 bg-data-err/10 text-data-err font-semibold"
                      : "border-line bg-canvas text-ink-muted"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
            <p className="text-ink-secondary leading-relaxed">
              Ve las palabras «cobro» y «duplicado» aisladas y escala una falsa alarma crítica.
            </p>
          </div>
          <div className="rounded-lg border border-data-ok/30 bg-surface p-4 space-y-2">
            <div className="font-semibold text-data-ok">Self-Attention (con contexto)</div>
            <div className="flex flex-wrap gap-1.5 font-mono-tabular">
              {["Consulta", "factura", "no", "hubo", "cobro", "duplicado"].map((t) => (
                <span
                  key={t}
                  className={`rounded border px-2 py-0.5 ${
                    t === "no"
                      ? "border-data-a/40 bg-data-a/10 text-data-a font-semibold"
                      : t === "cobro" || t === "duplicado"
                        ? "border-data-b/40 bg-data-b/10 text-data-b"
                        : "border-line bg-canvas text-ink-muted"
                  }`}
                >
                  {t}
                </span>
              ))}
            </div>
            <p className="text-ink-secondary leading-relaxed">
              Conecta «cobro» y «duplicado» con «no», modulando su peso antes de asignar prioridad.
            </p>
          </div>
        </div>
      }
    />
  );
}
