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
import { computeClassificationMetrics } from "@/lib/ml/math";
import { trainRandomForest, type TreeCriterion } from "@/lib/ml/trees";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

export default function RandomForestPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("moons");
  const [noise, setNoise] = useState(0.2);
  const [seed, setSeed] = useState(42);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Hyperparameters
  const [nTrees, setNTrees] = useState(20);
  const [maxDepth, setMaxDepth] = useState(5);
  const [criterion, setCriterion] = useState<TreeCriterion>("gini");
  const [inspectTreeIdx, setInspectTreeIdx] = useState<number | null>(null);

  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.05, y: 0.08 });

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 96, noise, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, seed, customPoints]);

  const forest = useMemo(
    () =>
      trainRandomForest(points, {
        nTrees,
        maxDepth,
        minSamplesSplit: 3,
        criterion,
        seed: seed * 17,
      }),
    [points, nTrees, maxDepth, criterion, seed]
  );

  const activeTreeIdx =
    inspectTreeIdx !== null ? Math.min(inspectTreeIdx, forest.trees.length - 1) : null;

  const predictProb1 = useCallback(
    (x: number, y: number) =>
      activeTreeIdx !== null
        ? forest.predictTreeProb1At(activeTreeIdx, x, y)
        : forest.predictProb1(x, y),
    [forest, activeTreeIdx]
  );

  const forestMetrics = useMemo(
    () =>
      computeClassificationMetrics(points, (x, y) =>
        forest.predictProb1(x, y) >= 0.5 ? 1 : 0
      ),
    [points, forest]
  );

  const probeProb = probe && points.length > 0 ? predictProb1(probe.x, probe.y) : null;
  const heatmapKey = `${datasetId}-${noise}-${seed}-${nTrees}-${maxDepth}-${criterion}-${activeTreeIdx ?? "all"}-${customPoints.length}`;

  const challenges: GuidedChallenge[] = [
    {
      id: "single-vs-forest",
      title: "1. Un árbol inestable vs. 30",
      description:
        "Activa Lunas con ruido y alterna entre inspeccionar el árbol #1 y el comité completo.",
      observation:
        "Un solo árbol entrenado sobre una submuestra bootstrap traza rectángulos bruscos e inestables. Al promediar 30 árboles, las fronteras coinciden donde hay señal real y se cancelan donde hay ruido.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setNoise(0.24);
        setNTrees(30);
        setMaxDepth(6);
        setInspectTreeIdx(0);
      },
    },
    {
      id: "full-committee",
      title: "2. Comité completo (30 árboles)",
      description:
        "Vuelve al promedio de los 30 árboles para ver cómo se suaviza la probabilidad.",
      observation:
        "Los degradados suaves muestran la incertidumbre real cerca de la frontera: si 18 de 30 árboles votan Ámbar, la probabilidad es 60% en lugar de un 100% rígido.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setNoise(0.24);
        setNTrees(30);
        setMaxDepth(6);
        setInspectTreeIdx(null);
      },
    },
    {
      id: "rf-circles",
      title: "3. Anillos concéntricos con bosque",
      description:
        "Observa cómo múltiples cortes rectangulares se combinan para aproximar un círculo.",
      observation:
        "Aunque cada árbol solo sabe cortar horizontal y verticalmente, el promedio de decenas de ellos forma escalones tan finos que rodean limpiamente el anillo interior.",
      apply: () => {
        setDatasetId("circles");
        setCustomPoints([]);
        setNoise(0.14);
        setNTrees(35);
        setMaxDepth(6);
        setInspectTreeIdx(null);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 4 · Ensembles"
      title="Random Forest"
      difficulty="Intermedio"
      conceptIds={[
        "bootstrap",
        "sesgo-varianza",
        "entropia-gini",
        "frontera-decision",
        "overfitting-underfitting",
      ]}
      intuition={
        <p>
          Un árbol individual suele tener alta varianza: cambia mucho si alteras unos pocos
          puntos. Random Forest entrena decenas de árboles distintos sobre submuestras
          aleatorias (<ConceptTerm id="bootstrap">bootstrap</ConceptTerm>) eligiendo cortes al azar en cada división, y
          promedia sus votos para reducir la <ConceptTerm id="sesgo-varianza">varianza</ConceptTerm>{" "}
          sin perder expresividad.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {DATASET_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(preset.id);
                    setCustomPoints([]);
                    setInspectTreeIdx(null);
                    if (preset.id === "custom") setMode("add-0");
                    else setMode("probe");
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    preset.id === datasetId
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 19)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          {activeTreeIdx !== null && (
            <div className="flex items-center justify-between rounded-lg border border-data-b/35 bg-data-b/10 px-3 py-1.5 text-xs">
              <span className="text-ink">
                Inspeccionando únicamente el{" "}
                <strong className="text-data-b">Árbol #{activeTreeIdx + 1}</strong> de {forest.trees.length}
              </span>
              <button
                type="button"
                onClick={() => setInspectTreeIdx(null)}
                className="font-semibold text-data-b hover:underline"
              >
                Ver bosque completo
              </button>
            </div>
          )}

          <InteractiveCanvas2D
            points={points}
            predictProb1={predictProb1}
            mode={mode}
            probe={mode === "probe" ? probe : null}
            onProbeChange={setProbe}
            onAddPoint={(pt) => setCustomPoints((prev) => [...prev, pt])}
            gridResolution={48}
            heatmapKey={heatmapKey}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5">
              <button
                type="button"
                onClick={() => setMode("probe")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  mode === "probe" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                }`}
              >
                <Crosshair className="h-3 w-3" />
                Sonda
              </button>
              <button
                type="button"
                onClick={() => setMode("add-0")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  mode === "add-0" ? "bg-surface text-data-a shadow-xs" : "text-ink-secondary"
                }`}
              >
                <PlusCircle className="h-3 w-3 text-data-a" />
                Clase A
              </button>
              <button
                type="button"
                onClick={() => setMode("add-1")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium ${
                  mode === "add-1" ? "bg-surface text-data-b shadow-xs" : "text-ink-secondary"
                }`}
              >
                <PlusCircle className="h-3 w-3 text-data-b" />
                Clase B
              </button>
            </div>
            {customPoints.length > 0 && (
              <button
                type="button"
                onClick={() => setCustomPoints([])}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] hover:text-data-err"
              >
                <Eraser className="h-3 w-3" />
                ({customPoints.length})
              </button>
            )}
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Configuración del bosque
            </h2>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Número de árboles</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  {nTrees}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={40}
                step={1}
                value={nTrees}
                onChange={(e) => {
                  setNTrees(Number(e.target.value));
                  setInspectTreeIdx(null);
                }}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Profundidad por árbol</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-b">
                  {maxDepth}
                </span>
              </span>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={maxDepth}
                onChange={(e) => setMaxDepth(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Criterio de impureza</p>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setCriterion("gini")}
                  className={`rounded-md py-2 font-medium ${
                    criterion === "gini" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  Gini
                </button>
                <button
                  type="button"
                  onClick={() => setCriterion("entropy")}
                  className={`rounded-md py-2 font-medium ${
                    criterion === "entropy" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  Entropía
                </button>
              </div>
            </div>

            <div className="space-y-2 border-t border-line pt-4">
              <p className="text-sm font-medium text-ink">Inspeccionar</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInspectTreeIdx(null)}
                  className={`flex-1 rounded-lg border py-1.5 text-xs font-medium ${
                    activeTreeIdx === null
                      ? "border-data-ok bg-data-ok/10 text-data-ok"
                      : "border-line bg-canvas text-ink-secondary"
                  }`}
                >
                  Bosque completo
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setInspectTreeIdx((prev) =>
                      prev === null ? 0 : (prev + 1) % forest.trees.length
                    )
                  }
                  className={`flex-1 rounded-lg border py-1.5 text-xs font-medium ${
                    activeTreeIdx !== null
                      ? "border-data-b bg-data-b/10 text-data-b"
                      : "border-line bg-canvas text-ink-secondary"
                  }`}
                >
                  {activeTreeIdx === null
                    ? "Ver árbol #1"
                    : `Siguiente (#${((activeTreeIdx + 1) % forest.trees.length) + 1})`}
                </button>
              </div>
            </div>

            {datasetId !== "custom" && (
              <label className="block space-y-2 border-t border-line pt-4">
                <span className="flex justify-between text-xs">
                  <span className="font-medium text-ink">Ruido</span>
                  <span className="font-mono-tabular text-ink-secondary">
                    {(noise * 100).toFixed(0)}%
                  </span>
                </span>
                <input
                  type="range"
                  min={0.04}
                  max={0.4}
                  step={0.02}
                  value={noise}
                  onChange={(e) => setNoise(Number(e.target.value))}
                  className="lab-slider"
                  style={{ "--slider-accent": "#111827" } as React.CSSProperties}
                />
              </label>
            )}
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Bosque vs. árbol individual
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
                <span className="block text-[10px] text-ink-muted">Bosque ({nTrees})</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                  {(forestMetrics.accuracy * 100).toFixed(1)}%
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
                <span className="block text-[10px] text-ink-muted">Prom. 1 árbol</span>
                <span className="font-mono-tabular text-xl font-semibold text-ink">
                  {(forest.avgSingleTreeAcc * 100).toFixed(1)}%
                </span>
              </div>
            </div>
            {probeProb !== null && (
              <div className="flex items-center justify-between border-t border-line pt-3 text-xs">
                <span className="text-ink-secondary">Voto en sonda</span>
                <span
                  className={`font-mono-tabular font-semibold ${
                    probeProb >= 0.5 ? "text-data-b" : "text-data-a"
                  }`}
                >
                  {(probeProb * 100).toFixed(0)}% Clase B
                </span>
              </div>
            )}
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Agregación por promedio</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\hat{P}(y=1\mid \mathbf{x}) = \frac{1}{{\color{#2563EB}B}}\sum_{b=1}^{{\color{#2563EB}B}} T_b(\mathbf{x})"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Por qué funciona el comité</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Dos fuentes de aleatoriedad descorrelacionan a los árboles:{" "}
              <strong>bagging</strong> (muestreo con reemplazo de filas) y selección aleatoria
              de características en cada división. Promediar estimadores poco correlacionados
              desploma la varianza sin disparar el sesgo.
            </p>
          </div>
        </div>
      }
    />
  );
}
