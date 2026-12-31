"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Play,
  RotateCcw,
  Route,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";

type ScenarioId = "frutas" | "correos" | "clima" | "dificil";
type Mode = "manual" | "ml";
type Label = 0 | 1; // 0 = Clase A (azul), 1 = Clase B (ámbar)

interface IntroPoint {
  id: number;
  x: number; // [0, 1]
  y: number; // [0, 1]
  label: Label;
  isExtra?: boolean;
}

interface ScenarioConfig {
  id: ScenarioId;
  tabLabel: string;
  xLabel: string;
  yLabel: string;
  classALabel: string;
  classBLabel: string;
  summary: string;
  points: IntroPoint[];
}

const SCENARIOS: ScenarioConfig[] = [
  {
    id: "frutas",
    tabLabel: "Frutas",
    xLabel: "Dulzor",
    yLabel: "Tamaño",
    classALabel: "Limón",
    classBLabel: "Manzana",
    summary: "Separa limones (menos dulces) de manzanas (más dulces y grandes).",
    points: [
      { id: 1, x: 0.16, y: 0.24, label: 0 },
      { id: 2, x: 0.22, y: 0.36, label: 0 },
      { id: 3, x: 0.28, y: 0.2, label: 0 },
      { id: 4, x: 0.33, y: 0.44, label: 0 },
      { id: 5, x: 0.18, y: 0.56, label: 0 },
      { id: 6, x: 0.39, y: 0.3, label: 0 },
      { id: 7, x: 0.25, y: 0.64, label: 0 },
      { id: 8, x: 0.42, y: 0.5, label: 0 },
      { id: 9, x: 0.6, y: 0.56, label: 1 },
      { id: 10, x: 0.68, y: 0.42, label: 1 },
      { id: 11, x: 0.72, y: 0.72, label: 1 },
      { id: 12, x: 0.8, y: 0.58, label: 1 },
      { id: 13, x: 0.64, y: 0.82, label: 1 },
      { id: 14, x: 0.84, y: 0.78, label: 1 },
      { id: 15, x: 0.56, y: 0.7, label: 1 },
      { id: 16, x: 0.76, y: 0.34, label: 1 },
    ],
  },
  {
    id: "correos",
    tabLabel: "Correos",
    xLabel: "Enlaces",
    yLabel: "Palabras urgentes",
    classALabel: "Normal",
    classBLabel: "Spam",
    summary: "Distingue correos normales de mensajes sospechosos con muchos enlaces.",
    points: [
      { id: 1, x: 0.14, y: 0.18, label: 0 },
      { id: 2, x: 0.2, y: 0.28, label: 0 },
      { id: 3, x: 0.31, y: 0.16, label: 0 },
      { id: 4, x: 0.4, y: 0.24, label: 0 },
      { id: 5, x: 0.26, y: 0.4, label: 0 },
      { id: 6, x: 0.46, y: 0.34, label: 0 },
      { id: 7, x: 0.18, y: 0.52, label: 0 },
      { id: 8, x: 0.35, y: 0.48, label: 0 },
      { id: 9, x: 0.58, y: 0.54, label: 1 },
      { id: 10, x: 0.65, y: 0.68, label: 1 },
      { id: 11, x: 0.74, y: 0.48, label: 1 },
      { id: 12, x: 0.82, y: 0.62, label: 1 },
      { id: 13, x: 0.68, y: 0.82, label: 1 },
      { id: 14, x: 0.86, y: 0.78, label: 1 },
      { id: 15, x: 0.52, y: 0.74, label: 1 },
      { id: 16, x: 0.78, y: 0.38, label: 1 },
    ],
  },
  {
    id: "clima",
    tabLabel: "Clima",
    xLabel: "Humedad",
    yLabel: "Viento",
    classALabel: "Soleado",
    classBLabel: "Lluvia",
    summary: "Estima si conviene llevar paraguas según humedad y viento.",
    points: [
      { id: 1, x: 0.18, y: 0.76, label: 0 },
      { id: 2, x: 0.28, y: 0.64, label: 0 },
      { id: 3, x: 0.36, y: 0.82, label: 0 },
      { id: 4, x: 0.24, y: 0.46, label: 0 },
      { id: 5, x: 0.44, y: 0.72, label: 0 },
      { id: 6, x: 0.52, y: 0.84, label: 0 },
      { id: 7, x: 0.34, y: 0.52, label: 0 },
      { id: 8, x: 0.16, y: 0.58, label: 0 },
      { id: 9, x: 0.62, y: 0.44, label: 1 },
      { id: 10, x: 0.72, y: 0.56, label: 1 },
      { id: 11, x: 0.56, y: 0.28, label: 1 },
      { id: 12, x: 0.78, y: 0.34, label: 1 },
      { id: 13, x: 0.68, y: 0.2, label: 1 },
      { id: 14, x: 0.84, y: 0.24, label: 1 },
      { id: 15, x: 0.48, y: 0.32, label: 1 },
      { id: 16, x: 0.82, y: 0.48, label: 1 },
    ],
  },
  {
    id: "dificil",
    tabLabel: "Mezcla difícil",
    xLabel: "Característica 1",
    yLabel: "Característica 2",
    classALabel: "Grupo interior",
    classBLabel: "Grupo exterior",
    summary: "Un anillo envuelve al centro: ninguna línea recta puede separarlo bien.",
    points: [
      { id: 1, x: 0.5, y: 0.5, label: 0 },
      { id: 2, x: 0.42, y: 0.54, label: 0 },
      { id: 3, x: 0.57, y: 0.46, label: 0 },
      { id: 4, x: 0.48, y: 0.39, label: 0 },
      { id: 5, x: 0.54, y: 0.6, label: 0 },
      { id: 6, x: 0.41, y: 0.43, label: 0 },
      { id: 7, x: 0.59, y: 0.56, label: 0 },
      { id: 8, x: 0.5, y: 0.66, label: 0 },
      { id: 9, x: 0.2, y: 0.5, label: 1 },
      { id: 10, x: 0.8, y: 0.5, label: 1 },
      { id: 11, x: 0.5, y: 0.16, label: 1 },
      { id: 12, x: 0.5, y: 0.86, label: 1 },
      { id: 13, x: 0.28, y: 0.26, label: 1 },
      { id: 14, x: 0.72, y: 0.24, label: 1 },
      { id: 15, x: 0.26, y: 0.76, label: 1 },
      { id: 16, x: 0.74, y: 0.76, label: 1 },
    ],
  },
];

interface Params {
  w1: number;
  w2: number;
  b: number;
}

const W = 560;
const H = 380;
const PAD_L = 56;
const PAD_R = 24;
const PAD_T = 24;
const PAD_B = 46;
const PLOT_W = W - PAD_L - PAD_R;
const PLOT_H = H - PAD_T - PAD_B;

function sigmoid(z: number) {
  const c = Math.max(-20, Math.min(20, z));
  return 1 / (1 + Math.exp(-c));
}

function predictScore(x: number, y: number, p: Params) {
  // Normalizamos [0, 1] -> [-1, 1] para que la pendiente y el aprendizaje sean estables
  const nx = x * 2 - 1;
  const ny = y * 2 - 1;
  return p.w1 * nx + p.w2 * ny + p.b;
}

function stepLogistic(points: IntroPoint[], p: Params, lr = 0.55): Params {
  if (points.length === 0) return p;
  let gw1 = 0;
  let gw2 = 0;
  let gb = 0;
  const n = points.length;
  for (const pt of points) {
    const nx = pt.x * 2 - 1;
    const ny = pt.y * 2 - 1;
    const prob = sigmoid(p.w1 * nx + p.w2 * ny + p.b);
    const err = prob - pt.label;
    gw1 += err * nx;
    gw2 += err * ny;
    gb += err;
  }
  return {
    w1: p.w1 - (lr * gw1) / n,
    w2: p.w2 - (lr * gw2) / n,
    b: p.b - (lr * gb) / n,
  };
}

function manualToParams(angleDeg: number, offset: number): Params {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    w1: Math.cos(rad) * 3.2,
    w2: Math.sin(rad) * 3.2,
    b: -offset * 3.2,
  };
}

function toPxX(x: number) {
  return PAD_L + x * PLOT_W;
}

function toPxY(y: number) {
  return PAD_T + (1 - y) * PLOT_H;
}

/**
 * Construye una rejilla fina de celdas coloreadas para mostrar las dos regiones
 * sin depender de casos degenerados de recorte de polígonos.
 */
const GRID_COLS = 28;
const GRID_ROWS = 20;

export default function IntroduccionLabPage() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("frutas");
  const [mode, setMode] = useState<Mode>("manual");
  const [brush, setBrush] = useState<Label>(0);
  const [extraPoints, setExtraPoints] = useState<IntroPoint[]>([]);
  const [angleDeg, setAngleDeg] = useState<number>(35);
  const [offset, setOffset] = useState<number>(0);
  const [mlParams, setMlParams] = useState<Params>({ w1: 0.4, w2: -0.6, b: 0.1 });
  const [steps, setSteps] = useState(0);
  const [training, setTraining] = useState(false);
  const [probe, setProbe] = useState<{ x: number; y: number } | null>(null);
  const nextIdRef = useRef(100);
  const timerRef = useRef<number | null>(null);

  const scenario = useMemo(
    () => SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0],
    [scenarioId]
  );

  const points = useMemo(
    () => [...scenario.points, ...extraPoints],
    [scenario.points, extraPoints]
  );

  const activeParams = useMemo(
    () => (mode === "manual" ? manualToParams(angleDeg, offset) : mlParams),
    [mode, angleDeg, offset, mlParams]
  );

  const stopTraining = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTraining(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  const stats = useMemo(() => {
    let correct = 0;
    let lossSum = 0;
    const classified = points.map((pt) => {
      const score = predictScore(pt.x, pt.y, activeParams);
      const prob = sigmoid(score);
      const pred: Label = prob >= 0.5 ? 1 : 0;
      const ok = pred === pt.label;
      if (ok) correct += 1;
      const pSafe = Math.max(1e-6, Math.min(1 - 1e-6, prob));
      lossSum += -(pt.label * Math.log(pSafe) + (1 - pt.label) * Math.log(1 - pSafe));
      return { ...pt, pred, ok, prob };
    });
    const total = points.length;
    return {
      classified,
      correct,
      errors: total - correct,
      total,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      loss: total > 0 ? lossSum / total : 0,
    };
  }, [points, activeParams]);

  const boundaryLine = useMemo(() => {
    const { w1, w2, b } = activeParams;
    const pts: { x: number; y: number }[] = [];
    const eps = 1e-5;
    if (Math.abs(w2) > eps) {
      for (const x of [0, 1]) {
        const nx = x * 2 - 1;
        const ny = -(w1 * nx + b) / w2;
        const y = (ny + 1) / 2;
        if (y >= 0 && y <= 1) pts.push({ x, y });
      }
    }
    if (Math.abs(w1) > eps) {
      for (const y of [0, 1]) {
        const ny = y * 2 - 1;
        const nx = -(w2 * ny + b) / w1;
        const x = (nx + 1) / 2;
        if (x > 0 && x < 1) pts.push({ x, y });
      }
    }
    if (pts.length < 2) return null;
    return { p1: pts[0], p2: pts[1] };
  }, [activeParams]);

  const switchScenario = (nextId: ScenarioId) => {
    stopTraining();
    setScenarioId(nextId);
    setExtraPoints([]);
    setMlParams({ w1: 0.4, w2: -0.6, b: 0.1 });
    setSteps(0);
    setAngleDeg(35);
    setOffset(0);
  };

  const trainInstant = (dataset: IntroPoint[] = points, iterations = 80) => {
    stopTraining();
    setMode("ml");
    let p: Params = { w1: 0.4, w2: -0.6, b: 0.1 };
    for (let i = 0; i < iterations; i++) {
      p = stepLogistic(dataset, p, 0.75);
    }
    setMlParams(p);
    setSteps(iterations);
  };

  const toggleStepTraining = () => {
    if (training) {
      stopTraining();
      return;
    }
    setMode("ml");
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      trainInstant(points, 80);
      return;
    }

    setTraining(true);
    let current = mlParams;
    let count = 0;
    timerRef.current = window.setInterval(() => {
      current = stepLogistic(points, current, 0.65);
      count += 1;
      setMlParams(current);
      setSteps((s) => s + 1);
      if (count >= 45) {
        stopTraining();
      }
    }, 55);
  };

  const handleCanvasClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    const x = (sx - PAD_L) / PLOT_W;
    const y = 1 - (sy - PAD_T) / PLOT_H;
    if (x < 0.02 || x > 0.98 || y < 0.02 || y > 0.98) return;
    nextIdRef.current += 1;
    setExtraPoints((prev) => [
      ...prev,
      { id: nextIdRef.current, x, y, label: brush, isExtra: true },
    ]);
  };

  const handleCanvasMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * W;
    const sy = ((e.clientY - rect.top) / rect.height) * H;
    const x = (sx - PAD_L) / PLOT_W;
    const y = 1 - (sy - PAD_T) / PLOT_H;
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      setProbe(null);
      return;
    }
    setProbe({ x, y });
  };

  const probeResult = useMemo(() => {
    if (!probe) return null;
    const probB = sigmoid(predictScore(probe.x, probe.y, activeParams));
    const isB = probB >= 0.5;
    return {
      isB,
      label: isB ? scenario.classBLabel : scenario.classALabel,
      confidence: Math.round((isB ? probB : 1 - probB) * 100),
    };
  }, [probe, activeParams, scenario.classALabel, scenario.classBLabel]);

  const challenges: GuidedChallenge[] = [
    {
      id: "manual-vs-ml",
      title: "Regla a mano vs. aprender",
      description:
        "Coloca una línea torcida en Frutas para provocar errores y luego pulsa «Aprender de los datos».",
      observation:
        "En programación clásica tú eliges la regla; en Machine Learning el modelo ajusta inclinación y posición automáticamente mirando los aciertos y errores sobre los ejemplos.",
      apply: () => {
        stopTraining();
        setScenarioId("frutas");
        setExtraPoints([]);
        setMode("manual");
        setAngleDeg(120);
        setOffset(0.28);
        setSteps(0);
      },
    },
    {
      id: "dato-enganoso",
      title: "Un dato engañoso cambia la regla",
      description:
        "Añade un ejemplo atípico en el lado contrario y deja que el modelo vuelva a aprender.",
      observation:
        "Un modelo solo sabe lo que muestran sus ejemplos. Si cambian los datos (o aparece un dato ruidoso), la frontera se mueve para intentar explicarlo.",
      apply: () => {
        const base = SCENARIOS[0].points;
        const outlier: IntroPoint = {
          id: 999,
          x: 0.72,
          y: 0.62,
          label: 0,
          isExtra: true,
        };
        setScenarioId("frutas");
        setExtraPoints([outlier]);
        trainInstant([...base, outlier], 90);
      },
    },
    {
      id: "no-lineal",
      title: "Cuando una recta no basta",
      description:
        "Carga «Mezcla difícil» y entrena el modelo para comprobar su límite.",
      observation:
        "Aunque entrene muchas veces, una sola línea recta no puede separar un círculo rodeado por un anillo. Por eso existen modelos más expresivos como KNN, Árboles, SVM o Redes Neuronales.",
      apply: () => {
        const hard = SCENARIOS.find((s) => s.id === "dificil")!;
        setScenarioId("dificil");
        setExtraPoints([]);
        trainInstant(hard.points, 90);
      },
    },
  ];

  const cellW = PLOT_W / GRID_COLS;
  const cellH = PLOT_H / GRID_ROWS;

  return (
    <LabLayout
      moduleLabel="01 · Fundamentos"
      title="Introducción a la IA y a Gradiente Lab"
      difficulty="Básico"
      guideSlug="introduccion"
      conceptIds={[
        "dato-feature",
        "frontera-decision",
        "funcion-perdida",
        "parametro-hiperparametro",
      ]}
      intuition={
        <div className="space-y-2.5">
          <p>
            En la programación tradicional le escribes reglas exactas al
            ordenador: <em>«si es dulce y grande, es una manzana»</em>. En{" "}
            <strong>Inteligencia Artificial (Machine Learning)</strong> le das{" "}
            <ConceptTerm id="dato-feature">ejemplos</ConceptTerm> y el propio
            modelo ajusta sus{" "}
            <ConceptTerm id="parametro-hiperparametro">parámetros</ConceptTerm>{" "}
            para encontrar una{" "}
            <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm>{" "}
            que reduzca la{" "}
            <ConceptTerm id="funcion-perdida">pérdida</ConceptTerm>.
          </p>
          <p className="text-ink-secondary">
            Todo en Gradiente Lab se ejecuta en tu navegador y es libre para
            experimentar sin miedo a romper nada: haz clic en la gráfica, mueve
            los controles y observa cómo responde el modelo en tiempo real.
          </p>
        </div>
      }
      canvasSlot={
        <div className="space-y-3 rounded-2xl border border-line bg-surface p-4">
          {/* Selector de escenarios cotidianos */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Escenarios cotidianos">
              {SCENARIOS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={scenarioId === s.id}
                  onClick={() => switchScenario(s.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    scenarioId === s.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {s.tabLabel}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => switchScenario(scenarioId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reiniciar</span>
            </button>
          </div>

          <p className="text-xs text-ink-secondary">{scenario.summary}</p>

          {/* Lienzo SVG interactivo */}
          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="block h-auto w-full cursor-crosshair select-none touch-none"
              role="img"
              aria-label={`Lienzo interactivo de ${scenario.tabLabel} separando ${scenario.classALabel} y ${scenario.classBLabel}`}
              onClick={handleCanvasClick}
              onMouseMove={handleCanvasMove}
              onMouseLeave={() => setProbe(null)}
            >
              {/* Fondo de regiones suaves */}
              {Array.from({ length: GRID_ROWS }).map((_, r) =>
                Array.from({ length: GRID_COLS }).map((__, c) => {
                  const x = (c + 0.5) / GRID_COLS;
                  const y = 1 - (r + 0.5) / GRID_ROWS;
                  const score = predictScore(x, y, activeParams);
                  return (
                    <rect
                      key={`${r}-${c}`}
                      x={PAD_L + c * cellW}
                      y={PAD_T + r * cellH}
                      width={cellW + 0.5}
                      height={cellH + 0.5}
                      fill={score >= 0 ? "var(--data-b-soft)" : "var(--data-a-soft)"}
                      fillOpacity={0.55}
                    />
                  );
                })
              )}

              {/* Rejilla técnica */}
              {[0.25, 0.5, 0.75].map((t) => (
                <g key={t} stroke="var(--border-subtle)" strokeWidth="1">
                  <line
                    x1={toPxX(t)}
                    y1={PAD_T}
                    x2={toPxX(t)}
                    y2={H - PAD_B}
                  />
                  <line
                    x1={PAD_L}
                    y1={toPxY(t)}
                    x2={W - PAD_R}
                    y2={toPxY(t)}
                  />
                </g>
              ))}

              {/* Borde del área de gráfico */}
              <rect
                x={PAD_L}
                y={PAD_T}
                width={PLOT_W}
                height={PLOT_H}
                fill="none"
                stroke="var(--border-strong)"
                strokeWidth="1.2"
              />

              {/* Frontera de decisión */}
              {boundaryLine && (
                <line
                  x1={toPxX(boundaryLine.p1.x)}
                  y1={toPxY(boundaryLine.p1.y)}
                  x2={toPxX(boundaryLine.p2.x)}
                  y2={toPxY(boundaryLine.p2.y)}
                  stroke="var(--ink-primary)"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              )}

              {/* Puntos de ejemplo */}
              {stats.classified.map((pt) => {
                const cx = toPxX(pt.x);
                const cy = toPxY(pt.y);
                return (
                  <g key={pt.id}>
                    {!pt.ok && (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={10.5}
                        fill="none"
                        stroke="var(--data-err)"
                        strokeWidth="2.2"
                      />
                    )}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={pt.isExtra ? 7.2 : 6.2}
                      fill={pt.label === 0 ? "var(--data-a)" : "var(--data-b)"}
                      stroke={pt.ok ? "var(--data-ok)" : "var(--bg-surface)"}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}

              {/* Sonda de predicción */}
              {probe && probeResult && (
                <circle
                  cx={toPxX(probe.x)}
                  cy={toPxY(probe.y)}
                  r={7}
                  fill="none"
                  stroke="var(--ink-primary)"
                  strokeWidth="1.8"
                  strokeDasharray="3 2"
                />
              )}

              {/* Etiquetas de ejes */}
              <text
                x={PAD_L + PLOT_W / 2}
                y={H - 14}
                textAnchor="middle"
                fontSize="12"
                fill="var(--ink-secondary)"
                fontWeight="500"
              >
                {scenario.xLabel} →
              </text>
              <text
                x={18}
                y={PAD_T + PLOT_H / 2}
                textAnchor="middle"
                fontSize="12"
                fill="var(--ink-secondary)"
                fontWeight="500"
                transform={`rotate(-90 18 ${PAD_T + PLOT_H / 2})`}
              >
                {scenario.yLabel} →
              </text>
            </svg>
          </div>

          {/* Barra para añadir ejemplos con clic */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-ink-muted">Haz clic para añadir:</span>
              <button
                type="button"
                aria-pressed={brush === 0}
                onClick={() => setBrush(0)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium transition-colors ${
                  brush === 0
                    ? "border-data-a bg-data-a/10 text-data-a"
                    : "border-line bg-canvas text-ink-secondary hover:text-ink"
                }`}
              >
                <span className="size-2.5 rounded-full bg-data-a" aria-hidden="true" />
                {scenario.classALabel}
              </button>
              <button
                type="button"
                aria-pressed={brush === 1}
                onClick={() => setBrush(1)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-medium transition-colors ${
                  brush === 1
                    ? "border-data-b bg-data-b/10 text-data-b"
                    : "border-line bg-canvas text-ink-secondary hover:text-ink"
                }`}
              >
                <span className="size-2.5 rounded-full bg-data-b" aria-hidden="true" />
                {scenario.classBLabel}
              </button>
            </div>
            <span className="text-ink-muted">
              Anillo rojo = error · borde verde = acierto
            </span>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          {/* Selector de modo: Regla manual vs. ML */}
          <div className="rounded-2xl border border-line bg-surface p-4 space-y-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-subtle p-1">
              <button
                type="button"
                aria-pressed={mode === "manual"}
                onClick={() => {
                  stopTraining();
                  setMode("manual");
                }}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === "manual"
                    ? "bg-surface text-ink shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                1. Regla manual
              </button>
              <button
                type="button"
                aria-pressed={mode === "ml"}
                onClick={() => setMode("ml")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  mode === "ml"
                    ? "bg-surface text-data-a shadow-xs"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                2. Aprender (IA)
              </button>
            </div>

            {mode === "manual" ? (
              <div className="space-y-3.5">
                <p className="text-sm text-ink-secondary">
                  Mueve la línea a mano para intentar separar los ejemplos.
                </p>
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">
                      Inclinación de la frontera
                    </span>
                    <span className="font-mono-tabular text-ink-muted">
                      {angleDeg}°
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={180}
                    step={1}
                    value={angleDeg}
                    onChange={(e) => setAngleDeg(Number(e.target.value))}
                    className="w-full accent-data-a"
                  />
                </label>
                <label className="block space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">Desplazamiento</span>
                    <span className="font-mono-tabular text-ink-muted">
                      {offset.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-0.75}
                    max={0.75}
                    step={0.01}
                    value={offset}
                    onChange={(e) => setOffset(Number(e.target.value))}
                    className="w-full accent-data-a"
                  />
                </label>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-ink-secondary">
                  El modelo corrige su propia línea poco a poco reduciendo el
                  error sobre los ejemplos actuales.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={toggleStepTraining}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-data-a px-4 py-2.5 text-sm font-medium text-white hover:bg-data-a/90 transition-colors"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>{training ? "Pausar" : "Entrenar paso a paso"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => trainInstant(points, 90)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm font-medium text-ink hover:bg-subtle transition-colors"
                  >
                    <Zap className="h-4 w-4 text-data-b" aria-hidden="true" />
                    <span>De golpe</span>
                  </button>
                </div>
              </div>
            )}

            {/* Métricas en vivo */}
            <div className="grid grid-cols-2 gap-2.5 border-t border-line pt-4">
              <div className="rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs text-ink-muted">Exactitud</p>
                <p
                  className={`mt-0.5 font-mono-tabular text-2xl font-semibold ${
                    stats.accuracy >= 85
                      ? "text-data-ok"
                      : stats.accuracy >= 65
                        ? "text-data-b"
                        : "text-data-err"
                  }`}
                >
                  {stats.accuracy}%
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs text-ink-muted">Aciertos / Errores</p>
                <p className="mt-0.5 font-mono-tabular text-xl font-semibold text-ink">
                  <span className="text-data-ok">{stats.correct}</span>
                  <span className="text-ink-muted"> / </span>
                  <span className={stats.errors > 0 ? "text-data-err" : "text-ink-muted"}>
                    {stats.errors}
                  </span>
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs text-ink-muted">Pérdida (error)</p>
                <p className="mt-0.5 font-mono-tabular text-lg font-semibold text-ink">
                  {stats.loss.toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs text-ink-muted">Pasos de aprendizaje</p>
                <p className="mt-0.5 font-mono-tabular text-lg font-semibold text-data-a">
                  {steps}
                </p>
              </div>
            </div>

            {/* Sonda en vivo */}
            <div className="rounded-xl border border-line bg-subtle/60 px-3.5 py-2.5 text-xs">
              {probeResult ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="text-ink-secondary">Predicción del cursor:</span>
                  <span
                    className={`font-mono-tabular font-semibold ${
                      probeResult.isB ? "text-data-b" : "text-data-a"
                    }`}
                  >
                    {probeResult.label} ({probeResult.confidence}%)
                  </span>
                </div>
              ) : (
                <span className="text-ink-muted">
                  Mueve el ratón por la gráfica para consultar qué predice el
                  modelo en cualquier punto.
                </span>
              )}
            </div>
          </div>

          {/* Guía rápida de la web */}
          <div className="rounded-2xl border border-line bg-surface p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Sparkles className="h-4 w-4 text-data-b" aria-hidden="true" />
              <span>Cómo usar Gradiente Lab</span>
            </div>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed">
              <li>
                <strong className="text-ink">1. Toca las palabras subrayadas:</strong>{" "}
                abren una tarjeta visual del Léxico sin reiniciar tu laboratorio.
              </li>
              <li>
                <strong className="text-ink">2. Prueba los retos de abajo:</strong>{" "}
                ajustan el escenario en un clic para mostrarte una idea clave.
              </li>
              <li>
                <strong className="text-ink">3. Guarda tu ritmo:</strong> al final
                de cada lab puedes marcar <em>Comprendido</em> (todo se guarda
                en tu navegador).
              </li>
            </ul>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="space-y-6">
          <div className="space-y-2">
            <h3 className="font-editorial text-xl font-semibold text-ink">
              ¿Qué hay realmente detrás de esa línea?
            </h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              La frontera que viste arriba es una suma ponderada sencilla. Cada
              vez que el modelo entrena, ajusta los tres números{" "}
              <span className="font-mono-tabular text-data-a">w₁, w₂</span> (la
              inclinación) y{" "}
              <span className="font-mono-tabular text-data-b">b</span> (el
              desplazamiento) para cometer menos errores:
            </p>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 overflow-x-auto">
              <MathFormula
                display
                latex="z = \textcolor{#2563EB}{w_1}\,x_1 + \textcolor{#2563EB}{w_2}\,x_2 + \textcolor{#D97706}{b}"
              />
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Si <span className="font-mono-tabular">z &lt; 0</span>, predice{" "}
              <strong className="text-data-a">{scenario.classALabel}</strong>. Si{" "}
              <span className="font-mono-tabular">z ≥ 0</span>, predice{" "}
              <strong className="text-data-b">{scenario.classBLabel}</strong>.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-ink">
              Las 4 grandes familias que explorarás aquí
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Supervisado",
                  desc: "Aprende con ejemplos ya etiquetados (regresión y clasificación).",
                  tone: "text-data-a",
                },
                {
                  title: "No supervisado",
                  desc: "Descubre grupos y patrones cuando no existen etiquetas.",
                  tone: "text-data-ok",
                },
                {
                  title: "Redes y Deep Learning",
                  desc: "Combina capas para entender imágenes, secuencias y lenguaje.",
                  tone: "text-data-err",
                },
                {
                  title: "Refuerzo y Series",
                  desc: "Aprende decisiones paso a paso por recompensa o pronostica el tiempo.",
                  tone: "text-data-b",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-line bg-surface p-4 space-y-1"
                >
                  <p className={`text-sm font-semibold ${item.tone}`}>
                    {item.title}
                  </p>
                  <p className="text-xs leading-relaxed text-ink-secondary">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-editorial text-xl font-semibold text-ink">
              Recorre el resto de Gradiente Lab
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: "/rutas", label: "Rutas guiadas", icon: Route },
                { href: "/casos", label: "Casos reales", icon: Briefcase },
                { href: "/versus", label: "Modo Versus", icon: Swords },
                { href: "/conceptos", label: "Léxico visual", icon: BookOpen },
              ].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-data-a/50 hover:text-data-a"
                >
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4 text-data-a" aria-hidden="true" />
                    {label}
                  </span>
                  <ArrowRight
                    className="h-4 w-4 text-ink-muted group-hover:text-data-a transition-colors"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      }
    />
  );
}
