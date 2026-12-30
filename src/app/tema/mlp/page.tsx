"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Eraser,
  Minus,
  Pause,
  Play,
  Plus,
  PlusCircle,
  RotateCcw,
  StepForward,
} from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type CanvasMode,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { NetworkDiagram, type SelectedNeuron } from "@/components/lab/NetworkDiagram";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import { computeClassificationMetrics } from "@/lib/ml/math";
import {
  createMlp,
  predictMlpLabel,
  predictMlpProb1,
  predictNeuronProb,
  trainMlpEpochs,
  type ActivationId,
  type MlpState,
} from "@/lib/ml/mlp";
import type { DataPoint, DatasetId } from "@/lib/ml/types";

const MLP_DATASETS = DATASET_PRESETS.filter((d) => d.id !== "linear");
const ACTIVATIONS: Array<{ id: ActivationId; label: string }> = [
  { id: "tanh", label: "Tanh" },
  { id: "relu", label: "ReLU" },
  { id: "sigmoid", label: "Sigmoid" },
];

export default function MlpLabPage() {
  const [datasetId, setDatasetId] = useState<DatasetId>("xor");
  const [noise, setNoise] = useState(0.12);
  const [dataSeed, setDataSeed] = useState(42);
  const [weightSeed, setWeightSeed] = useState(7);
  const [customPoints, setCustomPoints] = useState<DataPoint[]>([]);

  // Architecture & training hyperparameters
  const [hiddenLayers, setHiddenLayers] = useState<number[]>([4]);
  const [activation, setActivation] = useState<ActivationId>("tanh");
  const [lr, setLr] = useState(0.05);
  const [l2, setL2] = useState(0.001);
  const [playing, setPlaying] = useState(false);

  // Canvas mode & neuron inspection
  const [mode, setMode] = useState<CanvasMode>("probe");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0.35, y: 0.35 });
  const [selectedNeuron, setSelectedNeuron] = useState<SelectedNeuron | null>(null);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateDataset(datasetId, 96, noise, dataSeed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, noise, dataSeed, customPoints]);

  const [mlp, setMlp] = useState<MlpState>(() =>
    createMlp({ hiddenLayers: [4], activation: "tanh" }, 7)
  );

  const pointsRef = useRef(points);
  useEffect(() => {
    pointsRef.current = points;
  }, [points]);

  const resetNetwork = useCallback(
    (layers: number[], act: ActivationId, nextSeed: number) => {
      setPlaying(false);
      setSelectedNeuron(null);
      setMlp(createMlp({ hiddenLayers: layers, activation: act }, nextSeed));
    },
    []
  );

  // Smooth training loop via requestAnimationFrame
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    const tick = () => {
      setMlp((prev) => trainMlpEpochs(prev, pointsRef.current, lr, l2, 2));
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [playing, lr, l2]);

  const predictProb1 = useCallback(
    (x: number, y: number) => {
      if (selectedNeuron) {
        return predictNeuronProb(
          mlp,
          selectedNeuron.layerIdx,
          selectedNeuron.neuronIdx,
          x,
          y
        );
      }
      return predictMlpProb1(mlp, x, y);
    },
    [mlp, selectedNeuron]
  );

  const metrics = useMemo(
    () =>
      computeClassificationMetrics(points, (x, y) => predictMlpLabel(mlp, x, y)),
    [points, mlp]
  );

  const lastLoss = mlp.losses[mlp.losses.length - 1];
  const heatmapKey = `${mlp.epoch}-${mlp.layerSizes.join("-")}-${mlp.activation}-${weightSeed}-${selectedNeuron ? `${selectedNeuron.layerIdx}-${selectedNeuron.neuronIdx}` : "out"}-${points.length}`;

  const addLayer = () => {
    if (hiddenLayers.length >= 3) return;
    const next = [...hiddenLayers, 4];
    setHiddenLayers(next);
    resetNetwork(next, activation, weightSeed);
  };

  const removeLayer = () => {
    if (hiddenLayers.length === 0) return;
    const next = hiddenLayers.slice(0, -1);
    setHiddenLayers(next);
    resetNetwork(next, activation, weightSeed);
  };

  const updateNeuronCount = (layerIdx: number, delta: number) => {
    const next = hiddenLayers.map((c, i) =>
      i === layerIdx ? Math.max(2, Math.min(8, c + delta)) : c
    );
    setHiddenLayers(next);
    resetNetwork(next, activation, weightSeed);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "perceptron-fails-xor",
      title: "1. Sin capas ocultas en XOR",
      description:
        "Deja la red como un perceptrón lineal (0 capas ocultas) y comprueba su techo.",
      observation:
        "Sin neuronas ocultas la red solo traza una única recta. En XOR la exactitud queda estancada cerca del 50% por mucho que sigas entrenando.",
      apply: () => {
        setDatasetId("xor");
        setCustomPoints([]);
        setNoise(0.1);
        setHiddenLayers([]);
        setActivation("tanh");
        setLr(0.05);
        setL2(0.001);
        resetNetwork([], "tanh", 7);
        setPlaying(true);
      },
    },
    {
      id: "solve-xor",
      title: "2. Resuelve XOR con 4 neuronas",
      description:
        "Añade 1 capa oculta de 4 neuronas Tanh y haz clic en cada una para ver su aporte.",
      observation:
        "Cada neurona oculta aprende una frontera lineal propia; la capa de salida combina esas cuatro regiones para encerrar limpiamente los cuadrantes opuestos.",
      apply: () => {
        setDatasetId("xor");
        setCustomPoints([]);
        setNoise(0.1);
        setHiddenLayers([4]);
        setActivation("tanh");
        setLr(0.05);
        setL2(0.001);
        resetNetwork([4], "tanh", 7);
        setPlaying(true);
      },
    },
    {
      id: "deep-spiral",
      title: "3. Doble espiral con red profunda",
      description:
        "Despliega 3 capas ocultas (8 → 6 → 4) para plegar una frontera en espiral.",
      observation:
        "Apilar capas permite componer curvas sobre curvas. Observa caer la pérdida gradualmente mientras la red aprende a seguir ambos brazos.",
      apply: () => {
        setDatasetId("spiral");
        setCustomPoints([]);
        setNoise(0.05);
        setHiddenLayers([8, 6, 4]);
        setActivation("tanh");
        setLr(0.03);
        setL2(0.0005);
        resetNetwork([8, 6, 4], "tanh", 19);
        setWeightSeed(19);
        setPlaying(true);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 6 · Redes Neuronales"
      title="Perceptrón Multicapa (MLP)"
      difficulty="Intermedio"
      conceptIds={[
        "frontera-decision",
        "gradiente",
        "regla-cadena",
        "epoca-batch",
        "learning-rate",
        "regularizacion",
        "overfitting-underfitting",
      ]}
      intuition={
        <p>
          Una sola neurona solo puede cortar el plano con una línea recta. Un{" "}
          <strong>Perceptrón Multicapa</strong> conecta varias neuronas por capas y usa{" "}
          <em>backpropagation</em> (la regla de la cadena +{" "}
          <ConceptTerm id="gradiente">gradiente</ConceptTerm>) para ajustar cada peso.
          Haz clic en cualquier neurona del diagrama para ver exactamente qué trozo de la{" "}
          <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm> aporta.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          {/* Dataset selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {MLP_DATASETS.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(ds.id);
                    setCustomPoints([]);
                    if (ds.id === "custom") setMode("add-0");
                    else setMode("probe");
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    datasetId === ds.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                  }`}
                >
                  {ds.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              {datasetId !== "custom" && (
                <button
                  type="button"
                  onClick={() => {
                    setDataSeed((s) => s + 11);
                    setCustomPoints([]);
                  }}
                  title="Generar nueva muestra de datos"
                  className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2 py-1 text-[11px] text-ink-secondary hover:text-ink hover:bg-subtle"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Datos</span>
                </button>
              )}
              <span className="font-mono-tabular text-[11px] text-ink-muted">
                Época {mlp.epoch}
              </span>
            </div>
          </div>

          {selectedNeuron && (
            <div className="flex items-center justify-between rounded-lg border border-data-a/30 bg-data-a/8 px-3 py-1.5 text-xs">
              <span className="text-ink">
                Inspeccionando{" "}
                <strong className="text-data-a">
                  Capa oculta {selectedNeuron.layerIdx} · Neurona {selectedNeuron.neuronIdx + 1}
                </strong>
              </span>
              <button
                type="button"
                onClick={() => setSelectedNeuron(null)}
                className="font-semibold text-data-a hover:underline"
              >
                Volver a salida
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
            gridResolution={playing ? 40 : 54}
            heatmapKey={heatmapKey}
          />

          {/* Interactive Network Topology Diagram */}
          <NetworkDiagram
            state={mlp}
            selected={selectedNeuron}
            onSelectNeuron={setSelectedNeuron}
          />

          {/* Canvas mode toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5">
              <button
                type="button"
                onClick={() => setMode("probe")}
                className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                  mode === "probe" ? "bg-surface text-ink shadow-xs" : "text-ink-secondary hover:text-ink"
                }`}
              >
                Sonda
              </button>
              <button
                type="button"
                onClick={() => setMode("add-0")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                  mode === "add-0" ? "bg-surface text-data-a shadow-xs" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <PlusCircle className="h-3 w-3 text-data-a" />
                Clase A
              </button>
              <button
                type="button"
                onClick={() => setMode("add-1")}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition-colors ${
                  mode === "add-1" ? "bg-surface text-data-b shadow-xs" : "text-ink-secondary hover:text-ink"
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
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-2 py-1 text-[11px] text-ink-secondary hover:text-data-err"
              >
                <Eraser className="h-3 w-3" />
                Limpiar ({customPoints.length})
              </button>
            )}
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          {/* Training playback */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Entrenamiento
              </h2>
              <span className="font-mono-tabular text-xs font-semibold text-data-ok">
                Exactitud {(metrics.accuracy * 100).toFixed(1)}%
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-ink px-4 py-2 text-xs font-medium text-white hover:bg-ink/90 active:scale-[0.98] transition-transform"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pausar" : "Entrenar"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setMlp((prev) => trainMlpEpochs(prev, points, lr, l2, 10));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>+10 épocas</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const ns = weightSeed + 5;
                  setWeightSeed(ns);
                  resetNetwork(hiddenLayers, activation, ns);
                }}
                title="Reiniciar pesos aleatorios"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-canvas px-2.5 py-2 text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Loss (BCE)</span>
                <span className="font-mono-tabular text-lg font-semibold text-data-err">
                  {lastLoss !== undefined ? lastLoss.toFixed(3) : "—"}
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Épocas</span>
                <span className="font-mono-tabular text-lg font-semibold text-ink">
                  {mlp.epoch}
                </span>
              </div>
            </div>
          </div>

          {/* Architecture controls */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Capas ocultas ({hiddenLayers.length})
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={removeLayer}
                  disabled={hiddenLayers.length === 0}
                  aria-label="Quitar capa oculta"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-canvas text-ink-secondary hover:text-ink disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={addLayer}
                  disabled={hiddenLayers.length >= 3}
                  aria-label="Añadir capa oculta"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-line bg-canvas text-ink-secondary hover:text-ink disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {hiddenLayers.length === 0 ? (
              <p className="rounded-lg border border-line bg-canvas px-3 py-2 text-xs text-ink-muted">
                0 capas ocultas = <strong>Perceptrón lineal</strong> (solo rectas).
              </p>
            ) : (
              <div className="space-y-2">
                {hiddenLayers.map((count, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs"
                  >
                    <span className="text-ink-secondary">Capa oculta {idx + 1}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateNeuronCount(idx, -1)}
                        className="h-6 w-6 rounded border border-line bg-surface flex items-center justify-center hover:bg-subtle"
                        aria-label={`Quitar neurona en capa ${idx + 1}`}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="font-mono-tabular font-semibold text-ink w-14 text-center">
                        {count} neur.
                      </span>
                      <button
                        type="button"
                        onClick={() => updateNeuronCount(idx, 1)}
                        className="h-6 w-6 rounded border border-line bg-surface flex items-center justify-center hover:bg-subtle"
                        aria-label={`Añadir neurona en capa ${idx + 1}`}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Activation selector */}
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-ink">Activación</p>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                {ACTIVATIONS.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => {
                      setActivation(act.id);
                      resetNetwork(hiddenLayers, act.id, weightSeed);
                    }}
                    className={`rounded-md py-1.5 font-medium transition-colors ${
                      activation === act.id
                        ? "bg-surface text-ink shadow-xs"
                        : "text-ink-secondary hover:text-ink"
                    }`}
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-1.5">
              <span className="flex justify-between text-xs">
                <span className="font-medium text-ink">Tasa de aprendizaje (α)</span>
                <span className="font-mono-tabular font-semibold text-data-a">
                  {lr.toFixed(3)}
                </span>
              </span>
              <input
                type="range"
                min={0.005}
                max={0.12}
                step={0.005}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex justify-between text-xs">
                <span className="font-medium text-ink">Regularización L2</span>
                <span className="font-mono-tabular font-semibold text-data-b">
                  {l2.toFixed(4)}
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={0.02}
                step={0.0005}
                value={l2}
                onChange={(e) => setL2(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>
          </div>

          {/* Loss curve */}
          <div className="rounded-2xl border border-line bg-surface p-5">
            <MetricCurve
              title="Pérdida Binary Cross-Entropy"
              xLabel="Época"
              yLabel="Loss"
              series={[
                {
                  id: "bce",
                  label: "Loss",
                  color: "#DC2626",
                  values: mlp.losses,
                },
              ]}
              emptyMessage="Pulsa Entrenar o +10 épocas para ver la curva."
            />
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Propagación hacia adelante</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center space-y-2">
              <MathFormula
                latex="\mathbf{a}^{(l)} = \phi\!\left({\color{#2563EB}W}^{(l)} \mathbf{a}^{(l-1)} + \mathbf{b}^{(l)}\right)"
                display
              />
              <MathFormula
                latex="\mathcal{L} = -\frac{1}{n}\sum \left[y_i \log \hat{y}_i + (1-y_i)\log(1-\hat{y}_i)\right] + \frac{{\color{#D97706}\lambda}}{2}\sum w^2"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Backpropagation (regla de la cadena)</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Calculamos cuánto contribuyó cada peso al error final propagando el gradiente
              capa por capa hacia atrás, y actualizamos con Adam:
            </p>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\delta^{(l)} = \left((W^{(l+1)})^\top \delta^{(l+1)}\right) \odot \phi'(z^{(l)})"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
