"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  ANALOGY_PRESETS,
  findNearestWords,
  solveWordAnalogy,
  WORD_EMBEDDINGS,
  type EmbeddingCategory,
} from "@/lib/ml/deep";

const CAT_COLOR: Record<EmbeddingCategory, string> = {
  realeza: "#2563EB",
  geografia: "#059669",
  tecnologia: "#D97706",
  animales: "#DC2626",
};

const CAT_LABEL: Record<EmbeddingCategory, string> = {
  realeza: "Realeza",
  geografia: "Geografía",
  tecnologia: "Tecnología",
  animales: "Animales",
};

const W = 560;
const H = 370;
const PAD = 38;
const toX = (x: number) => PAD + ((x + 1) / 2) * (W - PAD * 2);
const toY = (y: number) => H - PAD - ((y + 1) / 2) * (H - PAD * 2);

export default function EmbeddingsLabPage() {
  const [aId, setAId] = useState("rey");
  const [bId, setBId] = useState("hombre");
  const [cId, setCId] = useState("mujer");
  const [inspectId, setInspectId] = useState("algoritmo");

  const analogy = useMemo(() => solveWordAnalogy(aId, bId, cId), [aId, bId, cId]);
  const topWinner = analogy.results[0];

  const inspectedWord = useMemo(
    () => WORD_EMBEDDINGS.find((w) => w.id === inspectId) ?? WORD_EMBEDDINGS[0],
    [inspectId]
  );
  const neighbors = useMemo(
    () => findNearestWords(inspectedWord.vec, [inspectedWord.id], 4),
    [inspectedWord]
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "analogia-realeza",
      title: "Analogía clásica de realeza",
      description:
        "Calcula Rey − Hombre + Mujer y mira en qué punto del mapa cae la flecha.",
      observation:
        "La flecha que une Hombre → Rey es paralela a la que une Mujer → Reina, demostrando que la dirección «género/estatus» vive codificada en el espacio.",
      apply: () => {
        setAId("rey");
        setBId("hombre");
        setCId("mujer");
      },
    },
    {
      id: "analogia-geografia",
      title: "Capitales como traslación",
      description:
        "Calcula París − Francia + España para extraer la relación «capital de».",
      observation:
        "El vector resultante apunta directamente hacia Madrid con una similitud coseno muy alta, sin haberle enseñado reglas de geografía.",
      apply: () => {
        setAId("paris");
        setBId("francia");
        setCId("espana");
      },
    },
    {
      id: "vecinos-tecnologia",
      title: "Familias por ángulo coseno",
      description:
        "Inspecciona la palabra «Algoritmo» para ver sus 4 vecinas más cercanas.",
      observation:
        "Modelo y Datos forman un ángulo muy pequeño respecto a Algoritmo (similitud coseno > 0.9), agrupándose naturalmente en el mismo cuadrante.",
      apply: () => {
        setInspectId("algoritmo");
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Deep Learning"
      title="Embeddings Vectoriales"
      difficulty="Intermedio"
      conceptIds={["vector-espacio", "similitud-coseno"]}
      challenges={challenges}
      intuition={
        <p>
          Un embedding traduce cada palabra a un punto en el{" "}
          <ConceptTerm id="vector-espacio">espacio vectorial</ConceptTerm> donde el significado
          es geometría. Palabras parecidas apuntan en la misma dirección según su{" "}
          <ConceptTerm id="similitud-coseno">similitud coseno</ConceptTerm> y las relaciones
          se comportan como sumas y restas de flechas.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-wrap gap-1.5">
            {ANALOGY_PRESETS.map((pr) => (
              <button
                key={pr.id}
                type="button"
                aria-pressed={aId === pr.a && bId === pr.b && cId === pr.c}
                onClick={() => {
                  setAId(pr.a);
                  setBId(pr.b);
                  setCId(pr.c);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  aId === pr.a && bId === pr.b && cId === pr.c
                    ? "border-data-a bg-data-a text-white"
                    : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                }`}
              >
                {pr.label}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-xl border border-line bg-canvas">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
              <defs>
                <marker id="arr-a" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#111827" />
                </marker>
                <marker id="arr-b" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#D97706" />
                </marker>
              </defs>

              <line x1={PAD} y1={toY(0)} x2={W - PAD} y2={toY(0)} stroke="#E2E6EC" />
              <line x1={toX(0)} y1={PAD} x2={toX(0)} y2={H - PAD} stroke="#E2E6EC" />

              {/* Vector B -> A */}
              <line
                x1={toX(analogy.B.x)}
                y1={toY(analogy.B.y)}
                x2={toX(analogy.A.x)}
                y2={toY(analogy.A.y)}
                stroke="#111827"
                strokeWidth="2"
                strokeDasharray="5 3"
                markerEnd="url(#arr-a)"
              />

              {/* Vector trasladado C -> Winner */}
              {topWinner && (
                <line
                  x1={toX(analogy.C.x)}
                  y1={toY(analogy.C.y)}
                  x2={toX(topWinner.item.x)}
                  y2={toY(topWinner.item.y)}
                  stroke="#D97706"
                  strokeWidth="2.6"
                  markerEnd="url(#arr-b)"
                />
              )}

              {/* Palabras */}
              {WORD_EMBEDDINGS.map((w) => {
                const isWinner = topWinner?.item.id === w.id;
                const isInAnalogy = w.id === aId || w.id === bId || w.id === cId;
                const isInspected = w.id === inspectId;
                const col = CAT_COLOR[w.category];
                return (
                  <g
                    key={w.id}
                    className="cursor-pointer"
                    onClick={() => setInspectId(w.id)}
                  >
                    {(isWinner || isInspected) && (
                      <circle
                        cx={toX(w.x)}
                        cy={toY(w.y)}
                        r="12"
                        fill="none"
                        stroke={isWinner ? "#D97706" : "#111827"}
                        strokeWidth="2.2"
                        strokeDasharray={isWinner ? undefined : "3 2"}
                      />
                    )}
                    <circle
                      cx={toX(w.x)}
                      cy={toY(w.y)}
                      r={isWinner || isInAnalogy ? 7 : 5.5}
                      fill={col}
                      stroke="#FFFFFF"
                      strokeWidth="1.6"
                    />
                    <text
                      x={toX(w.x)}
                      y={toY(w.y) - 12}
                      textAnchor="middle"
                      className={`text-xs ${
                        isWinner || isInAnalogy || isInspected
                          ? "font-bold fill-ink"
                          : "font-medium fill-ink-secondary"
                      }`}
                    >
                      {w.word}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-ink-secondary">
            {(["realeza", "geografia", "tecnologia", "animales"] as EmbeddingCategory[]).map((cat) => (
              <span key={cat} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CAT_COLOR[cat] }} />
                {CAT_LABEL[cat]}
              </span>
            ))}
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Resultado de la analogía */}
          <div className="rounded-xl border border-data-b/35 bg-data-b/8 p-4 space-y-2.5">
            <div className="text-xs font-medium text-data-b">Ecuación vectorial</div>
            <div className="text-base font-bold text-ink">
              {analogy.A.word} − {analogy.B.word} + {analogy.C.word} ≈{" "}
              <span className="text-data-b">{topWinner?.item.word}</span>
            </div>
            <div className="space-y-1.5 pt-1">
              {analogy.results.map((r, i) => (
                <div key={r.item.id} className="flex items-center justify-between text-sm">
                  <span className={i === 0 ? "font-semibold text-ink" : "text-ink-secondary"}>
                    {i + 1}. {r.item.word}
                  </span>
                  <span className="font-mono-tabular font-semibold text-ink">
                    cos = {r.similarity.toFixed(3)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Selectores manuales */}
          <div className="grid grid-cols-3 gap-2 text-xs">
            {[
              { label: "A (+)", val: aId, set: setAId },
              { label: "B (−)", val: bId, set: setBId },
              { label: "C (+)", val: cId, set: setCId },
            ].map((sel) => (
              <label key={sel.label} className="space-y-1">
                <span className="font-medium text-ink-muted">{sel.label}</span>
                <select
                  value={sel.val}
                  onChange={(e) => sel.set(e.target.value)}
                  className="w-full rounded-lg border border-line bg-canvas px-2 py-2 text-sm text-ink"
                >
                  {WORD_EMBEDDINGS.map((w) => (
                    <option key={w.id} value={w.id}>{w.word}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>

          {/* Vecinos de la palabra clicada */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-ink">
                Vecinos de «{inspectedWord.word}»
              </span>
              <span className="text-xs text-ink-muted">Haz clic en el mapa</span>
            </div>
            <div className="space-y-2">
              {neighbors.map((n) => (
                <div key={n.item.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">{n.item.word}</span>
                    <span className="font-mono-tabular font-semibold text-data-a">
                      {n.similarity.toFixed(3)}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-subtle overflow-hidden">
                    <div
                      className="h-full bg-data-a"
                      style={{ width: `${Math.max(0, n.similarity) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Similitud coseno</h3>
            <MathFormula
              display
              latex={"\\cos(\\theta) = \\frac{u \\cdot v}{\\|u\\|\\,\\|v\\|}"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Dónde se usan embeddings</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Son la base de buscadores semánticos, sistemas de recomendación, memoria RAG para
              modelos de lenguaje y la capa de entrada de cualquier Transformer moderno.
            </p>
          </div>
        </div>
      }
    />
  );
}
