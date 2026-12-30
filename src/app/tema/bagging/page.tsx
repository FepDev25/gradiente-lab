"use client";

import { useMemo, useState } from "react";
import { Eraser, RefreshCw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { trainBaggingClassifier } from "@/lib/ml/ensembles";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

const ESTIMATOR_STEPS = [1, 3, 7, 15, 25, 31];

export default function BaggingLabPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [estIdx, setEstIdx] = useState(4);
  const [maxDepth, setMaxDepth] = useState(6);
  const [sampleFraction, setSampleFraction] = useState(0.8);
  const [seed, setSeed] = useState(77);
  const [viewMode, setViewMode] = useState<"ensemble" | "single">("ensemble");
  const [selectedTree, setSelectedTree] = useState(0);
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0, y: 0 });
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  const nEstimators = ESTIMATOR_STEPS[estIdx] ?? 25;

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 110, 0.2, 42);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, customPoints]);

  const model = useMemo(
    () => trainBaggingClassifier(points, { nEstimators, maxDepth, sampleFraction, seed }),
    [points, nEstimators, maxDepth, sampleFraction, seed]
  );

  const clampedTreeIdx = Math.min(selectedTree, Math.max(0, model.trees.length - 1));

  const predictFn = useMemo(
    () =>
      viewMode === "ensemble"
        ? model.predictProb1
        : (x: number, y: number) => model.predictSingleProb1(clampedTreeIdx, x, y),
    [viewMode, model, clampedTreeIdx]
  );

  const probeProb1 = probe ? predictFn(probe.x, probe.y) : 0.5;

  const challenges: GuidedChallenge[] = [
    {
      id: "arbol-inestable",
      title: "Un solo árbol inestable",
      description:
        "Inspecciona un árbol individual profundo sobre Lunas con ruido y cambia de árbol #.",
      observation:
        "Cada muestra bootstrap produce cortes rectangulares muy diferentes y zonas dentadas que memorizan el ruido (alta varianza).",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setMaxDepth(6);
        setEstIdx(4);
        setViewMode("single");
        setSelectedTree(0);
      },
    },
    {
      id: "poder-promedio",
      title: "El poder del promedio (31 árboles)",
      description:
        "Cambia al comité completo de 31 árboles entrenados sobre submuestras bootstrap.",
      observation:
        "Al promediar muchos árboles ruidosos, los errores aislados se cancelan, la frontera se suaviza y la exactitud OOB mejora.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setMaxDepth(6);
        setEstIdx(5);
        setViewMode("ensemble");
      },
    },
    {
      id: "alto-sesgo",
      title: "Bagging no cura el alto sesgo",
      description:
        "Usa 25 árboles pero limita su profundidad máxima a 2 sobre el dataset Círculos.",
      observation:
        "Aunque promedies 25 modelos, cada uno es demasiado simple para encerrar un anillo y la exactitud sigue estancada.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setMaxDepth(2);
        setEstIdx(4);
        setViewMode("ensemble");
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Ensembles"
      title="Bagging"
      difficulty="Intermedio"
      conceptIds={["bootstrap", "sesgo-varianza", "train-val-test"]}
      challenges={challenges}
      intuition={
        <p>
          Bagging entrena varios árboles sobre submuestras aleatorias con reemplazo
          (<ConceptTerm id="bootstrap">bootstrap</ConceptTerm>) y los pone a votar. Alterna entre un árbol individual y el comité
          completo para comprobar cómo el promedio reduce la{" "}
          <ConceptTerm id="sesgo-varianza">varianza</ConceptTerm> y evalúa datos no vistos con la
          estimación <ConceptTerm id="train-val-test">Out-Of-Bag (OOB)</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5">
              {DATASET_PRESETS.filter((d) => d.id !== "spiral" && d.id !== "custom").map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  aria-pressed={datasetId === ds.id}
                  onClick={() => {
                    setDatasetId(ds.id);
                    setCustomPoints([]);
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
            <button
              type="button"
              onClick={() => setSeed((s) => s + 17)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-secondary hover:border-line-strong"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Nuevo muestreo
            </button>
          </div>

          <div className="flex flex-wrap gap-2 rounded-xl border border-line bg-canvas p-1.5">
            <button
              type="button"
              aria-pressed={viewMode === "ensemble"}
              onClick={() => setViewMode("ensemble")}
              className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                viewMode === "ensemble"
                  ? "bg-data-a text-white"
                  : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Comité completo ({nEstimators})
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "single"}
              onClick={() => setViewMode("single")}
              className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                viewMode === "single"
                  ? "bg-data-b text-white"
                  : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Árbol individual #{clampedTreeIdx + 1}
            </button>
          </div>

          <InteractiveCanvas2D
            points={points}
            predictProb1={predictFn}
            mode="probe"
            probe={probe}
            onProbeChange={setProbe}
            heatmapKey={`${datasetId}-${nEstimators}-${maxDepth}-${sampleFraction}-${seed}-${viewMode}-${clampedTreeIdx}`}
          />

          {customPoints.length > 0 && (
            <button
              type="button"
              onClick={() => setCustomPoints([])}
              className="inline-flex items-center gap-1.5 text-sm text-ink-secondary"
            >
              <Eraser className="h-3.5 w-3.5" /> Limpiar puntos añadidos
            </button>
          )}
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {viewMode === "single" && nEstimators > 1 && (
            <div className="rounded-xl border border-data-b/30 bg-data-b/8 p-3.5 space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="bag-tree-idx" className="font-semibold text-ink">
                  Inspeccionar árbol
                </label>
                <span className="font-mono-tabular font-bold text-data-b">
                  #{clampedTreeIdx + 1} / {nEstimators}
                </span>
              </div>
              <input
                id="bag-tree-idx"
                type="range"
                min={0}
                max={nEstimators - 1}
                step={1}
                value={clampedTreeIdx}
                onChange={(e) => setSelectedTree(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bag-n" className="font-medium text-ink">
                  Número de árboles en el comité
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">
                  {nEstimators}
                </span>
              </div>
              <input
                id="bag-n"
                type="range"
                min={0}
                max={ESTIMATOR_STEPS.length - 1}
                step={1}
                value={estIdx}
                onChange={(e) => setEstIdx(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bag-depth" className="font-medium text-ink">
                  Profundidad máxima por árbol
                </label>
                <span className="font-mono-tabular font-semibold text-ink">{maxDepth}</span>
              </div>
              <input
                id="bag-depth"
                type="range"
                min={2}
                max={7}
                step={1}
                value={maxDepth}
                onChange={(e) => setMaxDepth(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bag-frac" className="font-medium text-ink">
                  Fracción bootstrap por árbol
                </label>
                <span className="font-mono-tabular font-semibold text-ink">
                  {Math.round(sampleFraction * 100)} %
                </span>
              </div>
              <input
                id="bag-frac"
                type="range"
                min={0.5}
                max={1.0}
                step={0.1}
                value={sampleFraction}
                onChange={(e) => setSampleFraction(Number(e.target.value))}
                className="lab-slider"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Exactitud comité</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-ok">
                {(model.ensembleAccuracy * 100).toFixed(1)} %
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Exactitud OOB</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-a">
                {(model.oobAccuracy * 100).toFixed(1)} %
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Media 1 árbol</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {(model.avgSingleAccuracy * 100).toFixed(1)} %
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Varianza interna</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-b">
                {model.predictionVariance.toFixed(3)}
              </div>
            </div>
          </div>

          {probe && (
            <div className="rounded-xl border border-line bg-canvas p-3.5 text-sm space-y-1.5">
              <div className="flex justify-between">
                <span className="font-semibold text-ink">Sonda</span>
                <span className="font-mono-tabular font-semibold text-ink">
                  {(probeProb1 * 100).toFixed(0)} % Clase B
                </span>
              </div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-subtle">
                <div className="bg-data-a" style={{ width: `${(1 - probeProb1) * 100}%` }} />
                <div className="bg-data-b" style={{ width: `${probeProb1 * 100}%` }} />
              </div>
            </div>
          )}
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Reducción de varianza</h3>
            <MathFormula
              display
              latex={"\\hat{p}_{\\text{bag}}(x) = \\frac{1}{B}\\sum_{b=1}^{B} \\hat{p}_b(x)"}
            />
            <p className="text-sm text-ink-secondary leading-relaxed">
              Si <em>B</em> modelos son independientes con varianza <MathFormula latex={"\\sigma^2"} />,
              el promedio reduce la varianza a <MathFormula latex={"\\sigma^2 / B"} />.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">De Bagging a Random Forest</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Entrenamiento paralelo:</strong> cada árbol es
                independiente, ideal para múltiples núcleos.
              </li>
              <li>
                <strong className="text-ink">Estimación OOB:</strong> cerca del 37 % de las filas
                quedan fuera de cada muestra bootstrap y sirven como validación gratuita.
              </li>
              <li>
                <strong className="text-ink">Siguiente paso:</strong> Random Forest añade además
                selección aleatoria de características en cada corte para descorrelacionar aún más
                los árboles.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
