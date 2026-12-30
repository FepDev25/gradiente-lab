"use client";

import { useMemo } from "react";
import { CheckCircle2 } from "lucide-react";
import type { CaseStudyDefinition } from "@/data/cases/types";
import {
  clusterWithoutScaling,
  fitCustomerSegmentation,
  getEnergyHistory28D,
} from "@/lib/cases/unsupervised-rl";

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

const DOT_COLORS = ["#2563EB", "#059669", "#D97706", "#7C3AED"] as const;

export function SegmentationPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const unscaled = useMemo(() => clusterWithoutScaling(3), []);
  const scaled = useMemo(() => fitCustomerSegmentation(3), []);

  const renderPlot = (
    title: string,
    subtitle: string,
    customers: { frequency: number; avgSpend: number }[],
    assignments: number[],
    accentClass: string
  ) => (
    <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-1 text-xs">
        <span className={`font-semibold ${accentClass}`}>{title}</span>
        <span className="text-ink-muted">{subtitle}</span>
      </div>
      <svg
        viewBox="0 0 320 180"
        className="w-full h-auto"
        role="img"
        aria-label={title}
      >
        <rect x="34" y="10" width="272" height="142" fill="#f7f8fa" stroke="#e2e6ec" />
        {[0, 0.5, 1].map((t) => {
          const y = 152 - t * 142;
          return (
            <line
              key={t}
              x1="34"
              y1={y}
              x2="306"
              y2={y}
              stroke="#e2e6ec"
              strokeDasharray={t === 0 ? undefined : "3 3"}
            />
          );
        })}
        {customers.map((c, idx) => {
          const x = 34 + (c.frequency / 25) * 272;
          const y = 152 - (c.avgSpend / 350) * 142;
          const color = DOT_COLORS[assignments[idx] % DOT_COLORS.length];
          return (
            <circle
              key={idx}
              cx={x}
              cy={y}
              r="3.2"
              fill={color}
              fillOpacity="0.82"
            />
          );
        })}
        <text x="170" y="172" textAnchor="middle" fontSize="10" fill="#6b7280">
          Frecuencia (compras/año)
        </text>
        <text
          x="12"
          y="82"
          textAnchor="middle"
          fontSize="10"
          fill="#6b7280"
          transform="rotate(-90 12 82)"
        >
          Gasto medio (€)
        </text>
      </svg>
    </div>
  );

  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {renderPlot(
            "Antes · Sin escalar",
            "Franjas horizontales dominadas por €",
            unscaled.customers,
            unscaled.assignments,
            "text-data-err"
          )}
          {renderPlot(
            "Después · Con z-score",
            "Equilibra frecuencia y gasto medio",
            scaled.customers,
            scaled.assignments,
            "text-data-ok"
          )}
        </div>
      }
    />
  );
}

export function RecommenderPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-data-err">Antes · Distancia bruta</span>
              <span className="font-mono-tabular text-ink-muted">d = 0,89</span>
            </div>
            <svg viewBox="0 0 280 140" className="w-full h-auto" role="img" aria-label="Vectores sin normalizar con gran distancia euclidiana">
              <line x1="30" y1="118" x2="256" y2="118" stroke="#cbd5e1" />
              <line x1="30" y1="16" x2="30" y2="118" stroke="#cbd5e1" />
              <line x1="30" y1="118" x2="88" y2="82" stroke="#2563EB" strokeWidth="3" />
              <circle cx="88" cy="82" r="4" fill="#2563EB" />
              <text x="96" y="84" fontSize="10" fill="#2563EB">u₁ [0,2 · 0,4]</text>
              <line x1="30" y1="118" x2="204" y2="18" stroke="#D97706" strokeWidth="2.5" strokeDasharray="5 3" />
              <circle cx="204" cy="18" r="4" fill="#D97706" />
              <text x="150" y="34" fontSize="10" fill="#D97706">u₂ [0,6 · 1,2]</text>
              <text x="145" y="135" textAnchor="middle" fontSize="10" fill="#6b7280">
                Mismo gusto, distinta escala de puntuación
              </text>
            </svg>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-data-ok">Después · Normalización L2</span>
              <span className="font-mono-tabular text-data-ok">θ = 0° · cos θ = 1,00</span>
            </div>
            <svg viewBox="0 0 280 140" className="w-full h-auto" role="img" aria-label="Vectores normalizados sobre el círculo unitario coincidiendo en dirección">
              <line x1="30" y1="118" x2="256" y2="118" stroke="#cbd5e1" />
              <line x1="30" y1="16" x2="30" y2="118" stroke="#cbd5e1" />
              <path d="M 118 118 A 88 88 0 0 0 30 30" fill="none" stroke="#cbd5e1" strokeDasharray="3 3" />
              <line x1="30" y1="118" x2="104" y2="70" stroke="#059669" strokeWidth="3.5" />
              <circle cx="104" cy="70" r="5" fill="#059669" />
              <text x="114" y="68" fontSize="10" fill="#059669">u₁ y u₂ superpuestos</text>
              <text x="114" y="82" fontSize="10" fill="#6b7280">||u|| = 1 para ambos</text>
              <text x="145" y="135" textAnchor="middle" fontSize="10" fill="#6b7280">
                La similitud coseno solo evalúa la dirección
              </text>
            </svg>
          </div>
        </div>
      }
    />
  );
}

export function EnergyPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const history = useMemo(() => getEnergyHistory28D(), []);
  const minVal = Math.min(...history.map((p) => p.value)) - 60;
  const maxVal = Math.max(...history.map((p) => p.value)) + 60;

  const toX = (i: number) => 20 + (i / (history.length - 1)) * 280;
  const toY = (v: number) => 98 - ((v - minVal) / (maxVal - minVal)) * 82;
  const path = history
    .map((p, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`)
    .join(" ");

  const randomValIdx = new Set([2, 6, 11, 14, 19, 24]);

  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-data-err">Antes · Split aleatorio</span>
              <span className="text-ink-muted">Fuga del futuro</span>
            </div>
            <svg viewBox="0 0 320 120" className="w-full h-auto" role="img" aria-label="Split aleatorio en serie temporal con fuga de información futura">
              <path d={path} fill="none" stroke="#94a3b8" strokeWidth="1.8" />
              {history.map((p, i) => (
                <circle
                  key={i}
                  cx={toX(i)}
                  cy={toY(p.value)}
                  r="3.2"
                  fill={randomValIdx.has(i) ? "#DC2626" : "#2563EB"}
                />
              ))}
              <text x="160" y="114" textAnchor="middle" fontSize="10" fill="#6b7280">
                Test (rojo) interpolado entre días de entrenamiento (azul)
              </text>
            </svg>
          </div>

          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-data-ok">Después · Corte cronológico</span>
              <span className="text-ink-muted">Evaluación honesta</span>
            </div>
            <svg viewBox="0 0 320 120" className="w-full h-auto" role="img" aria-label="Corte cronológico separando pasado de futuro">
              <rect x={toX(21)} y="10" width={toX(27) - toX(21)} height="90" fill="#d1fae5" fillOpacity="0.45" />
              <line x1={toX(21)} y1="10" x2={toX(21)} y2="100" stroke="#059669" strokeDasharray="4 3" strokeWidth="1.5" />
              <path d={path} fill="none" stroke="#94a3b8" strokeWidth="1.8" />
              {history.map((p, i) => (
                <circle
                  key={i}
                  cx={toX(i)}
                  cy={toY(p.value)}
                  r="3.2"
                  fill={i >= 21 ? "#059669" : "#2563EB"}
                />
              ))}
              <text x="160" y="114" textAnchor="middle" fontSize="10" fill="#6b7280">
                Días 1–21 entrenan · Días 22–28 evalúan el futuro
              </text>
            </svg>
          </div>
        </div>
      }
    />
  );
}

export function BanditsPrepVisual({
  caseStudy,
}: {
  caseStudy: CaseStudyDefinition;
}) {
  const rows = [
    {
      title: "Antes · Test A/B fijo (33 / 33 / 33)",
      subtitle: "Desperdicia 400 impresiones en anuncios peores",
      bars: [
        { label: "A", pct: 33, color: "#2563EB" },
        { label: "B (mejor)", pct: 34, color: "#059669" },
        { label: "C", pct: 33, color: "#D97706" },
      ],
      tone: "text-data-err",
    },
    {
      title: "Después · UCB adaptativo (600 imp.)",
      subtitle: "Concentra presupuesto donde aprende que hay más clics",
      bars: [
        { label: "A", pct: 16, color: "#2563EB" },
        { label: "B (mejor)", pct: 64, color: "#059669" },
        { label: "C", pct: 20, color: "#D97706" },
      ],
      tone: "text-data-ok",
    },
  ];

  return (
    <PrepShell
      caseStudy={caseStudy}
      visual={
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rows.map((r) => (
            <div
              key={r.title}
              className="rounded-xl border border-line bg-surface p-4 space-y-3"
            >
              <div>
                <div className={`text-xs font-semibold ${r.tone}`}>
                  {r.title}
                </div>
                <p className="mt-0.5 text-xs text-ink-muted">{r.subtitle}</p>
              </div>
              <div className="space-y-2">
                {r.bars.map((b) => (
                  <div key={b.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-ink">{b.label}</span>
                      <span className="font-mono-tabular text-ink-secondary">
                        {b.pct}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      }
    />
  );
}
