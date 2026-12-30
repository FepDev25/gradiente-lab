"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eraser, Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  assignClusters,
  CLUSTER_COLORS,
  computeElbowCurve,
  computeInertia,
  generateKmeansData,
  initCentroids,
  KMEANS_DATASETS,
  updateCentroids,
  type Centroid,
  type InitMethod,
  type KmeansDatasetId,
  type Point2D,
} from "@/lib/ml/kmeans";

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

export default function KmeansLabPage() {
  const [datasetId, setDatasetId] = useState<KmeansDatasetId>("blobs");
  const [dataSeed, setDataSeed] = useState(21);
  const [initSeed, setInitSeed] = useState(55);
  const [customPoints, setCustomPoints] = useState<Point2D[]>([]);

  // Hyperparameters
  const [k, setK] = useState(4);
  const [initMethod, setInitMethod] = useState<InitMethod>("kmeans++");

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateKmeansData(datasetId, dataSeed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, dataSeed, customPoints]);

  const [centroids, setCentroids] = useState<Centroid[]>(() =>
    initCentroids(generateKmeansData("blobs", 21), 4, "kmeans++", 55)
  );
  const [assignments, setAssignments] = useState<number[]>(() =>
    generateKmeansData("blobs", 21).map(() => -1)
  );
  const [nextPhase, setNextPhase] = useState<"assign" | "update">("assign");
  const [iteration, setIteration] = useState(0);
  const [converged, setConverged] = useState(false);
  const [playing, setPlaying] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const resetClustering = useCallback(
    (pts: Point2D[], nextK: number, method: InitMethod, seed: number) => {
      setPlaying(false);
      setCentroids(initCentroids(pts, nextK, method, seed));
      setAssignments(pts.map(() => -1));
      setNextPhase("assign");
      setIteration(0);
      setConverged(false);
    },
    []
  );

  const stepPhase = useCallback(() => {
    if (points.length === 0 || centroids.length === 0 || converged) {
      setPlaying(false);
      return;
    }
    if (nextPhase === "assign") {
      const nextA = assignClusters(points, centroids);
      setAssignments(nextA);
      setNextPhase("update");
    } else {
      const { next, maxShift } = updateCentroids(points, assignments, centroids);
      setCentroids(next);
      setIteration((it) => it + 1);
      if (maxShift < 1e-3) {
        setConverged(true);
        setPlaying(false);
      } else {
        setNextPhase("assign");
      }
    }
  }, [points, centroids, converged, nextPhase, assignments]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(stepPhase, 580);
    return () => window.clearInterval(id);
  }, [playing, stepPhase]);

  const inertia = useMemo(() => {
    const activeA = assignments.every((a) => a === -1)
      ? assignClusters(points, centroids)
      : assignments;
    return computeInertia(points, activeA, centroids);
  }, [points, assignments, centroids]);

  const elbowValues = useMemo(() => computeElbowCurve(points, 7), [points]);
  const elbowKs = useMemo(
    () => Array.from({ length: elbowValues.length }, (_, i) => i + 1),
    [elbowValues.length]
  );

  // Paint Voronoi regions + points + centroid trails
  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = Math.max(220, Math.floor(container.clientWidth));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Background Voronoi tint
    if (centroids.length > 0 && assignments.some((a) => a >= 0)) {
      const res = 76;
      const off = document.createElement("canvas");
      off.width = res;
      off.height = res;
      const octx = off.getContext("2d");
      if (octx) {
        const img = octx.createImageData(res, res);
        const rgbPalette = CLUSTER_COLORS.map(hexToRgb);
        for (let gy = 0; gy < res; gy++) {
          const y = 1 - ((gy + 0.5) / res) * 2;
          for (let gx = 0; gx < res; gx++) {
            const x = ((gx + 0.5) / res) * 2 - 1;
            let best = 0;
            let bestD2 = Infinity;
            let secondD2 = Infinity;
            for (let ck = 0; ck < centroids.length; ck++) {
              const d2 = (x - centroids[ck].x) ** 2 + (y - centroids[ck].y) ** 2;
              if (d2 < bestD2) {
                secondD2 = bestD2;
                bestD2 = d2;
                best = ck;
              } else if (d2 < secondD2) {
                secondD2 = d2;
              }
            }
            const [cr, cg, cb] = rgbPalette[best % rgbPalette.length];
            const idx = (gy * res + gx) * 4;
            const edge = Math.abs(Math.sqrt(secondD2) - Math.sqrt(bestD2)) < 0.022;
            const alpha = 0.12;
            let r = 247 + (cr - 247) * alpha;
            let g = 248 + (cg - 248) * alpha;
            let b = 250 + (cb - 250) * alpha;
            if (edge) {
              r = r * 0.78 + 17 * 0.22;
              g = g * 0.78 + 24 * 0.22;
              b = b * 0.78 + 39 * 0.22;
            }
            img.data[idx] = Math.round(r);
            img.data[idx + 1] = Math.round(g);
            img.data[idx + 2] = Math.round(b);
            img.data[idx + 3] = 255;
          }
        }
        octx.putImageData(img, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(off, 0, 0, size, size);
      }
    } else {
      ctx.fillStyle = "#F7F8FA";
      ctx.fillRect(0, 0, size, size);
    }

    const toPx = (x: number, y: number) => ({
      x: ((x + 1) / 2) * size,
      y: ((1 - y) / 2) * size,
    });

    // Subtle grid
    ctx.strokeStyle = "rgba(17, 24, 39, 0.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      const p = (i / 8) * size;
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Points
    points.forEach((p, i) => {
      const pos = toPx(p.x, p.y);
      const cid = assignments[i];
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 4.8, 0, Math.PI * 2);
      ctx.fillStyle = cid >= 0 ? CLUSTER_COLORS[cid % CLUSTER_COLORS.length] : "#6B7280";
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
    });

    if (points.length === 0) {
      ctx.fillStyle = "#6B7280";
      ctx.font = "500 13px 'IBM Plex Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Haz clic para colocar puntos sin etiqueta", size / 2, size / 2);
    }

    // Centroid trails
    centroids.forEach((c, cid) => {
      const color = CLUSTER_COLORS[cid % CLUSTER_COLORS.length];
      if (c.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        c.trail.forEach((t, idx) => {
          const tp = toPx(t.x, t.y);
          if (idx === 0) ctx.moveTo(tp.x, tp.y);
          else ctx.lineTo(tp.x, tp.y);
        });
        ctx.stroke();
        ctx.setLineDash([]);
        // Origin dot
        const startPt = toPx(c.trail[0].x, c.trail[0].y);
        ctx.beginPath();
        ctx.arc(startPt.x, startPt.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = "#FFFFFF";
        ctx.fill();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // Centroid marker (distinctive crisp cross inside ring)
      const cp = toPx(c.x, c.y);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, 9.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = "#111827";
      ctx.stroke();

      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cp.x - 4, cp.y);
      ctx.lineTo(cp.x + 4, cp.y);
      ctx.moveTo(cp.x, cp.y - 4);
      ctx.lineTo(cp.x, cp.y + 4);
      ctx.stroke();
    });
  }, [points, centroids, assignments]);

  useEffect(() => {
    paint();
  }, [paint]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(container);
    return () => ro.disconnect();
  }, [paint]);

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(-0.95, Math.min(0.95, ((e.clientX - rect.left) / rect.width) * 2 - 1));
    const y = Math.max(-0.95, Math.min(0.95, 1 - ((e.clientY - rect.top) / rect.height) * 2));
    const nextPt = { x, y };
    setCustomPoints((prev) => [...prev, nextPt]);
    setAssignments((prev) => [...prev, -1]);
    setConverged(false);
    setNextPhase("assign");
  };

  const handleSelectDataset = (id: KmeansDatasetId) => {
    setDatasetId(id);
    setCustomPoints([]);
    const nextPts = generateKmeansData(id, dataSeed);
    resetClustering(nextPts, k, initMethod, initSeed);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "elbow-4",
      title: "1. Encuentra el codo en 4 grupos",
      description:
        "Observa cómo cae la inercia de K = 1 a K = 4 y se aplana después.",
      observation:
        "En la gráfica inferior (Método del Codo), el quiebre brusco ocurre exactamente en K = 4. Añadir más centroides solo subdivide grupos ya compactos.",
      apply: () => {
        const pts = generateKmeansData("blobs", 21);
        setDatasetId("blobs");
        setCustomPoints([]);
        setK(4);
        setInitMethod("kmeans++");
        resetClustering(pts, 4, "kmeans++", 55);
        setPlaying(true);
      },
    },
    {
      id: "break-rings",
      title: "2. Rompe K-Means con anillos",
      description:
        "Ejecuta K = 2 sobre dos anillos concéntricos para ver el límite de Voronoi.",
      observation:
        "K-Means solo sabe dividir el plano mediante celdas rectas (Voronoi) según distancia al centroide. Termina cortando ambos anillos por la mitad en lugar de separarlos.",
      apply: () => {
        const pts = generateKmeansData("rings", 21);
        setDatasetId("rings");
        setCustomPoints([]);
        setK(2);
        setInitMethod("kmeans++");
        resetClustering(pts, 2, "kmeans++", 55);
        setPlaying(true);
      },
    },
    {
      id: "random-vs-pp",
      title: "3. Inicialización aleatoria vs. ++",
      description:
        "Prueba una semilla aleatoria desafortunada en 4 grupos y mira el recorrido extra.",
      observation:
        "Cuando dos centroides arrancan demasiado cerca, les cuesta más iteraciones repartirse (o se quedan atrapados en una partición subóptima). K-Means++ los separa desde el inicio.",
      apply: () => {
        const pts = generateKmeansData("blobs", 21);
        setDatasetId("blobs");
        setCustomPoints([]);
        setK(4);
        setInitMethod("random");
        setInitSeed(13);
        resetClustering(pts, 4, "random", 13);
        setPlaying(true);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 5 · No Supervisado"
      title="K-Means y K-Means++"
      difficulty="Básico"
      conceptIds={[
        "distancia-euclidiana",
        "normalizacion",
        "inercia-silueta",
        "parametro-hiperparametro",
        "minimo-local-global",
      ]}
      intuition={
        <p>
          Aquí no hay etiquetas: el algoritmo descubre grupos por sí solo alternando dos
          pasos muy simples. Primero <strong>asigna</strong> cada punto al centroide más
          cercano (según <ConceptTerm id="distancia-euclidiana">distancia Euclidiana</ConceptTerm>);
          después <strong>mueve</strong> cada centroide al promedio de sus puntos. Repite
          hasta que dejan de desplazarse.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          {/* Dataset selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {KMEANS_DATASETS.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => handleSelectDataset(ds.id)}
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
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => {
                  const nextSeed = dataSeed + 19;
                  setDataSeed(nextSeed);
                  setCustomPoints([]);
                  resetClustering(generateKmeansData(datasetId, nextSeed), k, initMethod, initSeed);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Nueva muestra</span>
              </button>
            )}
          </div>

          <div
            ref={containerRef}
            className="relative w-full aspect-square overflow-hidden rounded-xl border border-line bg-canvas"
          >
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="block h-full w-full cursor-cell touch-none"
              aria-label="Lienzo interactivo de K-Means con centroides y regiones de Voronoi"
            />
          </div>

          {/* Step-by-step controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (converged) resetClustering(points, k, initMethod, initSeed + 5);
                  setPlaying((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 text-xs font-medium text-white hover:bg-ink/90 active:scale-[0.98] transition-transform"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pausar" : "Ejecutar"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  stepPhase();
                }}
                disabled={converged}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-subtle disabled:opacity-45"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>
                  {converged
                    ? "Convergió"
                    : nextPhase === "assign"
                      ? "Asignar puntos"
                      : "Mover centroides"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const ns = initSeed + 7;
                  setInitSeed(ns);
                  resetClustering(points, k, initMethod, ns);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Re-sembrar</span>
              </button>
            </div>

            {customPoints.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setCustomPoints([]);
                  const base = generateKmeansData(datasetId, dataSeed);
                  resetClustering(base, k, initMethod, initSeed);
                }}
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
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Configuración
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  converged
                    ? "bg-data-ok/15 text-data-ok"
                    : "bg-subtle text-ink-secondary"
                }`}
              >
                {converged ? "Convergió" : `Iteración ${iteration}`}
              </span>
            </div>

            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Número de clústeres (K)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  K = {k}
                </span>
              </span>
              <input
                type="range"
                min={2}
                max={6}
                step={1}
                value={k}
                onChange={(e) => {
                  const nk = Number(e.target.value);
                  setK(nk);
                  resetClustering(points, nk, initMethod, initSeed);
                }}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Inicialización de centroides</p>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setInitMethod("kmeans++");
                    resetClustering(points, k, "kmeans++", initSeed);
                  }}
                  className={`rounded-md py-2 font-medium transition-colors ${
                    initMethod === "kmeans++"
                      ? "bg-surface text-ink shadow-xs"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  K-Means++
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInitMethod("random");
                    resetClustering(points, k, "random", initSeed);
                  }}
                  className={`rounded-md py-2 font-medium transition-colors ${
                    initMethod === "random"
                      ? "bg-surface text-ink shadow-xs"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  Aleatoria
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4">
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[11px] text-ink-muted">Inercia (SSE)</span>
                <span className="font-mono-tabular text-lg font-semibold text-ink">
                  {inertia.toFixed(2)}
                </span>
              </div>
              <div className="rounded-lg border border-line bg-canvas px-3 py-2">
                <span className="block text-[11px] text-ink-muted">Puntos totales</span>
                <span className="font-mono-tabular text-lg font-semibold text-ink">
                  {points.length}
                </span>
              </div>
            </div>
          </div>

          {/* Elbow Method */}
          <div className="rounded-2xl border border-line bg-surface p-5">
            <MetricCurve
              title="Método del Codo (Inercia vs. K)"
              xLabel="K"
              yLabel="SSE"
              xValues={elbowKs}
              highlightX={k}
              series={[
                {
                  id: "elbow",
                  label: "Inercia",
                  color: "#111827",
                  values: elbowValues,
                },
              ]}
              emptyMessage="Añade al menos 2 puntos para calcular la curva."
            />
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Objetivo: minimizar la inercia (WCSS)</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              K-Means minimiza la suma de distancias al cuadrado entre cada punto y su
              centroide asignado <span className="font-mono-tabular text-ink">μₖ</span>:
            </p>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="J = \sum_{k=1}^{{\color{#2563EB}K}} \sum_{x_i \in C_k} \| x_i - {\color{#D97706}\mu_k} \|^2"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Dos pasos alternados</h3>
            <ol className="space-y-2 text-sm text-ink-secondary list-decimal pl-5 leading-relaxed">
              <li>
                <strong>Asignación:</strong> cada punto elige el centroide con menor distancia
                Euclidiana.
              </li>
              <li>
                <strong>Actualización:</strong> cada centroide se recalcula como la media de los
                puntos que recibió.
              </li>
              <li>
                <strong>K-Means++:</strong> elige cada nuevo centroide con probabilidad proporcional
                a su distancia al cuadrado respecto a los ya elegidos.
              </li>
            </ol>
          </div>
        </div>
      }
    />
  );
}
