"use client";

import { useMemo, useRef, useState } from "react";
import { RotateCcw, Sparkles } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  bceGradient,
  binaryCrossEntropy,
  evaluateRegressionLosses,
  fitOptimalMaeLine,
  fitOptimalMseLine,
  LOSS_DATASETS,
  lossErrorCurve,
  type LossDatasetId,
} from "@/lib/ml/fundamentals";

type LabMode = "regression" | "classification";
type ActiveLossView = "mse" | "mae" | "huber";

const W = 560;
const H = 350;
const PAD_L = 46;
const PAD_R = 22;
const PAD_T = 22;
const PAD_B = 34;

const toX = (x: number) => PAD_L + ((x + 1.02) / 2.04) * (W - PAD_L - PAD_R);
const toY = (y: number) => H - PAD_B - ((y + 1.05) / 2.1) * (H - PAD_T - PAD_B);
const fromPxY = (py: number) =>
  Math.max(-0.98, Math.min(0.98, ((H - PAD_B - py) / (H - PAD_T - PAD_B)) * 2.1 - 1.05));

export default function FuncionesPerdidaLabPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [mode, setMode] = useState<LabMode>("regression");
  const [datasetId, setDatasetId] = useState<LossDatasetId>("outlier");
  const [activeLoss, setActiveLoss] = useState<ActiveLossView>("mse");
  const [slope, setSlope] = useState(0.68);
  const [intercept, setIntercept] = useState(0.0);
  const [huberDelta, setHuberDelta] = useState(0.3);
  const [outlierY, setOutlierY] = useState(-0.68);
  const [showCompareLines, setShowCompareLines] = useState(true);

  // Clasificación (Cross-Entropy)
  const [yTrue, setYTrue] = useState<0 | 1>(1);
  const [predProb, setPredProb] = useState(0.65);

  const dataset = useMemo(
    () => LOSS_DATASETS.find((d) => d.id === datasetId) ?? LOSS_DATASETS[0],
    [datasetId]
  );

  const points = useMemo(
    () =>
      dataset.points.map((p) => (p.isOutlier ? { ...p, y: outlierY } : p)),
    [dataset, outlierY]
  );

  const hasOutlier = dataset.points.some((p) => p.isOutlier);

  const evaluation = useMemo(
    () => evaluateRegressionLosses(points, slope, intercept, huberDelta),
    [points, slope, intercept, huberDelta]
  );

  const optMse = useMemo(() => fitOptimalMseLine(points), [points]);
  const optMae = useMemo(() => fitOptimalMaeLine(points), [points]);

  const errorCurve = useMemo(() => {
    const xs = Array.from({ length: 81 }, (_, i) => -1.6 + (3.2 * i) / 80);
    return lossErrorCurve(xs, huberDelta);
  }, [huberDelta]);

  const bceValue = useMemo(
    () => binaryCrossEntropy(yTrue, predProb),
    [yTrue, predProb]
  );
  const bceGrad = useMemo(() => bceGradient(yTrue, predProb), [yTrue, predProb]);

  const handleSvgClick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!hasOutlier || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const py = ((e.clientY - rect.top) / rect.height) * H;
    setOutlierY(Number(fromPxY(py).toFixed(2)));
  };

  const applyOptimal = (kind: "mse" | "mae") => {
    const fit = kind === "mse" ? optMse : optMae;
    setSlope(Number(fit.slope.toFixed(2)));
    setIntercept(Number(fit.intercept.toFixed(2)));
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "outlier-extremo",
      title: "Arrastra un outlier extremo",
      description:
        "Compara la recta óptima de MSE frente a MAE cuando un único punto cae muy abajo.",
      observation:
        "MSE eleva al cuadrado ese error gigante y tuerce la recta hacia el outlier; MAE crece en línea recta y permanece anclada a la mayoría de los datos.",
      apply: () => {
        setMode("regression");
        setDatasetId("outlier");
        setOutlierY(-0.92);
        setShowCompareLines(true);
        setActiveLoss("mse");
        const pts = LOSS_DATASETS[0].points.map((p) =>
          p.isOutlier ? { ...p, y: -0.92 } : p
        );
        const fit = fitOptimalMseLine(pts);
        setSlope(Number(fit.slope.toFixed(2)));
        setIntercept(Number(fit.intercept.toFixed(2)));
      },
    },
    {
      id: "equilibrio-huber",
      title: "Equilibrio con Huber",
      description:
        "Activa Huber con δ = 0.25 y observa su curva de error en el gráfico inferior.",
      observation:
        "Cerca de 0 tiene la suavidad curva de MSE (estable para el gradiente), pero pasado δ se vuelve lineal como MAE para no exagerar errores extremos.",
      apply: () => {
        setMode("regression");
        setDatasetId("outlier");
        setOutlierY(-0.78);
        setHuberDelta(0.25);
        setActiveLoss("huber");
      },
    },
    {
      id: "exceso-confianza",
      title: "Castigo por exceso de confianza",
      description:
        "Cambia a Cross-Entropy cuando la clase real es 1 pero el modelo predice p̂ = 0.05.",
      observation:
        "Equivocarse estando casi seguro (5 % para un caso real positivo) dispara la pérdida cerca de 3.0 y produce un gradiente enorme para corregir el modelo rápido.",
      apply: () => {
        setMode("classification");
        setYTrue(1);
        setPredProb(0.05);
      },
    },
  ];

  // Coordenadas para curva L(e)
  const CW = 560;
  const CH = 165;
  const cPadL = 46;
  const cPadR = 20;
  const cPadT = 16;
  const cPadB = 28;
  const cMaxY = 2.6;
  const cToX = (e: number) => cPadL + ((e + 1.6) / 3.2) * (CW - cPadL - cPadR);
  const cToY = (v: number) =>
    CH - cPadB - (Math.min(cMaxY, v) / cMaxY) * (CH - cPadT - cPadB);

  const pathFor = (fn: (pt: (typeof errorCurve)[number]) => number) =>
    errorCurve
      .map((pt, i) => `${i === 0 ? "M" : "L"}${cToX(pt.e).toFixed(1)},${cToY(fn(pt)).toFixed(1)}`)
      .join(" ");

  // Coordenadas Cross-Entropy
  const CEW = 560;
  const CEH = 320;
  const cePadL = 52;
  const cePadR = 24;
  const cePadT = 24;
  const cePadB = 42;
  const ceMax = 4.5;
  const ceToX = (p: number) => cePadL + p * (CEW - cePadL - cePadR);
  const ceToY = (v: number) =>
    CEH - cePadB - (Math.min(ceMax, v) / ceMax) * (CEH - cePadT - cePadB);

  const bcePath1 = useMemo(() => {
    const pts: string[] = [];
    for (let i = 1; i <= 99; i++) {
      const p = i / 100;
      pts.push(`${i === 1 ? "M" : "L"}${ceToX(p).toFixed(1)},${ceToY(binaryCrossEntropy(1, p)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  const bcePath0 = useMemo(() => {
    const pts: string[] = [];
    for (let i = 1; i <= 99; i++) {
      const p = i / 100;
      pts.push(`${i === 1 ? "M" : "L"}${ceToX(p).toFixed(1)},${ceToY(binaryCrossEntropy(0, p)).toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  return (
    <LabLayout
      moduleLabel="Fundamentos"
      title="Funciones de Pérdida (MSE, MAE, Cross-Entropy)"
      difficulty="Básico"
      conceptIds={["funcion-perdida", "outlier"]}
      challenges={challenges}
      intuition={
        <p>
          La <ConceptTerm id="funcion-perdida">función de pérdida</ConceptTerm> traduce qué tan
          equivocada está una predicción en una sola puntuación que el modelo busca reducir.
          Prueba a mover un <ConceptTerm id="outlier">outlier</ConceptTerm> o cambiar la
          confianza en una clase para ver cómo cada fórmula castiga el error de forma distinta.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          {/* Selector de modo */}
          <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-2">
            <button
              type="button"
              aria-pressed={mode === "regression"}
              onClick={() => setMode("regression")}
              className={`flex-1 min-w-[180px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === "regression"
                  ? "bg-data-a text-white"
                  : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Regresión (MSE · MAE · Huber)
            </button>
            <button
              type="button"
              aria-pressed={mode === "classification"}
              onClick={() => setMode("classification")}
              className={`flex-1 min-w-[180px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === "classification"
                  ? "bg-data-a text-white"
                  : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Clasificación (Cross-Entropy)
            </button>
          </div>

          {mode === "regression" ? (
            <>
              <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {LOSS_DATASETS.map((ds) => (
                      <button
                        key={ds.id}
                        type="button"
                        aria-pressed={datasetId === ds.id}
                        onClick={() => {
                          setDatasetId(ds.id);
                          setOutlierY(-0.68);
                        }}
                        className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                          datasetId === ds.id
                            ? "border-data-a bg-data-a text-white"
                            : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                        }`}
                      >
                        {ds.label}
                      </button>
                    ))}
                  </div>
                  {hasOutlier && (
                    <span className="text-xs text-ink-muted">
                      Haz clic en el gráfico para mover el outlier
                    </span>
                  )}
                </div>

                <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                  <svg
                    ref={svgRef}
                    viewBox={`0 0 ${W} ${H}`}
                    onClick={handleSvgClick}
                    className={`w-full h-auto block ${hasOutlier ? "cursor-ns-resize" : ""}`}
                    role="img"
                    aria-label="Gráfico de regresión con residuos y comparación MSE vs MAE"
                  >
                    {/* Rejilla */}
                    {[-0.8, -0.4, 0, 0.4, 0.8].map((v) => (
                      <g key={v}>
                        <line
                          x1={PAD_L}
                          y1={toY(v)}
                          x2={W - PAD_R}
                          y2={toY(v)}
                          stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
                          strokeWidth="1"
                        />
                        <text
                          x={PAD_L - 8}
                          y={toY(v) + 4}
                          textAnchor="end"
                          className="font-mono-tabular text-xs fill-ink-muted"
                        >
                          {v.toFixed(1)}
                        </text>
                      </g>
                    ))}
                    <line
                      x1={toX(0)}
                      y1={PAD_T}
                      x2={toX(0)}
                      y2={H - PAD_B}
                      stroke="#CBD5E1"
                      strokeWidth="1"
                    />

                    {/* Rectas óptimas de comparación */}
                    {showCompareLines && (
                      <>
                        <line
                          x1={toX(-0.98)}
                          y1={toY(optMse.slope * -0.98 + optMse.intercept)}
                          x2={toX(0.98)}
                          y2={toY(optMse.slope * 0.98 + optMse.intercept)}
                          stroke="#DC2626"
                          strokeWidth="1.6"
                          strokeDasharray="6 4"
                          opacity="0.8"
                        />
                        <line
                          x1={toX(-0.98)}
                          y1={toY(optMae.slope * -0.98 + optMae.intercept)}
                          x2={toX(0.98)}
                          y2={toY(optMae.slope * 0.98 + optMae.intercept)}
                          stroke="#059669"
                          strokeWidth="1.6"
                          strokeDasharray="3 3"
                          opacity="0.9"
                        />
                      </>
                    )}

                    {/* Residuos / cuadrados visuales */}
                    {points.map((p, idx) => {
                      const pred = slope * p.x + intercept;
                      const px = toX(p.x);
                      const pyReal = toY(p.y);
                      const pyPred = toY(pred);
                      const side = Math.abs(pyReal - pyPred);
                      const topY = Math.min(pyReal, pyPred);
                      const color = p.isOutlier ? "#DC2626" : activeLoss === "mae" ? "#059669" : activeLoss === "huber" ? "#D97706" : "#2563EB";
                      return (
                        <g key={idx}>
                          {activeLoss === "mse" && side > 2 && (
                            <rect
                              x={px - side / 2}
                              y={topY}
                              width={side}
                              height={side}
                              fill={color}
                              fillOpacity={p.isOutlier ? 0.14 : 0.08}
                              stroke={color}
                              strokeOpacity="0.28"
                              strokeWidth="1"
                            />
                          )}
                          <line
                            x1={px}
                            y1={pyReal}
                            x2={px}
                            y2={pyPred}
                            stroke={color}
                            strokeWidth={p.isOutlier ? 2.2 : 1.5}
                          />
                        </g>
                      );
                    })}

                    {/* Recta actual del usuario */}
                    <line
                      x1={toX(-1)}
                      y1={toY(slope * -1 + intercept)}
                      x2={toX(1)}
                      y2={toY(slope * 1 + intercept)}
                      stroke="#111827"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />

                    {/* Puntos */}
                    {points.map((p, idx) => (
                      <g key={`pt-${idx}`}>
                        <circle
                          cx={toX(p.x)}
                          cy={toY(p.y)}
                          r={p.isOutlier ? 7.5 : 5.2}
                          fill={p.isOutlier ? "#DC2626" : "#2563EB"}
                          stroke="#FFFFFF"
                          strokeWidth="1.8"
                        />
                        {p.isOutlier && (
                          <text
                            x={toX(p.x) - 10}
                            y={toY(p.y) + (p.y < 0 ? 20 : -12)}
                            textAnchor="end"
                            className="text-xs font-semibold fill-data-err"
                          >
                            Outlier
                          </text>
                        )}
                      </g>
                    ))}
                  </svg>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-ink-secondary">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-ink inline-block" /> Tu recta
                  </span>
                  {showCompareLines && (
                    <>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-4 border-t-2 border-dashed border-data-err inline-block" />
                        Óptima MSE
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="h-0.5 w-4 border-t-2 border-dotted border-data-ok inline-block" />
                        Óptima MAE
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Comparativa de forma L(e) */}
              <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-ink">
                    Forma de la penalización según el error e = ŷ − y
                  </h2>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="inline-flex items-center gap-1 text-data-err font-medium">
                      <span className="h-2 w-2 rounded-full bg-data-err" /> MSE
                    </span>
                    <span className="inline-flex items-center gap-1 text-data-ok font-medium">
                      <span className="h-2 w-2 rounded-full bg-data-ok" /> MAE
                    </span>
                    <span className="inline-flex items-center gap-1 text-data-b font-medium">
                      <span className="h-2 w-2 rounded-full bg-data-b" /> Huber
                    </span>
                  </div>
                </div>
                <div className="overflow-hidden rounded-xl border border-line bg-canvas p-1.5">
                  <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full h-auto block">
                    <line
                      x1={cPadL}
                      y1={CH - cPadB}
                      x2={CW - cPadR}
                      y2={CH - cPadB}
                      stroke="#CBD5E1"
                    />
                    <line
                      x1={cToX(0)}
                      y1={cPadT}
                      x2={cToX(0)}
                      y2={CH - cPadB}
                      stroke="#CBD5E1"
                      strokeDasharray="3 3"
                    />
                    <path d={pathFor((p) => p.mse)} fill="none" stroke="#DC2626" strokeWidth="2.2" />
                    <path d={pathFor((p) => p.mae)} fill="none" stroke="#059669" strokeWidth="2.2" />
                    <path
                      d={pathFor((p) => p.huber)}
                      fill="none"
                      stroke="#D97706"
                      strokeWidth="2.2"
                      strokeDasharray="6 3"
                    />
                    {[-1.5, -huberDelta, 0, huberDelta, 1.5].map((ev, i) => (
                      <text
                        key={i}
                        x={cToX(ev)}
                        y={CH - 8}
                        textAnchor="middle"
                        className="font-mono-tabular text-xs fill-ink-muted"
                      >
                        {ev.toFixed(i === 1 || i === 3 ? 2 : 1)}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Curva de Cross-Entropy binaria (Log-Loss)
                </h2>
                <span className="font-mono-tabular text-sm text-ink-secondary">
                  Clase real: <strong className="text-ink">y = {yTrue}</strong>
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg
                  viewBox={`0 0 ${CEW} ${CEH}`}
                  className="w-full h-auto block cursor-ew-resize"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const px = ((e.clientX - rect.left) / rect.width) * CEW;
                    const p = Math.max(0.02, Math.min(0.98, (px - cePadL) / (CEW - cePadL - cePadR)));
                    setPredProb(Number(p.toFixed(2)));
                  }}
                >
                  {[0, 1, 2, 3, 4].map((yv) => (
                    <g key={yv}>
                      <line
                        x1={cePadL}
                        y1={ceToY(yv)}
                        x2={CEW - cePadR}
                        y2={ceToY(yv)}
                        stroke="#E2E6EC"
                      />
                      <text
                        x={cePadL - 8}
                        y={ceToY(yv) + 4}
                        textAnchor="end"
                        className="font-mono-tabular text-xs fill-ink-muted"
                      >
                        {yv}
                      </text>
                    </g>
                  ))}
                  {[0, 0.25, 0.5, 0.75, 1].map((pv) => (
                    <text
                      key={pv}
                      x={ceToX(pv)}
                      y={CEH - cePadB + 20}
                      textAnchor="middle"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {pv.toFixed(2)}
                    </text>
                  ))}
                  <path
                    d={bcePath1}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth={yTrue === 1 ? 3 : 1.6}
                    opacity={yTrue === 1 ? 1 : 0.3}
                  />
                  <path
                    d={bcePath0}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth={yTrue === 0 ? 3 : 1.6}
                    opacity={yTrue === 0 ? 1 : 0.3}
                  />
                  <line
                    x1={ceToX(predProb)}
                    y1={ceToY(bceValue)}
                    x2={ceToX(predProb)}
                    y2={CEH - cePadB}
                    stroke="#111827"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={ceToX(predProb)}
                    cy={ceToY(bceValue)}
                    r="7.5"
                    fill={yTrue === 1 ? "#D97706" : "#2563EB"}
                    stroke="#111827"
                    strokeWidth="2.2"
                  />
                  <text
                    x={(cePadL + CEW - cePadR) / 2}
                    y={CEH - 8}
                    textAnchor="middle"
                    className="text-xs font-medium fill-ink-secondary"
                  >
                    Probabilidad predicha p̂ (haz clic para mover)
                  </text>
                </svg>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-b" /> Cuando real y = 1: −log(p̂)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-a" /> Cuando real y = 0: −log(1 − p̂)
                </span>
              </div>
            </div>
          )}
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {mode === "regression" ? (
            <>
              {/* Tarjetas de métricas */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "mse", label: "MSE", value: evaluation.mse, accent: "text-data-err" },
                    { id: "mae", label: "MAE", value: evaluation.mae, accent: "text-data-ok" },
                    { id: "huber", label: "Huber", value: evaluation.huber, accent: "text-data-b" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={activeLoss === item.id}
                    onClick={() => setActiveLoss(item.id)}
                    className={`rounded-xl border p-3 text-left transition-colors ${
                      activeLoss === item.id
                        ? "border-data-a bg-data-a/5"
                        : "border-line bg-canvas hover:border-line-strong"
                    }`}
                  >
                    <div className="text-xs font-medium text-ink-muted">{item.label}</div>
                    <div className={`mt-1 font-mono-tabular text-lg font-bold ${item.accent}`}>
                      {item.value.toFixed(3)}
                    </div>
                  </button>
                ))}
              </div>

              {/* Botones de ajuste óptimo */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyOptimal("mse")}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-data-err/30 bg-data-err/5 px-3 py-2 text-sm font-medium text-data-err hover:bg-data-err/10"
                >
                  <Sparkles className="h-4 w-4" />
                  Óptima MSE
                </button>
                <button
                  type="button"
                  onClick={() => applyOptimal("mae")}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-data-ok/30 bg-data-ok/5 px-3 py-2 text-sm font-medium text-data-ok hover:bg-data-ok/10"
                >
                  <Sparkles className="h-4 w-4" />
                  Óptima MAE
                </button>
              </div>

              {/* Sliders */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="loss-slope" className="font-medium text-ink">
                      Pendiente (m)
                    </label>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {slope.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="loss-slope"
                    type="range"
                    min={-1.2}
                    max={1.4}
                    step={0.02}
                    value={slope}
                    onChange={(e) => setSlope(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="loss-intercept" className="font-medium text-ink">
                      Intercepto (b)
                    </label>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {intercept.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="loss-intercept"
                    type="range"
                    min={-0.6}
                    max={0.6}
                    step={0.02}
                    value={intercept}
                    onChange={(e) => setIntercept(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="huber-delta" className="font-medium text-ink">
                      Umbral Huber (δ)
                    </label>
                    <span className="font-mono-tabular font-semibold text-data-b">
                      {huberDelta.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="huber-delta"
                    type="range"
                    min={0.1}
                    max={1.0}
                    step={0.05}
                    value={huberDelta}
                    onChange={(e) => setHuberDelta(Number(e.target.value))}
                    className="lab-slider"
                    style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
                  />
                </div>

                {hasOutlier && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-sm">
                      <label htmlFor="outlier-y" className="font-medium text-ink">
                        Posición vertical del outlier
                      </label>
                      <span className="font-mono-tabular font-semibold text-data-err">
                        {outlierY.toFixed(2)}
                      </span>
                    </div>
                    <input
                      id="outlier-y"
                      type="range"
                      min={-0.98}
                      max={0.98}
                      step={0.02}
                      value={outlierY}
                      onChange={(e) => setOutlierY(Number(e.target.value))}
                      className="lab-slider"
                      style={{ "--slider-accent": "var(--data-err)" } as React.CSSProperties}
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCompareLines}
                  onChange={(e) => setShowCompareLines(e.target.checked)}
                  className="h-4 w-4 rounded border-line-strong accent-data-a"
                />
                Mostrar rectas óptimas MSE y MAE superpuestas
              </label>

              <button
                type="button"
                onClick={() => {
                  setSlope(0.68);
                  setIntercept(0);
                  setOutlierY(-0.68);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2 text-sm font-medium text-ink-secondary hover:border-line-strong"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Restablecer recta y outlier
              </button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-ink">Etiqueta real del ejemplo</h2>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    aria-pressed={yTrue === 0}
                    onClick={() => setYTrue(0)}
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                      yTrue === 0
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    Clase A (y = 0)
                  </button>
                  <button
                    type="button"
                    aria-pressed={yTrue === 1}
                    onClick={() => setYTrue(1)}
                    className={`rounded-lg border px-3 py-2 text-sm font-semibold ${
                      yTrue === 1
                        ? "border-data-b bg-data-b text-white"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    Clase B (y = 1)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <label htmlFor="bce-prob" className="font-medium text-ink">
                    Probabilidad predicha (p̂)
                  </label>
                  <span className="font-mono-tabular font-semibold text-ink">
                    {(predProb * 100).toFixed(0)} %
                  </span>
                </div>
                <input
                  id="bce-prob"
                  type="range"
                  min={0.02}
                  max={0.98}
                  step={0.01}
                  value={predProb}
                  onChange={(e) => setPredProb(Number(e.target.value))}
                  className="lab-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-line bg-canvas p-3.5">
                  <div className="text-xs text-ink-muted">Log-Loss</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-data-err">
                    {bceValue.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3.5">
                  <div className="text-xs text-ink-muted">Gradiente ∂L/∂p̂</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                    {bceGrad.toFixed(2)}
                  </div>
                </div>
              </div>

              <p className="rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-secondary leading-relaxed">
                {bceValue < 0.25
                  ? "Excelente predicción: la probabilidad coincide con la clase real y la penalización casi desaparece."
                  : bceValue < 1.0
                  ? "Incertidumbre moderada: el modelo aún duda y recibe un empuje claro para ajustar sus pesos."
                  : "Error con exceso de confianza: la pérdida logarítmica castiga con fuerza apostar alto por la clase equivocada."}
              </p>
            </>
          )}
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Definiciones matemáticas</h3>
            <MathFormula
              display
              latex={"\\text{MSE} = \\frac{1}{n}\\sum_{i=1}^{n}(\\hat{y}_i - y_i)^2"}
            />
            <MathFormula
              display
              latex={"\\text{MAE} = \\frac{1}{n}\\sum_{i=1}^{n}|\\hat{y}_i - y_i|"}
            />
            <MathFormula
              display
              latex={"\\text{BCE} = -\\big[y\\log(\\hat{p}) + (1-y)\\log(1-\\hat{p})\\big]"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">¿Cuál elegir en la práctica?</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">MSE:</strong> ideal cuando los errores grandes son
                inaceptables y no hay muchos outliers corruptos.
              </li>
              <li>
                <strong className="text-ink">MAE:</strong> robusta frente a valores atípicos;
                tiende a predecir la mediana condicional.
              </li>
              <li>
                <strong className="text-ink">Huber:</strong> el punto medio favorito en regresión
                robusta: suave en el centro y lineal en las colas.
              </li>
              <li>
                <strong className="text-ink">Cross-Entropy:</strong> estándar en clasificación
                porque penaliza de forma severa las predicciones seguras y equivocadas.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
