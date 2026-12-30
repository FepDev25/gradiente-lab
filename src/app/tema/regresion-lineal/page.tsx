"use client";

import { useMemo, useRef, useState } from "react";
import { Eraser, Play, RotateCcw, Sparkles } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  evaluateLinear1D,
  fitLinear1D,
  fitMultipleLinear2D,
  generateMultipleLinearData,
  generateRegressionData,
  type MultipleLinearPreset,
  type RegPoint,
} from "@/lib/ml/regression";

type ViewMode = "simple" | "multiple";
type SimplePreset = "linear" | "outliers" | "sine";

const W = 560;
const H = 370;
const PAD_L = 46;
const PAD_R = 22;
const PAD_T = 22;
const PAD_B = 36;
const GRID_STEPS = [-1, -0.5, 0, 0.5, 1];

const toX = (x: number) => PAD_L + ((x + 1.04) / 2.08) * (W - PAD_L - PAD_R);
const toY = (y: number) => H - PAD_B - ((y + 1.25) / 2.5) * (H - PAD_T - PAD_B);
const fromPx = (px: number, py: number) => ({
  x: Math.max(-0.98, Math.min(0.98, ((px - PAD_L) / (W - PAD_L - PAD_R)) * 2.08 - 1.04)),
  y: Math.max(-1.18, Math.min(1.18, ((H - PAD_B - py) / (H - PAD_T - PAD_B)) * 2.5 - 1.25)),
});

function project3D(x1: number, x2: number, y: number, azimuthDeg: number) {
  const rad = (azimuthDeg * Math.PI) / 180;
  const rx = x1 * Math.cos(rad) - x2 * Math.sin(rad);
  const rz = x1 * Math.sin(rad) + x2 * Math.cos(rad);
  const tilt = 0.42;
  const scale = 148;
  const persp = 4.2 / (4.2 + rz * 0.65);
  return {
    px: W / 2 + rx * scale * persp,
    py: H / 2 + 12 + (-y * 0.88 + rz * tilt) * scale * persp,
    depth: rz,
  };
}

export default function RegresionLinealLabPage() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [mode, setMode] = useState<ViewMode>("simple");
  const [simplePreset, setSimplePreset] = useState<SimplePreset>("linear");
  const [noise, setNoise] = useState(0.16);
  const [customPoints, setCustomPoints] = useState<RegPoint[]>([]);

  // Parámetros manuales 1D
  const [slope, setSlope] = useState(0.25);
  const [intercept, setIntercept] = useState(0.15);
  const [showSquares, setShowSquares] = useState(true);
  const [showOlsGuide, setShowOlsGuide] = useState(true);

  // Modo múltiple 3D
  const [multiPreset, setMultiPreset] = useState<MultipleLinearPreset>("inclinado");
  const [azimuth, setAzimuth] = useState(38);

  const points = useMemo(() => {
    const base = generateRegressionData(simplePreset, 22, noise, 11);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [simplePreset, noise, customPoints]);

  const ols = useMemo(() => fitLinear1D(points), [points]);
  const currentEval = useMemo(
    () => evaluateLinear1D(points, slope, intercept),
    [points, slope, intercept]
  );

  const multiPoints = useMemo(
    () => generateMultipleLinearData(multiPreset, 23),
    [multiPreset]
  );
  const multiModel = useMemo(
    () => fitMultipleLinear2D(multiPoints),
    [multiPoints]
  );

  const applyOls = () => {
    setSlope(Number(ols.slope.toFixed(2)));
    setIntercept(Number(ols.intercept.toFixed(2)));
  };

  const stepGradient = () => {
    const lr = 0.25;
    setSlope((m) => Number(Math.max(-1.5, Math.min(1.5, m - lr * currentEval.gradSlope)).toFixed(3)));
    setIntercept((b) =>
      Number(Math.max(-1.0, Math.min(1.0, b - lr * currentEval.gradIntercept)).toFixed(3))
    );
  };

  const handleSvgClick = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const coord = fromPx(px, py);
    setCustomPoints((prev) => [...prev, { ...coord, split: "train" }]);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "minimos-cuadrados",
      title: "Compara tu recta con OLS",
      description:
        "Empieza con una recta desajustada y observa los cuadrados de residuos antes de pulsar Óptimo OLS.",
      observation:
        "La suma de áreas de los cuadrados azules representa el MSE. La recta OLS es el único punto mínimo global donde el gradiente se anula.",
      apply: () => {
        setMode("simple");
        setSimplePreset("linear");
        setNoise(0.16);
        setCustomPoints([]);
        setShowSquares(true);
        setShowOlsGuide(true);
        setSlope(-0.2);
        setIntercept(0.28);
      },
    },
    {
      id: "outlier-gira-recta",
      title: "Un outlier gira la recta",
      description:
        "Carga el dataset con valores extremos y observa cómo se inclina la solución OLS.",
      observation:
        "Un solo punto lejano genera un cuadrado de residuo enorme que empuja la pendiente y empeora el ajuste sobre los puntos sanos.",
      apply: () => {
        setMode("simple");
        setSimplePreset("outliers");
        setCustomPoints([]);
        setShowSquares(true);
        setShowOlsGuide(true);
        const pts = generateRegressionData("outliers", 22, 0.14, 11);
        const fit = fitLinear1D(pts);
        setSlope(Number(fit.slope.toFixed(2)));
        setIntercept(Number(fit.intercept.toFixed(2)));
      },
    },
    {
      id: "recta-a-plano",
      title: "De recta a plano (3D)",
      description:
        "Pasa al modo de regresión múltiple para ajustar un plano sobre dos variables de entrada.",
      observation:
        "Al añadir una segunda característica x₂, la ecuación ŷ = w₀ + w₁x₁ + w₂x₂ deja de ser una recta y forma un plano en 3D.",
      apply: () => {
        setMode("multiple");
        setMultiPreset("inclinado");
        setAzimuth(48);
      },
    },
  ];

  // Malla 3D del plano ajustado
  const planeLines = useMemo(() => {
    const lines: { d: string; key: string }[] = [];
    for (const x1 of GRID_STEPS) {
      const d = GRID_STEPS
        .map((x2, idx) => {
          const pt = project3D(x1, x2, multiModel.predict(x1, x2), azimuth);
          return `${idx === 0 ? "M" : "L"}${pt.px.toFixed(1)},${pt.py.toFixed(1)}`;
        })
        .join(" ");
      lines.push({ d, key: `u-${x1}` });
    }
    for (const x2 of GRID_STEPS) {
      const d = GRID_STEPS
        .map((x1, idx) => {
          const pt = project3D(x1, x2, multiModel.predict(x1, x2), azimuth);
          return `${idx === 0 ? "M" : "L"}${pt.px.toFixed(1)},${pt.py.toFixed(1)}`;
        })
        .join(" ");
      lines.push({ d, key: `v-${x2}` });
    }
    return lines;
  }, [multiModel, azimuth]);

  const sortedMulti = useMemo(() => {
    return multiPoints
      .map((p, idx) => {
        const yHat = multiModel.predict(p.x1, p.x2);
        return {
          idx,
          p,
          real: project3D(p.x1, p.x2, p.y, azimuth),
          pred: project3D(p.x1, p.x2, yHat, azimuth),
          above: p.y >= yHat,
        };
      })
      .sort((a, b) => b.real.depth - a.real.depth);
  }, [multiPoints, multiModel, azimuth]);

  const planeQuad = useMemo(() => {
    const corners = [
      project3D(-1, -1, multiModel.predict(-1, -1), azimuth),
      project3D(1, -1, multiModel.predict(1, -1), azimuth),
      project3D(1, 1, multiModel.predict(1, 1), azimuth),
      project3D(-1, 1, multiModel.predict(-1, 1), azimuth),
    ];
    return corners.map((c) => `${c.px.toFixed(1)},${c.py.toFixed(1)}`).join(" ");
  }, [multiModel, azimuth]);

  return (
    <LabLayout
      moduleLabel="Regresión"
      title="Regresión Lineal Simple y Múltiple"
      difficulty="Básico"
      conceptIds={[
        "funcion-perdida",
        "producto-punto",
        "rmse-r2",
        "parametro-hiperparametro",
        "gradiente",
      ]}
      challenges={challenges}
      intuition={
        <p>
          La regresión lineal busca la recta (o plano en más dimensiones) cuyos{" "}
          <ConceptTerm id="funcion-perdida">residuos al cuadrado</ConceptTerm> sumen lo mínimo
          posible. Mueve la pendiente y el intercepto, da pasos con el{" "}
          <ConceptTerm id="gradiente">gradiente</ConceptTerm>, o pulsa el ajuste exacto OLS para
          comprobar cómo se estabilizan los{" "}
          <ConceptTerm id="parametro-hiperparametro">parámetros</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-2">
            <button
              type="button"
              aria-pressed={mode === "simple"}
              onClick={() => setMode("simple")}
              className={`flex-1 min-w-[170px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === "simple"
                  ? "bg-data-a text-white"
                  : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Simple (Recta 2D)
            </button>
            <button
              type="button"
              aria-pressed={mode === "multiple"}
              onClick={() => setMode("multiple")}
              className={`flex-1 min-w-[170px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                mode === "multiple"
                  ? "bg-data-a text-white"
                  : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Múltiple (Plano 3D)
            </button>
          </div>

          {mode === "simple" ? (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "linear", label: "Lineal" },
                      { id: "outliers", label: "Con outliers" },
                      { id: "sine", label: "Curva (mal ajuste)" },
                    ] as const
                  ).map((ds) => (
                    <button
                      key={ds.id}
                      type="button"
                      aria-pressed={simplePreset === ds.id}
                      onClick={() => {
                        setSimplePreset(ds.id);
                        setCustomPoints([]);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                        simplePreset === ds.id
                          ? "border-data-a bg-data-a text-white"
                          : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                      }`}
                    >
                      {ds.label}
                    </button>
                  ))}
                </div>
                {customPoints.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCustomPoints([])}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-secondary hover:border-line-strong"
                  >
                    <Eraser className="h-3.5 w-3.5" />
                    Limpiar ({customPoints.length})
                  </button>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${W} ${H}`}
                  onClick={handleSvgClick}
                  className="w-full h-auto block cursor-crosshair"
                  role="img"
                  aria-label="Regresión lineal simple con residuos cuadrados"
                >
                  {[-1, -0.5, 0, 0.5, 1].map((v) => (
                    <g key={v}>
                      <line
                        x1={PAD_L}
                        y1={toY(v)}
                        x2={W - PAD_R}
                        y2={toY(v)}
                        stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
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
                  />

                  {/* Guía OLS */}
                  {showOlsGuide && (
                    <line
                      x1={toX(-1)}
                      y1={toY(ols.predict(-1))}
                      x2={toX(1)}
                      y2={toY(ols.predict(1))}
                      stroke="#059669"
                      strokeWidth="1.8"
                      strokeDasharray="6 4"
                      opacity="0.85"
                    />
                  )}

                  {/* Residuos / cuadrados */}
                  {points.map((p, idx) => {
                    const pred = slope * p.x + intercept;
                    const px = toX(p.x);
                    const pyReal = toY(p.y);
                    const pyPred = toY(pred);
                    const side = Math.abs(pyReal - pyPred);
                    const topY = Math.min(pyReal, pyPred);
                    return (
                      <g key={idx}>
                        {showSquares && side > 2 && (
                          <rect
                            x={px - side / 2}
                            y={topY}
                            width={side}
                            height={side}
                            fill="#2563EB"
                            fillOpacity="0.08"
                            stroke="#2563EB"
                            strokeOpacity="0.28"
                            strokeWidth="1"
                          />
                        )}
                        <line
                          x1={px}
                          y1={pyReal}
                          x2={px}
                          y2={pyPred}
                          stroke="#DC2626"
                          strokeWidth="1.4"
                          strokeOpacity="0.7"
                        />
                      </g>
                    );
                  })}

                  {/* Recta actual */}
                  <line
                    x1={toX(-1.02)}
                    y1={toY(slope * -1.02 + intercept)}
                    x2={toX(1.02)}
                    y2={toY(slope * 1.02 + intercept)}
                    stroke="#111827"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                  />

                  {/* Puntos */}
                  {points.map((p, idx) => (
                    <circle
                      key={`p-${idx}`}
                      cx={toX(p.x)}
                      cy={toY(p.y)}
                      r="5"
                      fill="#2563EB"
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                  ))}
                </svg>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-ink-secondary">
                <div className="flex flex-wrap gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-0.5 w-4 bg-ink inline-block" /> Tu recta
                  </span>
                  {showOlsGuide && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-0.5 w-4 border-t-2 border-dashed border-data-ok inline-block" />
                      Óptima OLS
                    </span>
                  )}
                </div>
                <span className="text-xs text-ink-muted">Haz clic para añadir puntos</span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "inclinado", label: "Pendiente fuerte" },
                    { id: "plano", label: "Plano suave" },
                    { id: "ruido", label: "Con ruido" },
                  ] as const
                ).map((ds) => (
                  <button
                    key={ds.id}
                    type="button"
                    aria-pressed={multiPreset === ds.id}
                    onClick={() => setMultiPreset(ds.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      multiPreset === ds.id
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                    }`}
                  >
                    {ds.label}
                  </button>
                ))}
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto block"
                  role="img"
                  aria-label="Plano de regresión lineal múltiple en proyección 3D"
                >
                  <polygon
                    points={planeQuad}
                    fill="#2563EB"
                    fillOpacity="0.11"
                    stroke="#2563EB"
                    strokeWidth="1.4"
                    strokeOpacity="0.55"
                  />
                  {planeLines.map((l) => (
                    <path
                      key={l.key}
                      d={l.d}
                      fill="none"
                      stroke="#2563EB"
                      strokeOpacity="0.28"
                      strokeWidth="1"
                    />
                  ))}
                  {sortedMulti.map((item) => (
                    <g key={item.idx}>
                      <line
                        x1={item.real.px}
                        y1={item.real.py}
                        x2={item.pred.px}
                        y2={item.pred.py}
                        stroke={item.above ? "#059669" : "#D97706"}
                        strokeWidth="1.5"
                        strokeDasharray="3 2"
                      />
                      <circle
                        cx={item.real.px}
                        cy={item.real.py}
                        r="5.2"
                        fill={item.above ? "#059669" : "#D97706"}
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    </g>
                  ))}
                </svg>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-ok" /> Sobre el plano (residuo &gt; 0)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-b" /> Bajo el plano (residuo &lt; 0)
                </span>
              </div>
            </div>
          )}
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {mode === "simple" ? (
            <>
              <div className="rounded-xl border border-line bg-canvas p-3.5 text-center">
                <div className="text-xs text-ink-muted">Ecuación actual</div>
                <div className="mt-1 font-mono-tabular text-lg font-bold text-ink">
                  ŷ = {slope.toFixed(2)}·x {intercept >= 0 ? "+" : "−"}{" "}
                  {Math.abs(intercept).toFixed(2)}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">MSE</div>
                  <div className="mt-1 font-mono-tabular text-lg font-bold text-data-err">
                    {currentEval.mse.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">RMSE</div>
                  <div className="mt-1 font-mono-tabular text-lg font-bold text-ink">
                    {currentEval.rmse.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">R²</div>
                  <div className="mt-1 font-mono-tabular text-lg font-bold text-data-ok">
                    {currentEval.r2.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={applyOls}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-data-ok/35 bg-data-ok/10 px-3 py-2 text-sm font-semibold text-data-ok hover:bg-data-ok/15"
                >
                  <Sparkles className="h-4 w-4" />
                  Óptimo OLS
                </button>
                <button
                  type="button"
                  onClick={stepGradient}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-data-a/35 bg-data-a/10 px-3 py-2 text-sm font-semibold text-data-a hover:bg-data-a/15"
                >
                  <Play className="h-4 w-4" />
                  1 paso gradiente
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="lin-slope" className="font-medium text-ink">
                      Pendiente (m)
                    </label>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {slope.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="lin-slope"
                    type="range"
                    min={-1.4}
                    max={1.4}
                    step={0.02}
                    value={slope}
                    onChange={(e) => setSlope(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="lin-intercept" className="font-medium text-ink">
                      Intercepto (b)
                    </label>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {intercept.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="lin-intercept"
                    type="range"
                    min={-0.8}
                    max={0.8}
                    step={0.02}
                    value={intercept}
                    onChange={(e) => setIntercept(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="lin-noise" className="font-medium text-ink">
                      Ruido de los datos
                    </label>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {noise.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="lin-noise"
                    type="range"
                    min={0.04}
                    max={0.42}
                    step={0.02}
                    value={noise}
                    onChange={(e) => setNoise(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>
              </div>

              <div className="space-y-2 text-sm text-ink-secondary">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showSquares}
                    onChange={(e) => setShowSquares(e.target.checked)}
                    className="h-4 w-4 rounded accent-data-a"
                  />
                  Mostrar cuadrados de residuos
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showOlsGuide}
                    onChange={(e) => setShowOlsGuide(e.target.checked)}
                    className="h-4 w-4 rounded accent-data-ok"
                  />
                  Mostrar recta óptima OLS
                </label>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSlope(0.25);
                  setIntercept(0.15);
                  setCustomPoints([]);
                }}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink-secondary hover:border-line-strong"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reiniciar recta
              </button>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-line bg-canvas p-3.5 text-center">
                <div className="text-xs text-ink-muted">Plano ajustado (OLS)</div>
                <div className="mt-1 font-mono-tabular text-base font-bold text-ink">
                  ŷ = {multiModel.w0.toFixed(2)} {multiModel.w1 >= 0 ? "+" : "−"}{" "}
                  {Math.abs(multiModel.w1).toFixed(2)}x₁ {multiModel.w2 >= 0 ? "+" : "−"}{" "}
                  {Math.abs(multiModel.w2).toFixed(2)}x₂
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">MSE</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-err">
                    {multiModel.mse.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">R²</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-ok">
                    {multiModel.r2.toFixed(2)}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <label htmlFor="multi-azimuth" className="font-medium text-ink">
                    Rotación horizontal del plano
                  </label>
                  <span className="font-mono-tabular font-semibold text-data-a">
                    {azimuth}°
                  </span>
                </div>
                <input
                  id="multi-azimuth"
                  type="range"
                  min={0}
                  max={360}
                  step={2}
                  value={azimuth}
                  onChange={(e) => setAzimuth(Number(e.target.value))}
                  className="lab-slider"
                />
              </div>

              <p className="rounded-xl border border-line bg-canvas p-3.5 text-sm text-ink-secondary leading-relaxed">
                Cada coeficiente mide cuánto cambia <strong>ŷ</strong> al subir una unidad esa
                variable manteniendo fijas las demás.
              </p>
            </>
          )}
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Ecuación normal (OLS)</h3>
            <MathFormula
              display
              latex={"\\hat{w} = (X^\\top X)^{-1} X^\\top y"}
            />
            <MathFormula
              display
              latex={"R^2 = 1 - \\frac{\\sum (y_i - \\hat{y}_i)^2}{\\sum (y_i - \\bar{y})^2}"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Pros, contras y usos</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Fortaleza:</strong> rápida, exacta, sin
                hiperparámetros y muy interpretable.
              </li>
              <li>
                <strong className="text-ink">Limitación:</strong> asume relación lineal y es
                sensible a outliers y variables muy correlacionadas.
              </li>
              <li>
                <strong className="text-ink">Uso típico:</strong> punto de partida obligatorio
                (baseline) para cualquier problema de regresión tabular.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
