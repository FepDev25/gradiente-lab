"use client";

import { useMemo, useState } from "react";
import { forecastEnergyDemand } from "@/lib/cases/unsupervised-rl";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS = [
  { id: "templada", label: "Semana templada (20 °C)", horizon: 7, season: 1.0, temp: 20 },
  { id: "calor", label: "Ola de calor (36 °C)", horizon: 10, season: 1.15, temp: 36 },
  { id: "frio", label: "Frente frío (6 °C)", horizon: 10, season: 1.2, temp: 6 },
] as const;

export function EnergySimulator() {
  const [horizonDays, setHorizonDays] = useState<number>(7);
  const [seasonalityScale, setSeasonalityScale] = useState<number>(1.0);
  const [expectedTempC, setExpectedTempC] = useState<number>(22);

  const result = useMemo(
    () =>
      forecastEnergyDemand({
        horizonDays,
        seasonalityScale,
        expectedTempC,
      }),
    [horizonDays, seasonalityScale, expectedTempC]
  );

  const allPts = [...result.history, ...result.forecast];
  const minVal =
    Math.min(
      ...allPts.map((p) => (p.lower90 !== undefined ? p.lower90 : p.value))
    ) - 50;
  const maxVal =
    Math.max(
      ...allPts.map((p) => (p.upper90 !== undefined ? p.upper90 : p.value))
    ) + 50;

  const width = 560;
  const height = 250;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const toX = (i: number) =>
    padL + (i / Math.max(1, allPts.length - 1)) * plotW;
  const toY = (v: number) =>
    padT + plotH - ((v - minVal) / Math.max(1, maxVal - minVal)) * plotH;

  const histEndIdx = result.history.length - 1;
  const histPath = result.history
    .map((p, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`)
    .join(" ");

  const fcLinePath = [
    `M${toX(histEndIdx).toFixed(1)},${toY(result.history[histEndIdx].value).toFixed(1)}`,
    ...result.forecast.map(
      (p, i) =>
        `L${toX(histEndIdx + 1 + i).toFixed(1)},${toY(p.value).toFixed(1)}`
    ),
  ].join(" ");

  const upperBandPts = result.forecast.map((p, i) => ({
    x: toX(histEndIdx + 1 + i),
    y: toY(p.upper90 ?? p.value),
  }));
  const lowerBandPts = [...result.forecast]
    .reverse()
    .map((p, i) => ({
      x: toX(allPts.length - 1 - i),
      y: toY(p.lower90 ?? p.value),
    }));
  const startPt = {
    x: toX(histEndIdx),
    y: toY(result.history[histEndIdx].value),
  };
  const bandPath = [
    `M${startPt.x.toFixed(1)},${startPt.y.toFixed(1)}`,
    ...upperBandPts.map((pt) => `L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`),
    ...lowerBandPts.map((pt) => `L${pt.x.toFixed(1)},${pt.y.toFixed(1)}`),
    "Z",
  ].join(" ");

  const yTicks = [0, 0.33, 0.66, 1].map((t) =>
    Math.round(minVal + t * (maxVal - minVal))
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Escenarios climáticos:
        </span>
        {PRESETS.map((p) => {
          const active =
            horizonDays === p.horizon &&
            seasonalityScale === p.season &&
            expectedTempC === p.temp;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setHorizonDays(p.horizon);
                setSeasonalityScale(p.season);
                setExpectedTempC(p.temp);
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

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Gráfico SVG */}
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-3 sm:p-4 space-y-2">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto"
            role="img"
            aria-label="Serie histórica y pronóstico de demanda eléctrica con banda de incertidumbre al 90%"
          >
            <rect
              x={padL}
              y={padT}
              width={plotW}
              height={plotH}
              fill="#ffffff"
              stroke="#e2e6ec"
            />
            {yTicks.map((val) => (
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
                  {val}
                </text>
              </g>
            ))}

            {/* Separador pasado / futuro */}
            <line
              x1={toX(histEndIdx)}
              y1={padT}
              x2={toX(histEndIdx)}
              y2={padT + plotH}
              stroke="#cbd5e1"
              strokeDasharray="4 3"
            />

            {/* Banda 90% */}
            <path d={bandPath} fill="#d97706" fillOpacity="0.16" />

            {/* Líneas */}
            <path
              d={histPath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path
              d={fcLinePath}
              fill="none"
              stroke="#D97706"
              strokeWidth="2.4"
              strokeDasharray="6 3"
              strokeLinejoin="round"
            />

            {result.forecast.map((p, i) => (
              <circle
                key={p.dayIndex}
                cx={toX(histEndIdx + 1 + i)}
                cy={toY(p.value)}
                r="3.2"
                fill="#D97706"
              />
            ))}

            <text
              x={toX(Math.floor(histEndIdx / 2))}
              y={padT + 14}
              textAnchor="middle"
              fontSize="10"
              fill="#2563EB"
            >
              Histórico (14 días)
            </text>
            <text
              x={toX(histEndIdx + Math.ceil(result.forecast.length / 2))}
              y={padT + 14}
              textAnchor="middle"
              fontSize="10"
              fill="#D97706"
            >
              Pronóstico (+{horizonDays} d)
            </text>

            <text
              x={padL + plotW / 2}
              y={height - 8}
              textAnchor="middle"
              fontSize="10"
              fill="#6b7280"
            >
              Días consecutivos (MWh / día)
            </text>
          </svg>
          <div className="flex flex-wrap gap-4 text-xs text-ink-secondary px-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 bg-data-a" />
              Histórico observado
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-4 border-t-2 border-dashed border-data-b" />
              Pronóstico Holt-Winters
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-data-b/20 border border-data-b/40" />
              Banda 90% (crece con √h)
            </span>
          </div>
        </div>

        {/* Controles y desglose */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="en-horizon" className="font-medium text-ink">
                  Horizonte de pronóstico
                </label>
                <span className="font-mono-tabular font-semibold text-ink-secondary">
                  {horizonDays} días
                </span>
              </div>
              <input
                id="en-horizon"
                type="range"
                min={3}
                max={14}
                step={1}
                value={horizonDays}
                onChange={(e) => setHorizonDays(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="en-season" className="font-medium text-ink">
                  Intensidad estacional semanal
                </label>
                <span className="font-mono-tabular font-semibold text-ink-secondary">
                  {seasonalityScale.toFixed(2).replace(".", ",")}×
                </span>
              </div>
              <input
                id="en-season"
                type="range"
                min={0.5}
                max={1.5}
                step={0.05}
                value={seasonalityScale}
                onChange={(e) => setSeasonalityScale(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="en-temp" className="font-medium text-ink">
                  Temperatura esperada
                </label>
                <span className="font-mono-tabular font-semibold text-ink-secondary">
                  {expectedTempC} °C
                </span>
              </div>
              <input
                id="en-temp"
                type="range"
                min={4}
                max={38}
                step={1}
                value={expectedTempC}
                onChange={(e) => setExpectedTempC(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
              <p className="text-xs text-ink-muted">
                Relación en U: el mínimo térmico está cerca de 20 °C.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-surface p-4 space-y-2.5 text-xs">
            <div className="font-semibold text-ink">Resumen del pronóstico</div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Media diaria prevista</span>
              <span className="font-mono-tabular font-semibold text-ink">
                {result.avgForecastMwh.toLocaleString("es-ES")} MWh
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Pico máximo estimado</span>
              <span className="font-mono-tabular font-semibold text-data-b">
                {result.peakForecastMwh.toLocaleString("es-ES")} MWh
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-secondary">Ajuste térmico (U)</span>
              <span className="font-mono-tabular font-semibold text-data-a">
                +{result.thermalDeltaMwh} MWh
              </span>
            </div>
            <div className="flex justify-between border-t border-line pt-2">
              <span className="text-ink-secondary">Margen final (±90%)</span>
              <span className="font-mono-tabular font-semibold text-ink">
                ±{result.uncertaintyEndMwh} MWh
              </span>
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="demanda-energetica"
        missions={[
          {
            id: "energy-m1-peak",
            title: "Estrés por temperatura extrema",
            goal: "Ajusta la temperatura esperada hasta que el ajuste térmico (U) sume al menos +180 MWh sobre la demanda base.",
            hint: "Aléjate de los 20 °C hacia una ola de calor (≥ 34 °C) o un frente frío (≤ 6 °C).",
            satisfied: result.thermalDeltaMwh >= 180,
            progressLabel: `Ajuste térmico: +${result.thermalDeltaMwh} MWh`,
          },
          {
            id: "energy-m2-horizon-uncertainty",
            title: "Incertidumbre a largo plazo",
            goal: "Extiende el horizonte a ≥ 12 días y comprueba cómo el margen ±90% final supera ±75 MWh.",
            hint: "Aumenta el slider «Horizonte de pronóstico» a 12, 13 o 14 días.",
            satisfied: horizonDays >= 12 && result.uncertaintyEndMwh >= 75,
            progressLabel: `${horizonDays} d · margen ±${result.uncertaintyEndMwh} MWh`,
          },
        ]}
      />
    </div>
  );
}
