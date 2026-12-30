"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  decomposeAdditive,
  forecastArima,
  forecastHoltWinters,
  TIMESERIES_PRESETS,
  type TimeSeriesPresetId,
} from "@/lib/ml/timeseries";

const W = 560;
const H = 310;
const PAD_L = 48;
const PAD_R = 18;
const PAD_T = 20;
const PAD_B = 34;

function MiniChart({
  title,
  values,
  color,
  zeroLine = false,
}: {
  title: string;
  values: (number | null)[];
  color: string;
  zeroLine?: boolean;
}) {
  const valid = values.filter((v): v is number => v !== null);
  const minV = valid.length ? Math.min(...valid) : -1;
  const maxV = valid.length ? Math.max(...valid) : 1;
  const span = Math.max(1e-4, maxV - minV);
  const ch = 112;
  const toX = (i: number) => PAD_L + (i / Math.max(1, values.length - 1)) * (W - PAD_L - PAD_R);
  const toY = (v: number) => ch - 18 - ((v - minV) / span) * (ch - 32);

  let d = "";
  values.forEach((v, i) => {
    if (v === null) return;
    d += `${d === "" ? "M" : " L"}${toX(i).toFixed(1)},${toY(v).toFixed(1)}`;
  });

  return (
    <div className="rounded-xl border border-line bg-canvas p-2.5 space-y-1">
      <div className="flex justify-between text-xs px-1">
        <span className="font-semibold text-ink">{title}</span>
        <span className="font-mono-tabular text-ink-muted">
          [{minV.toFixed(1)}, {maxV.toFixed(1)}]
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${ch}`} className="w-full h-auto block">
        {zeroLine && minV < 0 && maxV > 0 && (
          <line x1={PAD_L} y1={toY(0)} x2={W - PAD_R} y2={toY(0)} stroke="#CBD5E1" strokeDasharray="4 3" />
        )}
        <path d={d} fill="none" stroke={color} strokeWidth="2.1" />
      </svg>
    </div>
  );
}

export default function SeriesTemporalesLabPage() {
  const [presetId, setPresetId] = useState<TimeSeriesPresetId>("ventas");
  const [tab, setTab] = useState<"forecast" | "decomp">("forecast");
  const [showActualTest, setShowActualTest] = useState(true);

  // Holt-Winters params
  const [alpha, setAlpha] = useState(0.45);
  const [beta, setBeta] = useState(0.2);
  const [gamma, setGamma] = useState(0.5);

  // ARIMA params
  const [p, setP] = useState(2);
  const [d, setD] = useState(1);
  const [q, setQ] = useState(1);

  const ds = useMemo(
    () => TIMESERIES_PRESETS.find((t) => t.id === presetId) ?? TIMESERIES_PRESETS[0],
    [presetId]
  );

  const hw = useMemo(
    () => forecastHoltWinters(ds.train, ds.test, { alpha, beta, gamma, period: ds.period }),
    [ds, alpha, beta, gamma]
  );
  const arima = useMemo(
    () => forecastArima(ds.train, ds.test, { p, d, q }),
    [ds, p, d, q]
  );
  const decomp = useMemo(
    () => decomposeAdditive([...ds.train, ...ds.test], ds.period),
    [ds]
  );

  const totalLen = ds.train.length + ds.test.length;
  const allVals = [
    ...ds.train,
    ...(showActualTest ? ds.test : []),
    ...hw.forecast,
    ...arima.forecast,
    ...hw.lower95,
    ...hw.upper95,
  ];
  const yMin = Math.min(...allVals) - 6;
  const yMax = Math.max(...allVals) + 6;
  const ySpan = Math.max(1, yMax - yMin);

  const toX = (idx: number) => PAD_L + (idx / Math.max(1, totalLen - 1)) * (W - PAD_L - PAD_R);
  const toY = (v: number) => H - PAD_B - ((v - yMin) / ySpan) * (H - PAD_T - PAD_B);

  const pathFrom = (arr: number[], offset = 0) =>
    arr
      .map((v, i) => `${i === 0 ? "M" : "L"}${toX(i + offset).toFixed(1)},${toY(v).toFixed(1)}`)
      .join(" ");

  const bandPoly = [
    ...hw.upper95.map((v, i) => `${toX(ds.train.length + i).toFixed(1)},${toY(v).toFixed(1)}`),
    ...[...hw.lower95].reverse().map((v, ri) => {
      const i = hw.lower95.length - 1 - ri;
      return `${toX(ds.train.length + i).toFixed(1)},${toY(v).toFixed(1)}`;
    }),
  ].join(" ");

  const challenges: GuidedChallenge[] = [
    {
      id: "estacionalidad-ventas",
      title: "La estacionalidad en Ventas",
      description:
        "Abre Descomposición en Ventas mensuales para separar tendencia, ciclo anual y ruido.",
      observation:
        "Al aislar el ciclo repetitivo de 12 meses, se entiende por qué Holt-Winters (con γ > 0) replica cada pico mejor que un ARIMA no estacional.",
      apply: () => {
        setPresetId("ventas");
        setTab("decomp");
      },
    },
    {
      id: "diferenciar-arima",
      title: "Diferenciación d = 0 vs. d = 1",
      description:
        "En Tendencia suave, observa cómo ARIMA con d = 0 se aplana frente a d = 1.",
      observation:
        "Sin diferenciar, AR supone que la serie oscila alrededor de su media histórica. Con d = 1 modela los cambios y prolonga la tendencia.",
      apply: () => {
        setPresetId("tendencia");
        setTab("forecast");
        setP(1);
        setD(0);
        setQ(0);
      },
    },
    {
      id: "suavizado-lento",
      title: "Suavizado demasiado lento",
      description:
        "Baja α a 0.08 y γ a 0.05 en Demanda eléctrica y mira cómo crece el error RMSE.",
      observation:
        "Con pesos tan bajos el modelo ignora las observaciones recientes y reacciona tarde a los cambios de nivel y estación.",
      apply: () => {
        setPresetId("energia");
        setTab("forecast");
        setAlpha(0.08);
        setBeta(0.05);
        setGamma(0.05);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Refuerzo y Series"
      title="Series Temporales y ARIMA"
      difficulty="Intermedio"
      conceptIds={["estacionariedad-autocorrelacion", "rmse-r2", "varianza-desviacion", "funcion-perdida", "train-val-test"]}
      challenges={challenges}
      intuition={
        <p>
          En datos ordenados en el tiempo no podemos barajar filas: entrenamos en el pasado y
          evaluamos en el futuro (<ConceptTerm id="train-val-test">train / test temporal</ConceptTerm>).
          Descompón tendencia y estacionalidad o compara el{" "}
          <ConceptTerm id="funcion-perdida">error</ConceptTerm> de <strong>Holt-Winters</strong>{" "}
          frente a <strong>ARIMA(p, d, q)</strong>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-2">
            <button
              type="button"
              aria-pressed={tab === "forecast"}
              onClick={() => setTab("forecast")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === "forecast" ? "bg-data-a text-white" : "text-ink-secondary"
              }`}
            >
              Pronóstico (HW vs. ARIMA)
            </button>
            <button
              type="button"
              aria-pressed={tab === "decomp"}
              onClick={() => setTab("decomp")}
              className={`flex-1 rounded-lg px-4 py-2 text-sm font-semibold ${
                tab === "decomp" ? "bg-data-a text-white" : "text-ink-secondary"
              }`}
            >
              Descomposición aditiva
            </button>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {TIMESERIES_PRESETS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={presetId === t.id}
                    onClick={() => setPresetId(t.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                      presetId === t.id
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              {tab === "forecast" && (
                <label className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showActualTest}
                    onChange={(e) => setShowActualTest(e.target.checked)}
                    className="h-4 w-4 rounded accent-ink"
                  />
                  Ver futuro real
                </label>
              )}
            </div>

            {tab === "forecast" ? (
              <>
                <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                  <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                    {[yMin + 6, (yMin + yMax) / 2, yMax - 6].map((yv, i) => (
                      <g key={i}>
                        <line x1={PAD_L} y1={toY(yv)} x2={W - PAD_R} y2={toY(yv)} stroke="#E2E6EC" />
                        <text x={PAD_L - 8} y={toY(yv) + 4} textAnchor="end" className="font-mono-tabular text-xs fill-ink-muted">
                          {yv.toFixed(0)}
                        </text>
                      </g>
                    ))}
                    <line
                      x1={toX(ds.train.length - 0.5)}
                      y1={PAD_T}
                      x2={toX(ds.train.length - 0.5)}
                      y2={H - PAD_B}
                      stroke="#94A3B8"
                      strokeDasharray="5 4"
                    />
                    <polygon points={bandPoly} fill="#059669" fillOpacity="0.1" />
                    <path d={pathFrom(ds.train, 0)} fill="none" stroke="#2563EB" strokeWidth="2.2" />
                    {showActualTest && (
                      <path
                        d={pathFrom([ds.train[ds.train.length - 1], ...ds.test], ds.train.length - 1)}
                        fill="none"
                        stroke="#111827"
                        strokeWidth="1.8"
                        strokeDasharray="4 3"
                      />
                    )}
                    <path
                      d={pathFrom([ds.train[ds.train.length - 1], ...hw.forecast], ds.train.length - 1)}
                      fill="none"
                      stroke="#059669"
                      strokeWidth="2.6"
                    />
                    <path
                      d={pathFrom([ds.train[ds.train.length - 1], ...arima.forecast], ds.train.length - 1)}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="2.4"
                    />
                  </svg>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-data-a inline-block" /> Histórico (36)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-data-ok inline-block" /> Holt-Winters
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-data-b inline-block" /> ARIMA({p},{d},{q})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 border-t-2 border-dashed border-ink inline-block" /> Futuro real
                  </span>
                </div>
              </>
            ) : (
              <div className="space-y-3">
                <MiniChart title="Tendencia" values={decomp.trend} color="#2563EB" />
                <MiniChart title="Estacionalidad (ciclo 12)" values={decomp.seasonal} color="#059669" zeroLine />
                <MiniChart title="Residuo (ruido)" values={decomp.residual} color="#DC2626" zeroLine />
              </div>
            )}
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Tabla comparativa */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-data-ok/30 bg-data-ok/8 p-3 space-y-1">
              <div className="text-xs font-semibold text-data-ok">Holt-Winters</div>
              <div className="font-mono-tabular text-sm text-ink">
                MAE: <strong>{hw.mae.toFixed(1)}</strong>
              </div>
              <div className="font-mono-tabular text-sm text-ink">
                RMSE: <strong>{hw.rmse.toFixed(1)}</strong>
              </div>
            </div>
            <div className="rounded-xl border border-data-b/35 bg-data-b/10 p-3 space-y-1">
              <div className="text-xs font-semibold text-data-b">ARIMA({p},{d},{q})</div>
              <div className="font-mono-tabular text-sm text-ink">
                MAE: <strong>{arima.mae.toFixed(1)}</strong>
              </div>
              <div className="font-mono-tabular text-sm text-ink">
                RMSE: <strong>{arima.rmse.toFixed(1)}</strong>
              </div>
            </div>
          </div>

          {/* Controles Holt-Winters */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-ink">Suavizado Holt-Winters</h2>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="hw-a">Nivel (α)</label>
                <span className="font-mono-tabular font-semibold">{alpha.toFixed(2)}</span>
              </div>
              <input id="hw-a" type="range" min={0.05} max={0.95} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-ok)" } as React.CSSProperties} />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="hw-b">Tendencia (β)</label>
                <span className="font-mono-tabular font-semibold">{beta.toFixed(2)}</span>
              </div>
              <input id="hw-b" type="range" min={0} max={0.9} step={0.05} value={beta} onChange={(e) => setBeta(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-ok)" } as React.CSSProperties} />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="hw-g">Estacionalidad (γ)</label>
                <span className="font-mono-tabular font-semibold">{gamma.toFixed(2)}</span>
              </div>
              <input id="hw-g" type="range" min={0} max={0.95} step={0.05} value={gamma} onChange={(e) => setGamma(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-ok)" } as React.CSSProperties} />
            </div>
          </div>

          {/* Controles ARIMA */}
          <div className="space-y-3 border-t border-line pt-4">
            <h2 className="text-base font-semibold text-ink">Parámetros ARIMA(p, d, q)</h2>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: "p", label: "AR (p)", val: p, max: 4, set: setP },
                { id: "d", label: "Diff (d)", val: d, max: 2, set: setD },
                { id: "q", label: "MA (q)", val: q, max: 2, set: setQ },
              ].map((ctrl) => (
                <div key={ctrl.id} className="rounded-xl border border-line bg-canvas p-2.5 text-center space-y-1">
                  <div className="text-xs text-ink-muted">{ctrl.label}</div>
                  <div className="font-mono-tabular text-lg font-bold text-data-b">{ctrl.val}</div>
                  <input
                    type="range"
                    min={0}
                    max={ctrl.max}
                    step={1}
                    value={ctrl.val}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="lab-slider"
                    style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Descomposición aditiva</h3>
            <MathFormula display latex={"Y_t = T_t + S_t + R_t"} />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Cuándo usar cada enfoque</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              <strong>Holt-Winters</strong> brilla en series cortas con tendencia y estacionalidad
              estables. <strong>ARIMA</strong> ofrece gran control sobre la autocorrelación una vez
              que la serie se hace estacionaria mediante diferenciación (<MathFormula latex={"d"} />).
            </p>
          </div>
        </div>
      }
    />
  );
}
