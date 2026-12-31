"use client";

import { useMemo, useState } from "react";
import {
  BANDIT_CAMPAIGN_SCENARIOS,
  clusterWithoutScaling,
  createInitialBanditState,
  fitCustomerSegmentation,
  forecastEnergyDemand,
  getEnergyHistory28D,
  rankContentByCosine,
  stepBanditCampaign,
  type BanditCampaignScenarioId,
} from "@/lib/cases/unsupervised-rl";

function ModelShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-data-a">
          Comparativa del modelo en acción
        </div>
        <h4 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
          {title}
        </h4>
        <p className="text-sm text-ink-secondary leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </div>
      {children}
    </div>
  );
}

// =============================================================================
// 5. SEGMENTACIÓN: Sin escalar vs K-Means estandarizado (K=3 / K=4)
// =============================================================================
const RAW_COLORS = ["#DC2626", "#D97706", "#2563EB"] as const;

export function SegmentationModelVisual() {
  const [view, setView] = useState<"raw" | "k3" | "k4">("k3");
  const raw = useMemo(() => clusterWithoutScaling(3), []);
  const m3 = useMemo(() => fitCustomerSegmentation(3), []);
  const m4 = useMemo(() => fitCustomerSegmentation(4), []);

  const padL = 44;
  const padR = 14;
  const padT = 14;
  const padB = 30;
  const w = 440;
  const h = 210;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (f: number) => padL + (f / 25) * plotW;
  const toY = (s: number) => padT + plotH - (s / 350) * plotH;

  const customers = view === "raw" ? raw.customers : view === "k3" ? m3.customers : m4.customers;
  const assignments = view === "raw" ? raw.assignments : view === "k3" ? m3.assignments : m4.assignments;

  const counts = useMemo(() => {
    const k = view === "k4" ? 4 : 3;
    const arr = Array(k).fill(0) as number[];
    for (const a of assignments) arr[a]++;
    return arr;
  }, [view, assignments]);

  return (
    <ModelShell
      title="Por qué estandarizar cambia completamente los grupos descubiertos"
      subtitle="Sin escalar, los euros (20–340 €) aplastan la frecuencia (1–24 pedidos/año) y K-Means corta en bandas horizontales. Estandarizar recupera los perfiles reales."
    >
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: "raw" as const, label: "Sin escalar (K = 3)" },
            { id: "k3" as const, label: "Estandarizado · K = 3" },
            { id: "k4" as const, label: "Estandarizado · K = 4" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            aria-pressed={view === opt.id}
            onClick={() => setView(opt.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              view === opt.id
                ? opt.id === "raw"
                  ? "border-data-err bg-data-err/10 text-data-err"
                  : "border-data-a bg-data-a/10 text-data-a"
                : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label="Comparativa de clusters K-Means sin escalar frente a estandarizado"
          >
            <rect
              x={padL}
              y={padT}
              width={plotW}
              height={plotH}
              fill="#ffffff"
              stroke="#e2e6ec"
            />
            {[0, 100, 200, 300].map((v) => (
              <g key={v}>
                <line x1={padL} y1={toY(v)} x2={padL + plotW} y2={toY(v)} stroke="#eef2f6" />
                <text x={padL - 6} y={toY(v) + 3.5} textAnchor="end" fontSize="10" fill="#6b7280">
                  {v}€
                </text>
              </g>
            ))}
            {[0, 5, 10, 15, 20, 25].map((v) => (
              <text key={v} x={toX(v)} y={padT + plotH + 14} textAnchor="middle" fontSize="10" fill="#6b7280">
                {v}
              </text>
            ))}
            {customers.map((c, idx) => {
              const cid = assignments[idx];
              const color =
                view === "raw"
                  ? RAW_COLORS[cid % RAW_COLORS.length]
                  : (view === "k3" ? m3 : m4).summaries[cid]?.color ?? "#6b7280";
              return (
                <circle
                  key={c.id}
                  cx={toX(c.frequency)}
                  cy={toY(c.avgSpend)}
                  r="3.3"
                  fill={color}
                  fillOpacity="0.68"
                />
              );
            })}
            <text x={padL + plotW / 2} y={h - 3} textAnchor="middle" fontSize="10" fill="#6b7280">
              Frecuencia anual (pedidos/año)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-line bg-canvas p-4 space-y-3">
          <div className="text-xs font-semibold text-ink">
            Reparto de clientes (n = {customers.length})
          </div>
          <div className="space-y-2">
            {counts.map((cnt, idx) => {
              const label =
                view === "raw"
                  ? `Franja ${idx + 1} (dominada por €)`
                  : (view === "k3" ? m3 : m4).summaries[idx]?.label ?? `Grupo ${idx + 1}`;
              const color =
                view === "raw"
                  ? RAW_COLORS[idx % RAW_COLORS.length]
                  : (view === "k3" ? m3 : m4).summaries[idx]?.color ?? "#6b7280";
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink truncate pr-2">{label}</span>
                    <span className="font-mono-tabular font-semibold text-ink-secondary">
                      {cnt}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface border border-line overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(cnt / customers.length) * 100}%`,
                        backgroundColor: color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="border-t border-line pt-2.5 text-xs text-ink-secondary leading-relaxed">
            {view === "raw"
              ? "Clientes ocasionales y fieles semanales quedan mezclados en la misma franja porque ambos gastan parecido por ticket."
              : view === "k3"
                ? `Inercia z-score: ${m3.inertia.toFixed(1).replace(".", ",")}. Separa claramente ocasionales, fieles y alto valor.`
                : `Inercia z-score: ${m4.inertia.toFixed(1).replace(".", ",")}. Añade el segmento VIP recurrente con menos distancia interna.`}
          </p>
        </div>
      </div>
    </ModelShell>
  );
}

// =============================================================================
// 6. RECOMENDADOR: Distancia Euclidiana vs Similitud Coseno
// =============================================================================
function euclidean(a: number[], b: number[]): number {
  return Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0));
}

const REC_BASE: [number, number, number, number] = [0.3, 0.1, 0.05, 0.05];
const REC_OTHER: [number, number, number, number] = [0.1, 0.2, 0.9, 0.1];

export function RecommenderModelVisual() {
  const [scale, setScale] = useState<1 | 2 | 3>(3);
  const base = REC_BASE;
  const other = REC_OTHER;
  const scaled = useMemo<[number, number, number, number]>(
    () => [
      REC_BASE[0] * scale,
      REC_BASE[1] * scale,
      REC_BASE[2] * scale,
      REC_BASE[3] * scale,
    ],
    [scale]
  );

  const baseTop = useMemo(() => rankContentByCosine(REC_BASE).ranked[0], []);
  const scaledTop = useMemo(() => rankContentByCosine(scaled).ranked[0], [scaled]);

  const distSameTaste = euclidean(base, scaled);
  const distDiffTaste = euclidean(base, other);

  const cosSameTaste = 1.0;
  const dot = base.reduce((s, v, i) => s + v * other[i], 0);
  const normB = Math.sqrt(base.reduce((s, v) => s + v * v, 0));
  const normO = Math.sqrt(other.reduce((s, v) => s + v * v, 0));
  const cosDiffTaste = dot / (normB * normO);

  return (
    <ModelShell
      title="Por qué usamos similitud coseno y no distancia euclidiana"
      subtitle="Un usuario que ve 3× más títulos que otro con exactamente los mismos gustos no debería parecer «distante». El coseno mide el ángulo e ignora el volumen de actividad."
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Multiplicador de actividad del Usuario B:
        </span>
        {([1, 2, 3] as const).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={scale === s}
            onClick={() => setScale(s)}
            className={`rounded-full border px-3 py-1.5 text-xs font-mono-tabular font-semibold transition-colors ${
              scale === s
                ? "border-data-a bg-data-a/10 text-data-a"
                : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
            }`}
          >
            {s}× actividad
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-ink">
            Usuario A vs Usuario B (mismos gustos, {scale}× volumen)
          </div>
          <div className="font-mono-tabular text-ink-muted">
            A = [{base.map((v) => v.toFixed(2)).join(", ")}] · B = [
            {scaled.map((v) => v.toFixed(2)).join(", ")}]
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-line bg-surface p-2.5">
              <div className="text-ink-muted">Distancia euclidiana</div>
              <div
                className={`mt-0.5 font-mono-tabular text-lg font-semibold ${
                  scale === 3 ? "text-data-err" : "text-ink"
                }`}
              >
                {distSameTaste.toFixed(2).replace(".", ",")}
              </div>
              <div className="text-ink-muted">crece con el volumen</div>
            </div>
            <div className="rounded-lg border border-data-ok/30 bg-data-ok/5 p-2.5">
              <div className="text-ink-muted">Similitud coseno</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-semibold text-data-ok">
                {cosSameTaste.toFixed(2).replace(".", ",")} (0°)
              </div>
              <div className="text-ink-muted">invariante a la escala</div>
            </div>
          </div>
          <div className="text-ink-secondary pt-1">
            Recomendación #1 para ambos:{" "}
            <strong className="text-ink">{baseTop.title}</strong> ={" "}
            <strong className="text-ink">{scaledTop.title}</strong>.
          </div>
        </div>

        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5 text-xs">
          <div className="font-semibold text-ink">
            Usuario A (Sci-Fi) vs Usuario C (Documental)
          </div>
          <div className="font-mono-tabular text-ink-muted">
            C = [{other.map((v) => v.toFixed(2)).join(", ")}]
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-line bg-surface p-2.5">
              <div className="text-ink-muted">Distancia euclidiana</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-semibold text-ink">
                {distDiffTaste.toFixed(2).replace(".", ",")}
              </div>
              <div className="text-ink-muted">parece similar a A vs B</div>
            </div>
            <div className="rounded-lg border border-line bg-surface p-2.5">
              <div className="text-ink-muted">Similitud coseno</div>
              <div className="mt-0.5 font-mono-tabular text-lg font-semibold text-data-b">
                {cosDiffTaste.toFixed(2).replace(".", ",")} (
                {((Math.acos(cosDiffTaste) * 180) / Math.PI).toFixed(0)}°)
              </div>
              <div className="text-ink-muted">separa bien los gustos</div>
            </div>
          </div>
          <div className="text-ink-secondary pt-1">
            {scale === 3
              ? "Con 3× volumen, euclidiana apenas distingue un clon activo de un usuario con gustos opuestos."
              : "Sube a 3× actividad para comprobar cómo la distancia euclidiana se distorsiona."}
          </div>
        </div>
      </div>
    </ModelShell>
  );
}

// =============================================================================
// 7. ENERGÍA: Baseline ingenuo (plano) vs Holt-Winters estacional
// =============================================================================
export function EnergyModelVisual() {
  const [showNaive, setShowNaive] = useState(true);
  const fullHistory = useMemo(() => getEnergyHistory28D(), []);
  const fc = useMemo(
    () =>
      forecastEnergyDemand({
        horizonDays: 7,
        seasonalityScale: 1,
        expectedTempC: 20,
      }),
    []
  );

  // Backtest cronológico honesto sobre los últimos 7 días observados
  const backtest = useMemo(() => {
    const flatVal = fullHistory[20].value;
    let maeFlat = 0;
    let maeSeasonal = 0;
    for (let i = 21; i < 28; i++) {
      maeFlat += Math.abs(fullHistory[i].value - flatVal);
      maeSeasonal += Math.abs(fullHistory[i].value - fullHistory[i - 7].value);
    }
    return {
      maeFlat: Math.round(maeFlat / 7),
      maeSeasonal: Math.round(maeSeasonal / 7),
    };
  }, [fullHistory]);

  const lastObs = fc.history[fc.history.length - 1].value;
  const allPts = [...fc.history, ...fc.forecast];
  const minVal = Math.min(...allPts.map((p) => p.lower90 ?? p.value)) - 40;
  const maxVal = Math.max(...allPts.map((p) => p.upper90 ?? p.value)) + 40;
  const w = 480;
  const h = 195;
  const padL = 48;
  const padR = 14;
  const padT = 14;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (i: number) => padL + (i / Math.max(1, allPts.length - 1)) * plotW;
  const toY = (v: number) => padT + plotH - ((v - minVal) / Math.max(1, maxVal - minVal)) * plotH;

  const histEnd = fc.history.length - 1;
  const histPath = fc.history
    .map((p, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`)
    .join(" ");
  const hwPath = [
    `M${toX(histEnd).toFixed(1)},${toY(lastObs).toFixed(1)}`,
    ...fc.forecast.map((p, i) => `L${toX(histEnd + 1 + i).toFixed(1)},${toY(p.value).toFixed(1)}`),
  ].join(" ");

  return (
    <ModelShell
      title="Baseline ingenuo plano vs. Holt-Winters estacional"
      subtitle="Comparación sobre los 7 días futuros. Repetir el último valor ignora la caída de fin de semana; Holt-Winters captura tendencia y ciclo semanal."
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={showNaive}
          onClick={() => setShowNaive((s) => !s)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            showNaive
              ? "border-data-err bg-data-err/10 text-data-err"
              : "border-line bg-canvas text-ink-secondary"
          }`}
        >
          {showNaive ? "Ocultar baseline plano" : "Mostrar baseline plano"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label="Comparación entre pronóstico Holt-Winters y baseline plano"
          >
            <rect x={padL} y={padT} width={plotW} height={plotH} fill="#ffffff" stroke="#e2e6ec" />
            <line
              x1={toX(histEnd)}
              y1={padT}
              x2={toX(histEnd)}
              y2={padT + plotH}
              stroke="#cbd5e1"
              strokeDasharray="4 3"
            />
            <path d={histPath} fill="none" stroke="#2563EB" strokeWidth="2.2" />
            <path d={hwPath} fill="none" stroke="#059669" strokeWidth="2.4" />
            {showNaive && (
              <line
                x1={toX(histEnd)}
                y1={toY(lastObs)}
                x2={toX(allPts.length - 1)}
                y2={toY(lastObs)}
                stroke="#DC2626"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            )}
            <text x={padL + plotW / 2} y={h - 6} textAnchor="middle" fontSize="10" fill="#6b7280">
              Histórico reciente (14 días) → Pronóstico (+7 días)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="text-xs text-ink-muted">MAE backtest · Plano</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-data-err">
              ±{backtest.maeFlat} MWh
            </div>
            <div className="mt-1 text-xs text-ink-secondary">
              Asume que el fin de semana consume igual que el domingo previo.
            </div>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-4">
            <div className="text-xs text-ink-muted">MAE backtest · Estacional (t−7)</div>
            <div className="mt-1 font-mono-tabular text-2xl font-semibold text-data-ok">
              ±{backtest.maeSeasonal} MWh
            </div>
            <div className="mt-1 text-xs text-ink-secondary">
              Reduce el error drásticamente al respetar el ciclo semanal.
            </div>
          </div>
        </div>
      </div>
    </ModelShell>
  );
}

// =============================================================================
// 8. BANDITS: Arrepentimiento acumulado de A/B fijo vs ε-greedy vs UCB1
// =============================================================================
export function BanditsModelVisual() {
  const [scenarioId, setScenarioId] =
    useState<BanditCampaignScenarioId>("claro");

  const sim = useMemo(() => {
    const scenario =
      BANDIT_CAMPAIGN_SCENARIOS.find((s) => s.id === scenarioId) ??
      BANDIT_CAMPAIGN_SCENARIOS[0];
    const bestCtr = Math.max(...scenario.trueCtrs);
    const avgCtr =
      (scenario.trueCtrs[0] + scenario.trueCtrs[1] + scenario.trueCtrs[2]) / 3;

    const ucb = stepBanditCampaign(createInitialBanditState(4308), {
      strategy: "ucb1",
      epsilon: 0.15,
      ucbC: 0.6,
      steps: 180,
      trueCtrs: scenario.trueCtrs,
    });
    const eps = stepBanditCampaign(createInitialBanditState(4308), {
      strategy: "epsilon-greedy",
      epsilon: 0.15,
      ucbC: 0.6,
      steps: 180,
      trueCtrs: scenario.trueCtrs,
    });

    const abFinal = (bestCtr - avgCtr) * 180;
    return { ucb, eps, abFinal, steps: 180 };
  }, [scenarioId]);

  const maxRegret = Math.max(
    4,
    sim.abFinal,
    sim.ucb.cumulativeRegret,
    sim.eps.cumulativeRegret
  );
  const w = 480;
  const h = 190;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (s: number) => padL + (s / sim.steps) * plotW;
  const toY = (r: number) => padT + plotH - (r / maxRegret) * plotH;

  const pathFor = (hist: { step: number; regret: number }[]) =>
    hist
      .filter((_, i) => i % 3 === 0 || i === hist.length - 1)
      .map(
        (pt, i) =>
          `${i === 0 ? "M" : "L"}${toX(pt.step).toFixed(1)},${toY(pt.regret).toFixed(1)}`
      )
      .join(" ");

  return (
    <ModelShell
      title="Arrepentimiento acumulado: A/B fijo vs. ε-greedy vs. UCB1 (180 rondas)"
      subtitle="Simulación determinista comparando cuántos clics se pierden frente a conocer de antemano el anuncio ganador."
    >
      <div className="flex flex-wrap items-center gap-2">
        {BANDIT_CAMPAIGN_SCENARIOS.map((sc) => (
          <button
            key={sc.id}
            type="button"
            aria-pressed={scenarioId === sc.id}
            onClick={() => setScenarioId(sc.id)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              scenarioId === sc.id
                ? "border-data-a bg-data-a/10 text-data-a"
                : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
            }`}
          >
            {sc.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label="Curvas de arrepentimiento acumulado para A/B fijo, epsilon-greedy y UCB1"
          >
            <rect x={padL} y={padT} width={plotW} height={plotH} fill="#ffffff" stroke="#e2e6ec" />
            <line
              x1={toX(0)}
              y1={toY(0)}
              x2={toX(sim.steps)}
              y2={toY(sim.abFinal)}
              stroke="#DC2626"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
            <path d={pathFor(sim.eps.regretHistory)} fill="none" stroke="#D97706" strokeWidth="2.2" />
            <path d={pathFor(sim.ucb.regretHistory)} fill="none" stroke="#2563EB" strokeWidth="2.4" />
            <text x={padL + plotW / 2} y={h - 5} textAnchor="middle" fontSize="10" fill="#6b7280">
              Impresiones (0 → 180)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-2.5 text-xs">
          <div className="rounded-xl border border-line bg-canvas p-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-ink">
              <span className="h-2.5 w-2.5 rounded-full bg-data-err" />
              A/B fijo (33/33/33)
            </span>
            <span className="font-mono-tabular font-semibold text-data-err">
              {sim.abFinal.toFixed(1).replace(".", ",")} clics
            </span>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-ink">
              <span className="h-2.5 w-2.5 rounded-full bg-data-b" />
              ε-greedy (ε = 0,15)
            </span>
            <span className="font-mono-tabular font-semibold text-data-b">
              {sim.eps.cumulativeRegret.toFixed(1).replace(".", ",")} clics
            </span>
          </div>
          <div className="rounded-xl border border-line bg-canvas p-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-ink">
              <span className="h-2.5 w-2.5 rounded-full bg-data-a" />
              UCB1 (c = 0,60)
            </span>
            <span className="font-mono-tabular font-semibold text-data-a">
              {sim.ucb.cumulativeRegret.toFixed(1).replace(".", ",")} clics
            </span>
          </div>
          <p className="pt-1 text-ink-secondary leading-relaxed">
            Menor arrepentimiento significa menos presupuesto gastado en
            anuncios inferiores. El A/B fijo crece de forma lineal sin frenar.
          </p>
        </div>
      </div>
    </ModelShell>
  );
}
