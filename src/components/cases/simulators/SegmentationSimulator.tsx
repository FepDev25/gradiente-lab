"use client";

import { useMemo, useState } from "react";
import {
  classifyCustomer,
  fitCustomerSegmentation,
} from "@/lib/cases/unsupervised-rl";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS = [
  { id: "ocasional", label: "Ocasional", frequency: 3, avgSpend: 45 },
  { id: "fiel", label: "Fiel semanal", frequency: 17, avgSpend: 78 },
  { id: "alto", label: "Alto valor", frequency: 8, avgSpend: 255 },
] as const;

export function SegmentationSimulator() {
  const [k, setK] = useState<3 | 4>(3);
  const [frequency, setFrequency] = useState<number>(17);
  const [avgSpend, setAvgSpend] = useState<number>(78);

  const model = useMemo(() => fitCustomerSegmentation(k), [k]);
  const classification = useMemo(
    () => classifyCustomer(model, frequency, avgSpend),
    [model, frequency, avgSpend]
  );

  // Coordenadas SVG en unidades reales (freq 0..25, gasto 0..350)
  const padL = 48;
  const padR = 16;
  const padT = 16;
  const padB = 38;
  const width = 460;
  const height = 270;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (f: number) => padL + (f / 25) * plotW;
  const toY = (s: number) => padT + plotH - (s / 350) * plotH;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-ink-muted mr-1">
            Perfiles de prueba:
          </span>
          {PRESETS.map((p) => {
            const active = frequency === p.frequency && avgSpend === p.avgSpend;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setFrequency(p.frequency);
                  setAvgSpend(p.avgSpend);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-data-a bg-data-a/10 text-data-a"
                    : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-2 text-xs">
          <span className="text-ink-muted font-medium">Grupos (K):</span>
          <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5">
            {([3, 4] as const).map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setK(val)}
                className={`rounded-md px-2.5 py-1 font-mono-tabular font-semibold transition-colors ${
                  k === val
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                K = {val}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Gráfico SVG interactivo */}
        <div className="lg:col-span-7 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto"
            role="img"
            aria-label="Mapa de segmentación de clientes por frecuencia y gasto medio"
          >
            <rect
              x={padL}
              y={padT}
              width={plotW}
              height={plotH}
              fill="#ffffff"
              stroke="#e2e6ec"
            />
            {[0, 100, 200, 300].map((val) => (
              <g key={val}>
                <line
                  x1={padL}
                  y1={toY(val)}
                  x2={padL + plotW}
                  y2={toY(val)}
                  stroke="#eef2f6"
                />
                <text
                  x={padL - 8}
                  y={toY(val) + 3.5}
                  textAnchor="end"
                  fontSize="10"
                  fill="#6b7280"
                >
                  {val} €
                </text>
              </g>
            ))}
            {[0, 5, 10, 15, 20, 25].map((val) => (
              <g key={val}>
                <line
                  x1={toX(val)}
                  y1={padT}
                  x2={toX(val)}
                  y2={padT + plotH}
                  stroke="#eef2f6"
                />
                <text
                  x={toX(val)}
                  y={padT + plotH + 15}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#6b7280"
                >
                  {val}
                </text>
              </g>
            ))}

            {/* Puntos del dataset */}
            {model.customers.map((c, idx) => {
              const cid = model.assignments[idx];
              const summary = model.summaries[cid];
              return (
                <circle
                  key={c.id}
                  cx={toX(c.frequency)}
                  cy={toY(c.avgSpend)}
                  r="3.2"
                  fill={summary?.color ?? "#6b7280"}
                  fillOpacity="0.45"
                />
              );
            })}

            {/* Líneas desde el cliente sondeado a todos los centroides */}
            {model.summaries.map((s) => {
              const isWinner = s.clusterId === classification.clusterId;
              return (
                <line
                  key={`line-${s.clusterId}`}
                  x1={toX(frequency)}
                  y1={toY(avgSpend)}
                  x2={toX(s.centroidFreq)}
                  y2={toY(s.centroidSpend)}
                  stroke={isWinner ? s.color : "#94a3b8"}
                  strokeWidth={isWinner ? 2.2 : 1}
                  strokeDasharray={isWinner ? undefined : "4 3"}
                  strokeOpacity={isWinner ? 0.95 : 0.6}
                />
              );
            })}

            {/* Centroides */}
            {model.summaries.map((s) => (
              <g key={`c-${s.clusterId}`}>
                <circle
                  cx={toX(s.centroidFreq)}
                  cy={toY(s.centroidSpend)}
                  r="7"
                  fill="#ffffff"
                  stroke={s.color}
                  strokeWidth="2.5"
                />
                <circle
                  cx={toX(s.centroidFreq)}
                  cy={toY(s.centroidSpend)}
                  r="2.5"
                  fill={s.color}
                />
              </g>
            ))}

            {/* Cliente evaluado */}
            <circle
              cx={toX(frequency)}
              cy={toY(avgSpend)}
              r="7.5"
              fill={classification.color}
              stroke="#ffffff"
              strokeWidth="2.5"
            />

            <text
              x={padL + plotW / 2}
              y={height - 6}
              textAnchor="middle"
              fontSize="11"
              fill="#4b5563"
            >
              Frecuencia de compra (pedidos/año)
            </text>
            <text
              x="14"
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize="11"
              fill="#4b5563"
              transform={`rotate(-90 14 ${padT + plotH / 2})`}
            >
              Gasto medio (€)
            </text>
          </svg>
          <div className="mt-2 flex flex-wrap gap-3 text-xs text-ink-secondary px-1">
            {model.summaries.map((s) => (
              <span key={s.clusterId} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: s.color }}
                />
                <span>
                  {s.label} ({s.count})
                </span>
              </span>
            ))}
          </div>
        </div>

        {/* Controles y distancias */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="seg-freq" className="font-medium text-ink">
                  Frecuencia de compra
                </label>
                <span className="font-mono-tabular font-semibold text-ink-secondary">
                  {frequency} pedidos/año
                </span>
              </div>
              <input
                id="seg-freq"
                type="range"
                min={1}
                max={24}
                step={0.5}
                value={frequency}
                onChange={(e) => setFrequency(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="seg-spend" className="font-medium text-ink">
                  Gasto medio por pedido
                </label>
                <span className="font-mono-tabular font-semibold text-ink-secondary">
                  {avgSpend} €
                </span>
              </div>
              <input
                id="seg-spend"
                type="range"
                min={20}
                max={340}
                step={5}
                value={avgSpend}
                onChange={(e) => setAvgSpend(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-muted">
                Segmento asignado
              </span>
              <span className="font-mono-tabular text-xs text-ink-muted">
                Inercia: {model.inertia.toFixed(1).replace(".", ",")}
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <span
                className="h-3.5 w-3.5 rounded-full shrink-0"
                style={{ backgroundColor: classification.color }}
              />
              <span className="font-editorial text-2xl font-semibold text-ink">
                {classification.label}
              </span>
            </div>
            <p className="text-xs text-ink-secondary leading-relaxed">
              {classification.description}
            </p>

            <div className="border-t border-line pt-3 space-y-1.5">
              <div className="text-xs font-semibold text-ink">
                Distancia euclidiana (en z-score) a cada centroide
              </div>
              {classification.distances.map((d, idx) => (
                <div
                  key={d.clusterId}
                  className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs"
                >
                  <span className="inline-flex items-center gap-2 text-ink">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    {d.label}
                    {idx === 0 && (
                      <span className="text-data-ok font-medium">· más cerca</span>
                    )}
                  </span>
                  <span className="font-mono-tabular font-semibold text-ink">
                    {d.distanceZ.toFixed(2).replace(".", ",")} σ
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="segmentacion-clientes"
        missions={[
          {
            id: "seg-m1-k4-vip",
            title: "Descubre el segmento VIP (K = 4)",
            goal: "Cambia a K = 4 y ubica un cliente dentro del cluster «VIP recurrentes» (alta frecuencia y alto ticket).",
            hint: "Activa el botón K = 4 y lleva frecuencia a ~19 pedidos/año y gasto medio a ~270 €.",
            satisfied:
              k === 4 && classification.label.toLowerCase().includes("vip"),
            progressLabel: `K = ${k} · ${classification.label}`,
          },
          {
            id: "seg-m2-borderline",
            title: "Cliente en la frontera entre dos grupos",
            goal: "Coloca el punto sondeado en una zona ambigua donde los 2 centroides más cercanos difieran en ≤ 0,25 σ.",
            hint: "Sitúa el cliente a medio camino entre dos centroides (ej. frecuencia ~10 y gasto ~140 €).",
            satisfied:
              classification.distances.length >= 2 &&
              classification.distances[1].distanceZ -
                classification.distances[0].distanceZ <=
                0.25,
            progressLabel: `Δ dist: ${(
              (classification.distances[1]?.distanceZ ?? 0) -
              (classification.distances[0]?.distanceZ ?? 0)
            )
              .toFixed(2)
              .replace(".", ",")} σ`,
          },
        ]}
      />
    </div>
  );
}
