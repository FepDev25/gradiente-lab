"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  ACTION_ARROWS,
  createEmptyQTable,
  createGrid,
  getBestAction,
  getMaxQ,
  GRID_MAPS,
  runQEpisode,
  type Grid,
  type GridMapId,
  type QTable,
} from "@/lib/ml/rl";

type EditMode = "inspect" | "wall" | "trap";

function cellHeatColor(maxQ: number): string {
  if (Math.abs(maxQ) < 0.05) return "#FFFFFF";
  if (maxQ > 0) {
    const t = Math.min(1, maxQ / 10);
    const r = Math.round(255 + (5 - 255) * t * 0.35);
    const g = Math.round(255 + (150 - 255) * t * 0.35);
    const b = Math.round(255 + (105 - 255) * t * 0.35);
    return `rgb(${r},${g},${b})`;
  }
  const t = Math.min(1, Math.abs(maxQ) / 10);
  const r = Math.round(255 + (220 - 255) * t * 0.3);
  const g = Math.round(255 + (38 - 255) * t * 0.3);
  const b = Math.round(255 + (38 - 255) * t * 0.3);
  return `rgb(${r},${g},${b})`;
}

export default function QLearningLabPage() {
  const [mapId, setMapId] = useState<GridMapId>("classic");
  const [grid, setGrid] = useState<Grid>(() => createGrid("classic"));
  const [qTable, setQTable] = useState<QTable>(() => createEmptyQTable());
  const [episodes, setEpisodes] = useState(0);
  const [rewards, setRewards] = useState<number[]>([]);
  const [lastPath, setLastPath] = useState<Array<[number, number]>>([]);
  const [wins, setWins] = useState(0);

  // RL Hyperparameters
  const [alpha, setAlpha] = useState(0.35);
  const [gamma, setGamma] = useState(0.92);
  const [epsilon, setEpsilon] = useState(0.25);
  const [playing, setPlaying] = useState(false);

  const [editMode, setEditMode] = useState<EditMode>("inspect");
  const [selectedCell, setSelectedCell] = useState<[number, number]>([5, 0]);
  const seedRef = useRef(101);

  const resetTraining = useCallback((nextGrid?: Grid) => {
    setPlaying(false);
    if (nextGrid) setGrid(nextGrid);
    setQTable(createEmptyQTable());
    setEpisodes(0);
    setRewards([]);
    setLastPath([]);
    setWins(0);
  }, []);

  const trainBatch = useCallback(
    (count: number) => {
      let currentQ = qTable;
      const batchRewards: number[] = [];
      let batchWins = 0;
      let latestPath: Array<[number, number]> = lastPath;

      for (let i = 0; i < count; i++) {
        seedRef.current += 37;
        const res = runQEpisode(
          grid,
          currentQ,
          { alpha, gamma, epsilon },
          seedRef.current
        );
        currentQ = res.qTable;
        batchRewards.push(res.totalReward);
        if (res.reachedGoal) batchWins++;
        latestPath = res.path;
      }

      setQTable(currentQ);
      setEpisodes((e) => e + count);
      setWins((w) => w + batchWins);
      setLastPath(latestPath);
      setRewards((prev) => {
        const merged = [...prev, ...batchRewards];
        return merged.slice(-180);
      });
    },
    [qTable, grid, alpha, gamma, epsilon, lastPath]
  );

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      trainBatch(4);
    }, 180);
    return () => window.clearInterval(id);
  }, [playing, trainBatch]);

  const handleCellClick = (r: number, c: number) => {
    const cur = grid[r][c];
    if (editMode === "inspect" || cur === "start" || cur === "goal") {
      setSelectedCell([r, c]);
      return;
    }
    const targetType = editMode === "wall" ? "wall" : "trap";
    const nextGrid = grid.map((row, ri) =>
      ri === r
        ? row.map((cell, ci) =>
            ci === c ? (cell === targetType ? "empty" : targetType) : cell
          )
        : row
    );
    setGrid(nextGrid);
    setSelectedCell([r, c]);
  };

  const pathSet = new Set(lastPath.map(([r, c]) => `${r}-${c}`));
  const inspectedQs = qTable[selectedCell[0]]?.[selectedCell[1]] ?? [0, 0, 0, 0];
  const inspectedBest = getBestAction(inspectedQs);

  const challenges: GuidedChallenge[] = [
    {
      id: "classic-100",
      title: "1. Entrena 100 episodios",
      description:
        "Observa cómo los valores Q se propagan desde la meta verde hacia el punto de partida.",
      observation:
        "Cada celda aprende el valor esperado futuro de elegir ↑ → ↓ ←. El sombreado verde y las flechas trazan la ruta más corta sorteando muros y trampas.",
      apply: () => {
        const g = createGrid("classic");
        setMapId("classic");
        setGrid(g);
        setAlpha(0.35);
        setGamma(0.92);
        setEpsilon(0.2);
        let q = createEmptyQTable();
        const rews: number[] = [];
        let w = 0;
        let lp: Array<[number, number]> = [];
        for (let i = 0; i < 100; i++) {
          seedRef.current += 37;
          const res = runQEpisode(g, q, { alpha: 0.35, gamma: 0.92, epsilon: 0.2 }, seedRef.current);
          q = res.qTable;
          rews.push(res.totalReward);
          if (res.reachedGoal) w++;
          lp = res.path;
        }
        setPlaying(false);
        setQTable(q);
        setEpisodes(100);
        setWins(w);
        setRewards(rews);
        setLastPath(lp);
      },
    },
    {
      id: "myopic-gamma",
      title: "2. Agente miope (γ = 0.20)",
      description:
        "Baja el factor de descuento γ para ver por qué deja de valorar la meta lejana.",
      observation:
        "Con γ pequeño la recompensa +10 se atenúa casi por completo a pocos pasos de distancia, dejando al agente sin guía clara lejos de la meta.",
      apply: () => {
        const g = createGrid("classic");
        setMapId("classic");
        setGrid(g);
        setAlpha(0.35);
        setGamma(0.2);
        setEpsilon(0.3);
        resetTraining(g);
        setPlaying(true);
      },
    },
    {
      id: "cliff-explore",
      title: "3. Acantilado con exploración alta",
      description:
        "En Acantilado, una tasa ε = 0.40 hace caer al agente repetidamente en la fila roja.",
      observation:
        "Q-Learning aprende la política óptima junto al borde, pero mantener ε muy alta durante la ejecución castiga la recompensa acumulada por explorar hacia las trampas.",
      apply: () => {
        const g = createGrid("cliff");
        setMapId("cliff");
        setGrid(g);
        setAlpha(0.4);
        setGamma(0.95);
        setEpsilon(0.4);
        resetTraining(g);
        setPlaying(true);
      },
    },
  ];

  const successRate = episodes > 0 ? (wins / episodes) * 100 : 0;

  return (
    <LabLayout
      moduleLabel="Módulo 8 · Aprendizaje por Refuerzo"
      title="Q-Learning (Gridworld)"
      difficulty="Intermedio"
      conceptIds={["exploracion-explotacion", "politica-recompensa-gamma", "learning-rate", "parametro-hiperparametro"]}
      intuition={
        <p>
          En aprendizaje por refuerzo no hay etiquetas: un agente prueba acciones, recibe
          premios (+10 meta) o castigos (−10 trampa, −0.4 por paso) y actualiza una tabla{" "}
          <strong>Q(estado, acción)</strong>. Ajusta la <ConceptTerm id="exploracion-explotacion">exploración (ε)</ConceptTerm>, el{" "}
          <ConceptTerm id="politica-recompensa-gamma">descuento futuro (γ)</ConceptTerm> o edita muros y trampas en vivo para ver adaptarse la política óptima.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-4">
          {/* Map presets */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de mapa">
              {GRID_MAPS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMapId(m.id);
                    resetTraining(createGrid(m.id));
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    mapId === m.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <span className="font-mono-tabular text-[11px] text-ink-muted">
              Episodios: {episodes}
            </span>
          </div>

          {/* 6x6 Interactive Gridworld */}
          <div
            className="grid gap-1.5 rounded-xl border border-line bg-canvas p-2.5 aspect-square max-w-[460px] mx-auto"
            style={{ gridTemplateColumns: "repeat(6, minmax(0, 1fr))" }}
            role="grid"
            aria-label="Tablero Gridworld 6x6 de Q-Learning"
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                const qs = qTable[r][c];
                const maxQ = getMaxQ(qs);
                const best = getBestAction(qs);
                const onPath = pathSet.has(`${r}-${c}`);
                const isSelected = selectedCell[0] === r && selectedCell[1] === c;
                const hasLearned = qs.some((v) => Math.abs(v) > 0.05);

                let bg = cellHeatColor(maxQ);
                if (cell === "wall") bg = "#1F2937";
                else if (cell === "goal") bg = "#D1FAE5";
                else if (cell === "trap") bg = "#FEE2E2";

                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => handleCellClick(r, c)}
                    style={{ backgroundColor: bg }}
                    className={`relative flex flex-col items-center justify-center rounded-lg border text-xs transition-transform active:scale-[0.96] ${
                      isSelected
                        ? "border-data-a ring-2 ring-data-a/30"
                        : onPath && cell === "empty"
                          ? "border-data-b/70"
                          : "border-line"
                    }`}
                  >
                    {cell === "start" && (
                      <span className="font-mono-tabular text-[10px] font-bold text-data-a">
                        Inicio
                      </span>
                    )}
                    {cell === "goal" && (
                      <span className="font-mono-tabular text-xs font-bold text-data-ok">
                        +10
                      </span>
                    )}
                    {cell === "trap" && (
                      <span className="font-mono-tabular text-xs font-bold text-data-err">
                        −10
                      </span>
                    )}
                    {cell === "empty" && hasLearned && (
                      <>
                        <span className="text-base leading-none text-ink font-semibold">
                          {ACTION_ARROWS[best]}
                        </span>
                        <span className="font-mono-tabular text-[9px] text-ink-secondary mt-0.5">
                          {maxQ.toFixed(1)}
                        </span>
                      </>
                    )}
                    {cell === "start" && hasLearned && (
                      <span className="font-mono-tabular text-[10px] text-ink-secondary">
                        {ACTION_ARROWS[best]} {maxQ.toFixed(1)}
                      </span>
                    )}
                    {onPath && cell !== "wall" && (
                      <span
                        className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-data-b"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Playback + edit mode toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 font-medium text-white hover:bg-ink/90"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pausar" : "Entrenar"}</span>
              </button>
              <button
                type="button"
                onClick={() => trainBatch(1)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-ink-secondary hover:text-ink"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>+1 ep.</span>
              </button>
              <button
                type="button"
                onClick={() => trainBatch(50)}
                className="rounded-lg border border-line bg-canvas px-2.5 py-1.5 font-medium text-ink hover:bg-subtle"
              >
                +50 ep.
              </button>
              <button
                type="button"
                onClick={() => resetTraining()}
                title="Reiniciar tabla Q"
                className="inline-flex items-center justify-center rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-ink-secondary hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5">
              {(
                [
                  { id: "inspect", label: "Ver Q" },
                  { id: "wall", label: "Muro" },
                  { id: "trap", label: "Trampa" },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setEditMode(m.id)}
                  className={`rounded-md px-2 py-1 font-medium ${
                    editMode === m.id ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Hiperparámetros RL
            </h2>

            <label className="block space-y-1.5">
              <span className="flex justify-between text-xs">
                <span className="font-medium text-ink">Tasa de aprendizaje (α)</span>
                <span className="font-mono-tabular font-semibold text-data-a">
                  {alpha.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.05}
                max={0.9}
                step={0.05}
                value={alpha}
                onChange={(e) => setAlpha(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex justify-between text-xs">
                <span className="font-medium text-ink">Factor de descuento (γ)</span>
                <span className="font-mono-tabular font-semibold text-data-ok">
                  {gamma.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.1}
                max={0.99}
                step={0.01}
                value={gamma}
                onChange={(e) => setGamma(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#059669" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="flex justify-between text-xs">
                <span className="font-medium text-ink">Exploración (ε-greedy)</span>
                <span className="font-mono-tabular font-semibold text-data-b">
                  {(epsilon * 100).toFixed(0)}%
                </span>
              </span>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.05}
                value={epsilon}
                onChange={(e) => setEpsilon(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Episodios con meta</span>
                <span className="font-mono-tabular text-xl font-semibold text-data-ok">
                  {successRate.toFixed(0)}%
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[10px] text-ink-muted">Última recompensa</span>
                <span className="font-mono-tabular text-xl font-semibold text-ink">
                  {rewards.length > 0 ? rewards[rewards.length - 1].toFixed(1) : "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Inspected cell Q-values */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Valores Q en ({selectedCell[0]}, {selectedCell[1]})
              </h2>
              <span className="text-[11px] text-ink-muted">4 acciones</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center text-xs">
              {ACTION_ARROWS.map((arrow, a) => {
                const isBest = a === inspectedBest;
                return (
                  <div
                    key={arrow}
                    className={`rounded-lg border px-2 py-2 ${
                      isBest
                        ? "border-data-ok/40 bg-data-ok/10 text-data-ok"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    <span className="block text-sm font-bold">{arrow}</span>
                    <span className="font-mono-tabular text-[11px]">
                      {inspectedQs[a].toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5">
            <MetricCurve
              title="Recompensa por episodio"
              xLabel="Episodio"
              yLabel="R"
              series={[
                {
                  id: "reward",
                  label: "Recompensa",
                  color: "#059669",
                  values: rewards,
                },
              ]}
              emptyMessage="Pulsa Entrenar o +50 ep. para ver la curva."
            />
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Ecuación de actualización Q-Learning</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="Q(s,a) \leftarrow Q(s,a) + {\color{#2563EB}\alpha}\!\left[r + {\color{#059669}\gamma}\max_{a'} Q(s',a') - Q(s,a)\right]"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Exploración vs. explotación</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Con probabilidad <strong className="text-data-b">ε</strong> el agente elige una
              acción al azar para descubrir rutas mejores; con probabilidad{" "}
              <span className="font-mono-tabular text-ink">1 − ε</span> aprovecha la mejor
              acción conocida según su tabla Q. El término{" "}
              <ConceptTerm id="learning-rate">α</ConceptTerm> controla qué tanto pesan las
              nuevas experiencias sobre las antiguas.
            </p>
          </div>
        </div>
      }
    />
  );
}
