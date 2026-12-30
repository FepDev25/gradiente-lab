"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Eraser, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  CLUSTER_COLORS,
  generateKmeansData,
  KMEANS_DATASETS,
  type KmeansDatasetId,
  type Point2D,
} from "@/lib/ml/kmeans";
import { runDbscan } from "@/lib/ml/unsupervised";

export default function DbscanLabPage() {
  const [datasetId, setDatasetId] = useState<KmeansDatasetId>("rings");
  const [seed, setSeed] = useState(21);
  const [customPoints, setCustomPoints] = useState<Point2D[]>([]);

  // Hyperparameters
  const [eps, setEps] = useState(0.2);
  const [minPts, setMinPts] = useState(4);
  const [showCircles, setShowCircles] = useState(false);
  const [hoverCoord, setHoverCoord] = useState<Point2D | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const points = useMemo(() => {
    if (datasetId === "custom") return customPoints;
    const base = generateKmeansData(datasetId, seed);
    return customPoints.length > 0 ? [...base, ...customPoints] : base;
  }, [datasetId, seed, customPoints]);

  const result = useMemo(() => runDbscan(points, eps, minPts), [points, eps, minPts]);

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
    ctx.fillStyle = "#F7F8FA";
    ctx.fillRect(0, 0, size, size);

    const toPx = (x: number, y: number) => ({
      x: ((x + 1) / 2) * size,
      y: ((1 - y) / 2) * size,
    });
    const rPx = (eps / 2) * size;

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

    // Core epsilon circles
    if (showCircles) {
      ctx.save();
      points.forEach((pt, idx) => {
        if (result.roles[idx] !== "core") return;
        const pos = toPx(pt.x, pt.y);
        const cid = result.clusterIds[idx];
        const color = CLUSTER_COLORS[cid % CLUSTER_COLORS.length];
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, rPx, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.07;
        ctx.fill();
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
      ctx.restore();
    }

    // Cursor neighborhood ring
    if (hoverCoord) {
      const hp = toPx(hoverCoord.x, hoverCoord.y);
      ctx.save();
      ctx.beginPath();
      ctx.arc(hp.x, hp.y, rPx, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(17, 24, 39, 0.45)";
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.restore();
    }

    // Points
    points.forEach((pt, idx) => {
      const pos = toPx(pt.x, pt.y);
      const cid = result.clusterIds[idx];
      const role = result.roles[idx];

      if (role === "noise" || cid < 0) {
        // Gray X for noise/outliers
        ctx.strokeStyle = "#6B7280";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(pos.x - 4, pos.y - 4);
        ctx.lineTo(pos.x + 4, pos.y + 4);
        ctx.moveTo(pos.x + 4, pos.y - 4);
        ctx.lineTo(pos.x - 4, pos.y + 4);
        ctx.stroke();
        return;
      }

      const color = CLUSTER_COLORS[cid % CLUSTER_COLORS.length];
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, role === "core" ? 5.6 : 4.2, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = role === "core" ? 1 : 0.65;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
    });

    if (points.length === 0) {
      ctx.fillStyle = "#6B7280";
      ctx.font = "500 13px 'IBM Plex Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Haz clic en el lienzo para añadir puntos", size / 2, size / 2);
    }
  }, [points, result, eps, showCircles, hoverCoord]);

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

  const toCoords = (e: React.MouseEvent<HTMLCanvasElement>): Point2D | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(-0.95, Math.min(0.95, ((e.clientX - rect.left) / rect.width) * 2 - 1)),
      y: Math.max(-0.95, Math.min(0.95, 1 - ((e.clientY - rect.top) / rect.height) * 2)),
    };
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "solve-rings",
      title: "1. Separa Anillos (donde K-Means falló)",
      description:
        "Ajusta ε = 0.20 y minPts = 4 para seguir ambos anillos concéntricos sin mezclarlos.",
      observation:
        "DBSCAN no asume grupos redondos ni pide elegir K: encadena vecindades densas siguiendo la forma real de cada anillo.",
      apply: () => {
        setDatasetId("rings");
        setCustomPoints([]);
        setEps(0.2);
        setMinPts(4);
        setShowCircles(false);
      },
    },
    {
      id: "separate-moons",
      title: "2. Dos Lunas limpias",
      description:
        "Encuentra exactamente 2 clústeres siguiendo ambos arcos no convexos.",
      observation:
        "Con el radio ε adecuado los puntos de una luna se encadenan entre sí pero no alcanzan a saltar la brecha hacia la otra luna.",
      apply: () => {
        setDatasetId("moons");
        setCustomPoints([]);
        setEps(0.18);
        setMinPts(4);
        setShowCircles(true);
      },
    },
    {
      id: "detect-outliers",
      title: "3. Detecta ruido subiendo minPts",
      description:
        "Sube minPts en Tamaños distintos para aislar la nube dispersa como outliers (cruces grises).",
      observation:
        "Los dos grupos pequeños y compactos sobreviven intactos, mientras que los puntos dispersos no reúnen suficientes vecinos dentro de ε y se marcan como ruido.",
      apply: () => {
        setDatasetId("unequal");
        setCustomPoints([]);
        setEps(0.16);
        setMinPts(7);
        setShowCircles(false);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 5 · No Supervisado"
      title="DBSCAN (Clustering por Densidad)"
      difficulty="Intermedio"
      conceptIds={[
        "distancia-euclidiana",
        "outlier",
        "parametro-hiperparametro",
      ]}
      intuition={
        <p>
          En lugar de pedir cuántos grupos existen, DBSCAN define un grupo como una zona
          densa de puntos separados por espacios vacíos. Un punto es <strong>núcleo</strong>{" "}
          si tiene al menos <em>minPts</em> vecinos dentro de un círculo de radio{" "}
          <strong>ε</strong> (según <ConceptTerm id="distancia-euclidiana">distancia Euclidiana</ConceptTerm>);
          los que quedan aislados se etiquetan como <ConceptTerm id="outlier">ruido</ConceptTerm>{" "}
          (cruces grises).
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de dataset">
              {KMEANS_DATASETS.map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  onClick={() => {
                    setDatasetId(ds.id);
                    setCustomPoints([]);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    datasetId === ds.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {ds.label}
                </button>
              ))}
            </div>
            {datasetId !== "custom" && (
              <button
                type="button"
                onClick={() => setSeed((s) => s + 13)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-ink"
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
              onPointerMove={(e) => setHoverCoord(toCoords(e))}
              onPointerLeave={() => setHoverCoord(null)}
              onClick={(e) => {
                const c = toCoords(e);
                if (c) setCustomPoints((prev) => [...prev, c]);
              }}
              className="block h-full w-full cursor-cell touch-none"
              aria-label="Lienzo interactivo de DBSCAN con radios epsilon y puntos de ruido"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
            <span>Haz clic en el lienzo para añadir puntos o outliers.</span>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCircles}
                  onChange={(e) => setShowCircles(e.target.checked)}
                  className="accent-ink"
                />
                Mostrar radios ε
              </label>
              {customPoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCustomPoints([])}
                  className="inline-flex items-center gap-1 text-[11px] hover:text-data-err"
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
              Parámetros de densidad
            </h2>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Radio de vecindad (ε)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  ε = {eps.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.06}
                max={0.45}
                step={0.01}
                value={eps}
                onChange={(e) => setEps(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Mínimo de vecinos (minPts)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-b">
                  {minPts}
                </span>
              </span>
              <input
                type="range"
                min={2}
                max={12}
                step={1}
                value={minPts}
                onChange={(e) => setMinPts(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-5 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
              <span className="block text-[10px] text-ink-muted">Clústeres hallados</span>
              <span className="font-mono-tabular text-2xl font-semibold text-data-ok">
                {result.clusterCount}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-3 py-2.5">
              <span className="block text-[10px] text-ink-muted">Ruido (outliers)</span>
              <span className="font-mono-tabular text-2xl font-semibold text-ink-secondary">
                {result.noiseCount}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-3 py-2">
              <span className="block text-[10px] text-ink-muted">Puntos núcleo</span>
              <span className="font-mono-tabular text-base font-semibold text-ink">
                {result.coreCount}
              </span>
            </div>
            <div className="rounded-lg border border-line bg-canvas px-3 py-2">
              <span className="block text-[10px] text-ink-muted">Puntos borde</span>
              <span className="font-mono-tabular text-base font-semibold text-ink">
                {result.borderCount}
              </span>
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Condición de vecindad</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="|N_{{\color{#2563EB}\varepsilon}}(p)| = \left|\{q \in D : d(p,q) \le {\color{#2563EB}\varepsilon}\}\right| \ge {\color{#D97706}\text{minPts}}"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Tres tipos de punto</h3>
            <ul className="space-y-1.5 text-sm text-ink-secondary list-disc pl-5">
              <li><strong>Núcleo:</strong> cumple la condición y expande el clúster.</li>
              <li><strong>Borde:</strong> es alcanzable desde un núcleo, pero no tiene suficientes vecinos propios.</li>
              <li><strong>Ruido (×):</strong> no pertenece a ningún vecindario denso.</li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
