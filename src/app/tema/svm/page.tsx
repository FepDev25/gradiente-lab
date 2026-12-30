"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";
import { Crosshair, Eraser, PlusCircle, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type CanvasMode,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { computeClassificationMetrics } from "@/lib/ml/math";
import { trainSvm, type SvmKernel } from "@/lib/ml/svm";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const KERNEL_OPTIONS: Array<{ id: SvmKernel; label: string; short: string }> = [
  { id: "linear", label: "Lineal", short: "Hiperplano recto" },
  { id: "rbf", label: "RBF (Gaussiano)", short: "Curvas suaves" },
  { id: "poly", label: "Polinómico", short: "Interacción de ejes" },
];

export default function SvmLabPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("circles");
  const [noise, setNoise] = useState(0.12);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [kernel, setKernel] = useState<SvmKernel>("rbf");
  const [c, setC] = useState(4.0);
  const [gamma, setGamma] = useState(2.5);
  const [degree, setDegree] = useState(3);
  const [showMargins, setShowMargins] = useState(true);
  const [showSupportVectors, setShowSupportVectors] = useState(true);

  // Canvas interaction
  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.0, y: 0.0 });
  // SMO iterates on IEEE-754 exp/cos thresholds; run strictly on client to avoid SSR/client ULP hydration drift
  const isClient = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 76, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const model = useMemo(
    () =>
      isClient
        ? trainSvm(points, { kernel, c, gamma, degree })
        : {
            options: { kernel, c, gamma, degree },
            points,
            alphas: [],
            b: 0,
            supportIndices: [],
            predictMargin: () => 0,
            predictProb1: () => 0.5,
            predictLabel: () => 0 as const,
          },
    [isClient, points, kernel, c, gamma, degree]
  );

  const metrics = useMemo(
    () => computeClassificationMetrics(points, model.predictLabel),
    [points, model]
  );

  const probeMargin =
    isClient && probe && points.length > 0 ? model.predictMargin(probe.x, probe.y) : null;
  const probeProb1 =
    isClient && probe && points.length > 0 ? model.predictProb1(probe.x, probe.y) : null;

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number },
      size: number
    ) => {
      if (!isClient || points.length < 2) return;

      // Smooth anti-aliased margin contours f(x) = -1 and f(x) = +1
      if (showMargins) {
        const res = 128;
        const field = new Float32Array(res * res);
        for (let gy = 0; gy < res; gy++) {
          const y = 1 - ((gy + 0.5) / res) * 2;
          for (let gx = 0; gx < res; gx++) {
            const x = ((gx + 0.5) / res) * 2 - 1;
            field[gy * res + gx] = model.predictMargin(x, y);
          }
        }
        const off = document.createElement("canvas");
        off.width = res;
        off.height = res;
        const octx = off.getContext("2d");
        if (octx) {
          const img = octx.createImageData(res, res);
          for (let gy = 0; gy < res; gy++) {
            for (let gx = 0; gx < res; gx++) {
              const i = gy * res + gx;
              const v = field[i];
              const dx = gx < res - 1 ? field[i + 1] - v : 0;
              const dy = gy < res - 1 ? field[i + res] - v : 0;
              const grad = Math.hypot(dx, dy);
              if (grad < 1e-4) continue;
              const dNeg = Math.abs(v + 1) / grad;
              const dPos = Math.abs(v - 1) / grad;
              const idx = i * 4;
              if (dNeg < 1.15) {
                const a = Math.round((1 - dNeg / 1.15) * 185);
                img.data[idx] = 37;
                img.data[idx + 1] = 99;
                img.data[idx + 2] = 235;
                img.data[idx + 3] = a;
              } else if (dPos < 1.15) {
                const a = Math.round((1 - dPos / 1.15) * 195);
                img.data[idx] = 217;
                img.data[idx + 1] = 119;
                img.data[idx + 2] = 6;
                img.data[idx + 3] = a;
              }
            }
          }
          octx.putImageData(img, 0, 0);
          ctx.save();
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(off, 0, 0, size, size);
          ctx.restore();
        }
      }

      // Highlight Support Vectors with high-contrast outer rings
      if (showSupportVectors) {
        ctx.save();
        for (const idx of model.supportIndices) {
          const p = points[idx];
          const pos = toPx(p.x, p.y);
          ctx.beginPath();
          ctx.arc(pos.x, pos.y, 9, 0, Math.PI * 2);
          ctx.strokeStyle = "#111827";
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    [isClient, points, model, showMargins, showSupportVectors]
  );

  const handleSelectDataset = (id: DatasetId) => {
    setDatasetId(id);
    setCustomPoints([]);
    if (id === "custom") {
      setMode("add-0");
      setProbe(null);
    } else if (mode !== "probe") {
      setMode("probe");
      setProbe({ x: 0, y: 0 });
    }
  };

  const heatmapKey = `${isClient}-${datasetId}-${noise}-${seed}-${kernel}-${c}-${gamma}-${degree}-${showMargins}-${showSupportVectors}-${customPoints.length}`;

  const challenges: GuidedChallenge[] = [
    {
      id: "linear-fails-circles",
      title: "1. Lineal falla en Círculos",
      description:
        "Activa el kernel lineal en anillos concéntricos y comprueba por qué ninguna recta los separa.",
      observation:
        "Un hiperplano lineal solo puede cortar el plano 2D con una recta. La exactitud se estanca cerca del 50% y casi todos los puntos terminan marcados como vectores de soporte.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.1);
        setKernel("linear");
        setC(2.0);
        setShowMargins(true);
        setShowSupportVectors(true);
      },
    },
    {
      id: "rbf-trick",
      title: "2. Activa RBF y dobla el espacio",
      description:
        "Cambia al kernel RBF sobre el mismo dataset de círculos y mira aparecer el anillo de margen.",
      observation:
        "El kernel RBF mide similitud local gaussiana y separa los anillos con una frontera circular limpia. Solo los puntos cerca del borde (anillo negro) sostienen la decisión.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.1);
        setKernel("rbf");
        setC(4.0);
        setGamma(2.5);
        setShowMargins(true);
        setShowSupportVectors(true);
      },
    },
    {
      id: "soft-vs-hard",
      title: "3. Margen ancho (C bajo) vs. estricto",
      description:
        "Prueba un C muy bajo en Lineal con ruido para ver cómo acepta errores a cambio de estabilidad.",
      observation:
        "Con C pequeño el algoritmo prioriza una calle ancha y muchos soportes. Si subes C a 15–20 la penalización por errores se endurece y el margen se estrecha.",
      apply: () => {
        setDatasetId("linear");
        setCustomPoints([]);
        setNoise(0.28);
        setKernel("linear");
        setC(0.3);
        setShowMargins(true);
        setShowSupportVectors(true);
      },
    },
  ];

  const svPct = points.length > 0 ? (model.supportIndices.length / points.length) * 100 : 0;

  return (
    <LabLayout
      moduleLabel="Módulo 3 · Clasificación"
      title="Máquinas de Vectores de Soporte (SVM)"
      difficulty="Intermedio"
      conceptIds={[
        "frontera-decision",
        "kernel-trick",
        "regularizacion",
        "parametro-hiperparametro",
        "vector-espacio",
        "overfitting-underfitting",
      ]}
      intuition={
        <p>
          Una SVM no se conforma con separar las dos clases: busca la calle más ancha
          posible entre ellas. Solo los puntos que tocan o invaden esa calle —llamados{" "}
          <strong>vectores de soporte</strong> (anillo negro)— definen la{" "}
          <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm>. Si los
          datos no son separables por una recta, el <ConceptTerm id="kernel-trick">kernel trick</ConceptTerm> (RBF o
          polinómico) curva el espacio para lograrlo.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          {/* Dataset selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {DATASET_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectDataset(preset.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    preset.id === datasetId
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 13)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={model.predictProb1}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            drawOverlay={drawOverlay}
            gridResolution={60}
            heatmapKey={heatmapKey}
          />

          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-xs">
            <div className="inline-flex flex-wrap rounded-lg border border-line bg-subtle p-0.5">
              <button
                type="button"
                onClick={() => setMode("probe")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  mode === "probe" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" />
                Sonda
              </button>
              <button
                type="button"
                onClick={() => setMode("add-0")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  mode === "add-0" ? "bg-surface text-data-a shadow-xs" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PlusCircle className="h-3.5 w-3.5 text-data-a" />
                Clase A
              </button>
              <button
                type="button"
                onClick={() => setMode("add-1")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  mode === "add-1" ? "bg-surface text-data-b shadow-xs" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PlusCircle className="h-3.5 w-3.5 text-data-b" />
                Clase B
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-ink-secondary">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showMargins}
                  onChange={(e) => setShowMargins(e.target.checked)}
                  className="accent-ink"
                />
                Bordes f = ±1
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showSupportVectors}
                  onChange={(e) => setShowSupportVectors(e.target.checked)}
                  className="accent-ink"
                />
                Soportes
              </label>
              {customPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomPoints([])}
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-ink-secondary hover:text-data-err"
                >
                  <Eraser className="h-3 w-3" />
                  ({customPoints.length})
                </button>
              )}
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Kernel y margen suave
            </h2>

            {/* Kernel selector */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Función Kernel</p>
              <div className="grid grid-cols-3 gap-1.5">
                {KERNEL_OPTIONS.map((kOpt) => {
                  const active = kernel === kOpt.id;
                  return (
                    <button
                      key={kOpt.id}
                      type="button"
                      onClick={() => setKernel(kOpt.id)}
                      className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                        active
                          ? "border-data-a bg-data-a/8 text-data-a"
                          : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {kOpt.label.split(" ")[0]}
                      </span>
                      <span className="block text-[10px] opacity-80">{kOpt.short}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* C slider */}
            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">
                  Penalización de errores (C)
                </span>
                <span className="font-mono-tabular text-base font-semibold text-data-b">
                  C = {c.toFixed(1)}
                </span>
              </span>
              <input
                type="range"
                min={0.1}
                max={20}
                step={0.1}
                value={c}
                onChange={(e) => setC(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
              <span className="flex justify-between text-[11px] text-ink-muted">
                <span>0.1 · margen ancho</span>
                <span>20 · estricto</span>
              </span>
            </label>

            {/* Gamma slider (RBF) */}
            {kernel === "rbf" && (
              <label className="block space-y-2">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-ink">
                    Alcance local RBF (γ)
                  </span>
                  <span className="font-mono-tabular text-base font-semibold text-data-a">
                    γ = {gamma.toFixed(1)}
                  </span>
                </span>
                <input
                  type="range"
                  min={0.3}
                  max={10}
                  step={0.1}
                  value={gamma}
                  onChange={(e) => setGamma(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
                />
                <span className="flex justify-between text-[11px] text-ink-muted">
                  <span>0.3 · muy global</span>
                  <span>10 · islas cerradas</span>
                </span>
              </label>
            )}

            {/* Degree slider (Poly) */}
            {kernel === "poly" && (
              <label className="block space-y-2">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-ink">
                    Grado polinómico (d)
                  </span>
                  <span className="font-mono-tabular text-base font-semibold text-data-a">
                    d = {degree}
                  </span>
                </span>
                <input
                  type="range"
                  min={2}
                  max={4}
                  step={1}
                  value={degree}
                  onChange={(e) => setDegree(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
                />
              </label>
            )}

            {datasetId !== "custom" && (
              <label className="block space-y-2 border-t border-line pt-4">
                <span className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-ink">Ruido de los datos</span>
                  <span className="font-mono-tabular text-xs font-semibold text-ink-secondary">
                    {(noise * 100).toFixed(0)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.02}
                  max={0.36}
                  step={0.02}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#111827" } as React.CSSProperties}
                />
              </label>
            )}
          </div>

          {/* Live probe margin */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Sonda de margen f(q)
              </h2>
              {probe && (
                <span className="font-mono-tabular text-[11px] text-ink-muted">
                  ({probe.x.toFixed(2)}, {probe.y.toFixed(2)})
                </span>
              )}
            </div>
            {probeMargin !== null && probeProb1 !== null ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                  <span className="block text-[11px] text-ink-muted">Score f(q)</span>
                  <span
                    className={`font-mono-tabular text-lg font-semibold ${
                      probeMargin >= 0 ? "text-data-b" : "text-data-a"
                    }`}
                  >
                    {probeMargin >= 0 ? "+" : ""}
                    {probeMargin.toFixed(2)}
                  </span>
                </div>
                <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                  <span className="block text-[11px] text-ink-muted">Decisión</span>
                  <span
                    className={`text-sm font-semibold ${
                      probeMargin >= 0 ? "text-data-b" : "text-data-a"
                    }`}
                  >
                    Clase {probeMargin >= 0 ? "B" : "A"}
                  </span>
                  <span className="block font-mono-tabular text-[10px] text-ink-muted">
                    {Math.abs(probeMargin) < 1 ? "Dentro del margen" : "Fuera del margen"}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                Activa el modo <strong>Sonda</strong> para medir la distancia algebraica al hiperplano.
              </p>
            )}
          </div>

          {/* Metrics */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Resumen del modelo
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
                <span className="block text-[11px] text-ink-muted">Exactitud</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                  {(metrics.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
                <span className="block text-[11px] text-ink-muted">Vectores de soporte</span>
                <span className="font-mono-tabular text-xl font-semibold text-ink">
                  {model.supportIndices.length}
                  <span className="text-xs font-normal text-ink-muted ml-1">
                    ({svPct.toFixed(0)}%)
                  </span>
                </span>
              </div>
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Función de decisión dual</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Una vez resuelto el problema cuadrático con la cota{" "}
              <span className="font-mono-tabular text-data-b font-semibold">0 ≤ αᵢ ≤ C</span>,
              la predicción solo depende de los puntos con{" "}
              <span className="font-mono-tabular text-ink">αᵢ &gt; 0</span> (los vectores de soporte):
            </p>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="f(\mathbf{x}) = \sum_{i \in \text{SV}} {\color{#D97706}\alpha_i}\, y_i\, {\color{#2563EB}K}(\mathbf{x}_i, \mathbf{x}) + b"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Kernels disponibles</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 space-y-2.5 text-center">
              <MathFormula
                latex="{\color{#2563EB}K}_{\text{lin}}(\mathbf{x},\mathbf{z}) = \mathbf{x}^\top \mathbf{z}"
                display
              />
              <MathFormula
                latex="{\color{#2563EB}K}_{\text{RBF}}(\mathbf{x},\mathbf{z}) = \exp\!\left(-{\color{#2563EB}\gamma}\|\mathbf{x}-\mathbf{z}\|^2\right)"
                display
              />
              <MathFormula
                latex="{\color{#2563EB}K}_{\text{poly}}(\mathbf{x},\mathbf{z}) = (\mathbf{x}^\top \mathbf{z} + 1)^{{\color{#2563EB}d}}"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
