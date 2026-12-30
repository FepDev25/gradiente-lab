"use client";

import { useCallback, useMemo, useState } from "react";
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
import { predictKnn } from "@/lib/ml/knn";
import { computeClassificationMetrics } from "@/lib/ml/math";
import type { DataPoint, DatasetId, DistanceMetric } from "@/lib/ml/types";

const METRIC_LABELS: Record<DistanceMetric, { label: string; short: string }> = {
  euclidean: { label: "Euclidiana (L2)", short: "Línea recta" },
  manhattan: { label: "Manhattan (L1)", short: "Por cuadrícula" },
  chebyshev: { label: "Chebyshev (L∞)", short: "Máximo eje" },
};

export default function KnnLabPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [noise, setNoise] = useState(0.14);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [k, setK] = useState(5);
  const [metric, setMetric] = useState<DistanceMetric>("euclidean");
  const [weighted, setWeighted] = useState(false);

  // Interaction state
  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.05, y: 0.1 });

  const basePoints = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    return generateDataset(datasetId, 110, noise, seed);
  }, [datasetId, noise, seed, customPoints]);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    return customPoints.length > 0 ? [...basePoints, ...customPoints] : basePoints;
  }, [datasetId, basePoints, customPoints]);

  const knnOptions = useMemo(() => ({ k, metric, weighted }), [k, metric, weighted]);

  const predictProb1 = useCallback(
    (x: number, y: number) => predictKnn(points, x, y, knnOptions).probabilityClass1,
    [points, knnOptions]
  );

  // Leave-one-out estimate prevents misleading 100% accuracy when K = 1
  const looMetrics = useMemo(() => {
    if (points.length < 2) {
      return { accuracy: 0, confusion: { tp: 0, fp: 0, tn: 0, fn: 0 } };
    }
    let idx = 0;
    return computeClassificationMetrics(points, () => {
      const p = points[idx];
      const pred = predictKnn(points, p.x, p.y, knnOptions, false, idx).predictedLabel;
      idx++;
      return pred;
    });
  }, [points, knnOptions]);

  const probeResult = useMemo(() => {
    if (!probe || points.length === 0) return null;
    return predictKnn(points, probe.x, probe.y, knnOptions, true);
  }, [probe, points, knnOptions]);

  const handleSelectDataset = (id: DatasetId) => {
    setDatasetId(id);
    setCustomPoints([]);
    if (id === "custom") {
      setMode("add-0");
      setProbe(null);
    } else if (mode !== "probe") {
      setMode("probe");
      setProbe({ x: 0.05, y: 0.1 });
    }
  };

  const handleAddPoint = (pt: DataPoint) => {
    setCustomPoints((prev) => [...prev, pt]);
  };

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number },
      size: number,
      currentProbe: ProbeCoord
    ) => {
      const res = predictKnn(points, currentProbe.x, currentProbe.y, knnOptions, true);
      if (!res.neighbors || res.neighbors.length === 0) return;

      const pPos = toPx(currentProbe.x, currentProbe.y);
      const maxDist = res.neighbors[res.neighbors.length - 1].distance;
      const radiusPx = (maxDist / 2) * size;

      // Neighborhood contour matching the active distance metric
      ctx.save();
      ctx.strokeStyle = "rgba(17, 24, 39, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      if (metric === "euclidean") {
        ctx.arc(pPos.x, pPos.y, radiusPx, 0, Math.PI * 2);
      } else if (metric === "manhattan") {
        ctx.moveTo(pPos.x, pPos.y - radiusPx);
        ctx.lineTo(pPos.x + radiusPx, pPos.y);
        ctx.lineTo(pPos.x, pPos.y + radiusPx);
        ctx.lineTo(pPos.x - radiusPx, pPos.y);
        ctx.closePath();
      } else {
        ctx.rect(
          pPos.x - radiusPx,
          pPos.y - radiusPx,
          radiusPx * 2,
          radiusPx * 2
        );
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Rays to the K nearest neighbors
      for (const n of res.neighbors) {
        const nPos = toPx(n.point.x, n.point.y);
        ctx.strokeStyle =
          n.point.label === 1
            ? "rgba(217, 119, 6, 0.65)"
            : "rgba(37, 99, 235, 0.65)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(pPos.x, pPos.y);
        ctx.lineTo(nPos.x, nPos.y);
        ctx.stroke();

        // Highlight neighbor ring
        ctx.strokeStyle = n.point.label === 1 ? "#D97706" : "#2563EB";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(nPos.x, nPos.y, 8, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    },
    [points, knnOptions, metric]
  );

  const heatmapKey = `${datasetId}-${noise}-${seed}-${k}-${metric}-${weighted}-${customPoints.length}`;

  const challenges: GuidedChallenge[] = [
    {
      id: "overfit-k1",
      title: "1. Provoca overfitting con K = 1",
      description:
        "Activa Lunas con ruido alto y mira cómo cada punto aislado crea su propia isla.",
      observation:
        "Con K = 1 el algoritmo memoriza cada observación (incluso el ruido). La frontera se llena de islas frágiles y la precisión de validación (Leave-One-Out) suele caer frente a valores intermedios.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setNoise(0.28);
        setK(1);
        setWeighted(false);
        setMetric("euclidean");
        setMode("probe");
      },
    },
    {
      id: "underfit-k21",
      title: "2. Suaviza en exceso con K = 21",
      description:
        "Sube K al máximo en Espiral para ver cómo desaparece la estructura fina.",
      observation:
        "Cuando K es demasiado grande respecto al tamaño local del patrón, el voto incluye vecinos del brazo contrario. La frontera se vuelve rígida y aparece underfitting.",
      apply: () => {
        setDatasetId("spiral");
        setCustomPoints([]);
        setNoise(0.08);
        setK(21);
        setWeighted(false);
        setMetric("euclidean");
        setMode("probe");
      },
    },
    {
      id: "manhattan-diamond",
      title: "3. Compara Manhattan vs. Euclidiana",
      description:
        "Cambia la geometría a L1 en XOR y mueve el cursor por el plano para ver el rombo.",
      observation:
        "La vecindad Euclidiana forma un círculo; la de Manhattan forma un rombo girado 45°; y Chebyshev un cuadrado. La forma de la métrica cambia qué puntos empatan como vecinos más cercanos.",
      apply: () => {
        setDatasetId("xor");
        setCustomPoints([]);
        setNoise(0.14);
        setK(7);
        setMetric("manhattan");
        setWeighted(true);
        setMode("probe");
        setProbe({ x: 0.04, y: 0.04 });
      },
    },
  ];

  const predictedClass = probeResult?.predictedLabel ?? 0;
  const confidence = probeResult
    ? (predictedClass === 1
        ? probeResult.probabilityClass1
        : 1 - probeResult.probabilityClass1) * 100
    : 0;

  return (
    <LabLayout
      moduleLabel="Módulo 3 · Clasificación"
      title="K-Nearest Neighbors (KNN)"
      difficulty="Básico"
      conceptIds={[
        "distancia-euclidiana",
        "distancia-manhattan",
        "parametro-hiperparametro",
        "frontera-decision",
        "overfitting-underfitting",
      ]}
      intuition={
        <p>
          KNN no entrena una ecuación complicada: simplemente guarda los ejemplos y,
          ante un punto nuevo, pregunta a sus <strong>K vecinos más cercanos</strong> de
          qué clase son. La mayoría gana. Mueve el cursor sobre el plano para ver la
          vecindad y la <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm>{" "}
          recalcularse al instante, o cambia el valor del{" "}
          <ConceptTerm id="parametro-hiperparametro">hiperparámetro</ConceptTerm> K para
          explorar el salto entre{" "}
          <ConceptTerm id="overfitting-underfitting">overfitting y underfitting</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          {/* Dataset selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {DATASET_PRESETS.map((preset) => {
                const active = preset.id === datasetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectDataset(preset.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "bg-ink text-white"
                        : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 17)}
                title="Generar nueva muestra aleatoria"
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          {/* Canvas */}
          <InteractiveCanvas2D
            points={points}
            predictProb1={predictProb1}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={handleAddPoint}
            drawOverlay={drawOverlay}
            heatmapKey={heatmapKey}
          />

          {/* Canvas interaction toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="inline-flex flex-wrap rounded-lg border border-line bg-subtle p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setMode("probe")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  mode === "probe"
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <Crosshair className="h-3.5 w-3.5" />
                Sonda
              </button>
              <button
                type="button"
                onClick={() => setMode("add-0")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  mode === "add-0"
                    ? "bg-surface text-data-a shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PlusCircle className="h-3.5 w-3.5 text-data-a" />
                Clase A
              </button>
              <button
                type="button"
                onClick={() => setMode("add-1")}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-medium transition-colors ${
                  mode === "add-1"
                    ? "bg-surface text-data-b shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PlusCircle className="h-3.5 w-3.5 text-data-b" />
                Clase B
              </button>
            </div>

            {customPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setCustomPoints([])}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-ink-secondary hover:text-data-err hover:border-data-err/40 transition-colors"
              >
                <Eraser className="h-3.5 w-3.5" />
                Limpiar añadidos ({customPoints.length})
              </button>
            )}
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          {/* Parameters card */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Configuración del modelo
            </h2>

            {/* K slider */}
            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">
                  Número de vecinos (K)
                </span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  K = {k}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={25}
                step={1}
                value={k}
                onChange={(e) => setK(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
              <span className="flex justify-between text-[11px] text-ink-muted">
                <span>1 · muy local</span>
                <span>25 · muy suave</span>
              </span>
            </label>

            {/* Distance metric */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Métrica de distancia</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(Object.keys(METRIC_LABELS) as DistanceMetric[]).map((m) => {
                  const active = m === metric;
                  return (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMetric(m)}
                      className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                        active
                          ? "border-data-a bg-data-a/8 text-data-a"
                          : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
                      }`}
                    >
                      <span className="block text-xs font-semibold">
                        {METRIC_LABELS[m].label.split(" ")[0]}
                      </span>
                      <span className="block text-[10px] opacity-80">
                        {METRIC_LABELS[m].short}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weighting toggle */}
            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Ponderación del voto</p>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setWeighted(false)}
                  className={`rounded-md py-2 font-medium transition-colors ${
                    !weighted
                      ? "bg-surface text-ink shadow-xs"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Uniforme (1 voto c/u)
                </button>
                <button
                  type="button"
                  onClick={() => setWeighted(true)}
                  className={`rounded-md py-2 font-medium transition-colors ${
                    weighted
                      ? "bg-surface text-ink shadow-xs"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Por distancia (1 / d)
                </button>
              </div>
            </div>

            {/* Noise slider */}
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
                  max={0.4}
                  step={0.02}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
                />
              </label>
            )}
          </div>

          {/* Live prediction probe readout */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Predicción en vivo
              </h2>
              {probe && (
                <span className="font-mono-tabular text-[11px] text-ink-muted">
                  ({probe.x.toFixed(2)}, {probe.y.toFixed(2)})
                </span>
              )}
            </div>

            {probeResult ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink">
                    <span
                      className={`h-3 w-3 rounded-full ${
                        predictedClass === 1 ? "bg-data-b" : "bg-data-a"
                      }`}
                    />
                    Clase {predictedClass === 1 ? "B (Ámbar)" : "A (Azul)"}
                  </span>
                  <span
                    className={`font-mono-tabular text-lg font-semibold ${
                      predictedClass === 1 ? "text-data-b" : "text-data-a"
                    }`}
                  >
                    {confidence.toFixed(0)}%
                  </span>
                </div>

                {/* Probability bar */}
                <div className="h-2 w-full overflow-hidden rounded-full bg-data-a/25 flex">
                  <div
                    className="h-full bg-data-a transition-all duration-150"
                    style={{ width: `${(1 - probeResult.probabilityClass1) * 100}%` }}
                  />
                  <div
                    className="h-full bg-data-b transition-all duration-150"
                    style={{ width: `${probeResult.probabilityClass1 * 100}%` }}
                  />
                </div>
                <div className="flex justify-between font-mono-tabular text-[11px] text-ink-muted">
                  <span>P(A) = {(1 - probeResult.probabilityClass1).toFixed(2)}</span>
                  <span>P(B) = {probeResult.probabilityClass1.toFixed(2)}</span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-ink-muted">
                Activa el modo <strong>Sonda</strong> y pasa el cursor sobre el lienzo para consultar una predicción.
              </p>
            )}
          </div>

          {/* Metrics readout */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Diagnóstico (Leave-One-Out)
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
                <span className="block text-[11px] text-ink-muted">Exactitud real</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                  {(looMetrics.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
                <span className="block text-[11px] text-ink-muted">Puntos totales</span>
                <span className="font-mono-tabular text-xl font-semibold text-ink">
                  {points.length}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-ink-muted leading-relaxed">
              Evaluado dejando cada punto fuera al clasificarlo, para detectar si{" "}
              <strong className="text-ink-secondary">K = {k}</strong> memoriza el ruido o
              generaliza bien.
            </p>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-ink">Regla de decisión y distancia</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Dado un punto de consulta <span className="font-mono-tabular text-ink">q</span>,
              KNN calcula la distancia hacia cada observación almacenada, selecciona el conjunto{" "}
              <span className="font-mono-tabular text-ink">Nₖ(q)</span> de los{" "}
              <strong className="text-data-a">K</strong> vecinos más próximos y elige la clase con
              mayor peso acumulado:
            </p>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\hat{y}(\mathbf{q}) = \arg\max_{c} \sum_{i \in {\color{#2563EB}N_K}(\mathbf{q})} {\color{#D97706}w_i} \cdot \mathbb{I}(y_i = c)"
                display
              />
            </div>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 space-y-2 text-xs text-ink-secondary">
              <MathFormula latex="d_2(\mathbf{a},\mathbf{b}) = \sqrt{\sum_j (a_j - b_j)^2} \qquad d_1(\mathbf{a},\mathbf{b}) = \sum_j |a_j - b_j|" display />
            </div>
            <p className="text-xs text-ink-muted">
              Nota: en el voto ponderado usamos{" "}
              <span className="font-mono-tabular text-ink">wᵢ = 1 / (dᵢ + 0.03)</span> para evitar
              divisiones entre cero cuando la sonda cae exactamente sobre un punto de datos.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-ink">Cuándo brilla y cuándo falla</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-data-ok/30 bg-data-ok/8 p-4 space-y-1.5">
                <p className="font-semibold text-data-ok">Ventajas</p>
                <ul className="space-y-1 text-ink-secondary list-disc pl-4">
                  <li>Captura fronteras arbitrariamente no lineales sin supuestos previos.</li>
                  <li>Fácil de interpretar: cada predicción señala sus ejemplos reales.</li>
                  <li>Costo de entrenamiento prácticamente cero.</li>
                </ul>
              </div>
              <div className="rounded-xl border border-data-err/30 bg-data-err/8 p-4 space-y-1.5">
                <p className="font-semibold text-data-err">Limitaciones</p>
                <ul className="space-y-1 text-ink-secondary list-disc pl-4">
                  <li>Exige escalar características (<ConceptTerm id="normalizacion">Z-score</ConceptTerm>) antes de medir distancias.</li>
                  <li>Lento en predicción si hay millones de filas.</li>
                  <li>Pierde precisión en dimensiones muy altas (maldición de la dimensionalidad).</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      }
    />
  );
}
