"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  ATTENTION_SENTENCES,
  computeSelfAttention,
  type AttentionHeadId,
  type AttentionSentenceId,
} from "@/lib/ml/deep";

function weightBg(w: number, masked: boolean): string {
  if (masked) return "#F1F3F7";
  const t = Math.max(0, Math.min(1, w));
  const r = Math.round(247 + (37 - 247) * t);
  const g = Math.round(248 + (99 - 248) * t);
  const b = Math.round(250 + (235 - 250) * t);
  return `rgb(${r},${g},${b})`;
}

export default function AttentionTransformersPage() {
  const [sentenceId, setSentenceId] = useState<AttentionSentenceId>("cansado");
  const [head, setHead] = useState<AttentionHeadId>(0);
  const [temperature, setTemperature] = useState(0.75);
  const [causalMask, setCausalMask] = useState(false);
  const [queryIdx, setQueryIdx] = useState(9);

  const { sentence, matrix } = useMemo(
    () =>
      computeSelfAttention(sentenceId, {
        head,
        temperature,
        causalMask,
      }),
    [sentenceId, head, temperature, causalMask]
  );

  const safeQueryIdx = Math.min(queryIdx, sentence.tokens.length - 1);
  const activeWeights = useMemo(
    () => matrix[safeQueryIdx] ?? [],
    [matrix, safeQueryIdx]
  );

  // Sorted top attended tokens for breakdown bar chart
  const breakdown = useMemo(
    () =>
      sentence.tokens
        .map((token, idx) => ({ token, idx, weight: activeWeights[idx] ?? 0 }))
        .sort((a, b) => b.weight - a.weight),
    [sentence.tokens, activeWeights]
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "disambiguate-cansado",
      title: "1. Desambigua 'cansado' → 'animal'",
      description:
        "Cabeza semántica en 'cansado': observa con qué palabra se conecta más fuerte.",
      observation:
        "La similitud entre los vectores Query ('cansado') y Key ('animal') concentra la mayor masa de atención, resolviendo de quién se está hablando.",
      apply: () => {
        setSentenceId("cansado");
        setHead(0);
        setTemperature(0.65);
        setCausalMask(false);
        setQueryIdx(9);
      },
    },
    {
      id: "switch-to-ancha",
      title: "2. Cambia a 'ancha' → 'calle'",
      description:
        "Con una sola palabra distinta al final, la flecha de atención salta a otro sustantivo.",
      observation:
        "Este es el ejemplo clásico de Winograd: el significado contextual cambia por completo el destino de la atención hacia 'calle'.",
      apply: () => {
        setSentenceId("ancha");
        setHead(0);
        setTemperature(0.65);
        setCausalMask(false);
        setQueryIdx(9);
      },
    },
    {
      id: "causal-gpt",
      title: "3. Máscara causal (estilo GPT)",
      description:
        "Bloquea las palabras futuras en 'La red aprende…' y observa el triángulo superior.",
      observation:
        "Los modelos autorregresivos como GPT aplican una máscara triangular que asigna −∞ a las posiciones futuras, impidiendo hacer trampa al predecir el siguiente token.",
      apply: () => {
        setSentenceId("red");
        setHead("avg");
        setTemperature(0.8);
        setCausalMask(true);
        setQueryIdx(2);
      },
    },
  ];

  const n = sentence.tokens.length;
  const arcW = 680;
  const arcH = 148;
  const colW = (arcW - 48) / n;

  return (
    <LabLayout
      moduleLabel="Módulo 7 · Deep Learning Moderno"
      title="Self-Attention y Transformers"
      difficulty="Avanzado"
      conceptIds={["atencion-qkv", "producto-punto", "sigmoide-softmax", "similitud-coseno", "vector-espacio", "gradiente"]}
      intuition={
        <p>
          En un Transformer cada palabra busca contexto en el resto de la frase comparando
          su vector <strong>Query (Q)</strong> con el vector <strong>Key (K)</strong> de
          todas las demás mediante <ConceptTerm id="atencion-qkv">atención Q·K·V</ConceptTerm> (análogo a la{" "}
          <ConceptTerm id="similitud-coseno">similitud coseno</ConceptTerm>). Haz clic en
          cualquier palabra para ver cómo reparte su atención y activa la{" "}
          <em>máscara causal</em> usada en modelos tipo GPT.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-4">
          {/* Sentence selector */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Selector de oración">
            {ATTENTION_SENTENCES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setSentenceId(s.id);
                  setQueryIdx(s.defaultQueryIdx);
                }}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  sentenceId === s.id
                    ? "bg-ink text-white"
                    : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Interactive attention arc diagram */}
          <div className="rounded-xl border border-line bg-canvas p-3 space-y-2 overflow-x-auto">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-muted">
              <span>
                Query activa:{" "}
                <strong className="text-data-b">&ldquo;{sentence.tokens[safeQueryIdx]}&rdquo;</strong>
              </span>
              <span>Haz clic en cualquier palabra para cambiar el foco</span>
            </div>

            <svg
              viewBox={`0 0 ${arcW} ${arcH}`}
              className="w-full min-w-[520px] h-auto"
              role="img"
              aria-label="Arcos de atención entre las palabras de la oración"
            >
              {/* Arcs from query token to each key token */}
              {sentence.tokens.map((_, j) => {
                const w = activeWeights[j] ?? 0;
                const masked = causalMask && j > safeQueryIdx;
                if (masked || w < 0.02 || j === safeQueryIdx) return null;

                const x1 = 24 + (safeQueryIdx + 0.5) * colW;
                const x2 = 24 + (j + 0.5) * colW;
                const baseY = 108;
                const dist = Math.abs(x2 - x1);
                const peakY = Math.max(12, baseY - 22 - dist * 0.22);
                const midX = 0.5 * (x1 + x2);

                return (
                  <path
                    key={`arc-${j}`}
                    d={`M ${x1.toFixed(1)} ${baseY} Q ${midX.toFixed(1)} ${peakY.toFixed(1)} ${x2.toFixed(1)} ${baseY}`}
                    fill="none"
                    stroke={w > 0.2 ? "#2563EB" : "#64748B"}
                    strokeWidth={0.8 + w * 8.5}
                    opacity={Math.min(0.95, 0.18 + w * 1.1)}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Token pills */}
              {sentence.tokens.map((tok, i) => {
                const cx = 24 + (i + 0.5) * colW;
                const isQuery = i === safeQueryIdx;
                const w = activeWeights[i] ?? 0;
                const masked = causalMask && i > safeQueryIdx;
                const pillW = Math.max(44, Math.min(colW - 6, 72));

                return (
                  <g
                    key={`tok-${i}`}
                    onClick={() => setQueryIdx(i)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={cx - pillW / 2}
                      y={108}
                      width={pillW}
                      height={28}
                      rx="7"
                      fill={
                        isQuery
                          ? "#FEF3C7"
                          : masked
                            ? "#F1F3F7"
                            : w > 0.15
                              ? "#DBEAFE"
                              : "#FFFFFF"
                      }
                      stroke={isQuery ? "#D97706" : w > 0.15 ? "#2563EB" : "#CBD5E1"}
                      strokeWidth={isQuery ? 1.8 : 1.1}
                    />
                    <text
                      x={cx}
                      y={126}
                      textAnchor="middle"
                      className={`text-[10px] font-medium ${
                        masked ? "fill-ink-muted" : "fill-ink"
                      }`}
                    >
                      {tok}
                    </text>
                  </g>
                );
              })}
            </svg>

            <p className="text-xs text-ink-secondary leading-relaxed">{sentence.note}</p>
          </div>

          {/* Synchronized N x N Heatmap */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Matriz de atención ({n}×{n})
              </span>
              <span className="text-[11px] text-ink-muted">
                Fila = Query · Columna = Key
              </span>
            </div>

            <p className="text-ink-secondary">
              Elige una fila para ver a qué palabras presta atención. Los valores se muestran en porcentaje.
            </p>
            <div className="overflow-x-auto pb-2">
              <div
                className="grid gap-[2px] text-xs"
                style={{ gridTemplateColumns: `86px repeat(${n}, minmax(56px, 1fr))` }}
              >
                <div className="sticky left-0 bg-surface"/>
                {sentence.tokens.map((tok, j) => (
                  <div
                    key={`ch-${j}`}
                    className="truncate text-center font-medium text-ink-muted pb-1"
                  >
                    {tok}
                  </div>
                ))}

                {sentence.tokens.map((rowTok, i) => {
                  const isRowActive = i === safeQueryIdx;
                  return (
                    <div key={`row-${i}`} className="contents">
                      <button
                        type="button"
                        onClick={() => setQueryIdx(i)}
                        className={`sticky left-0 bg-surface truncate pr-2 text-right font-medium transition-colors ${
                          isRowActive ? "text-data-b font-semibold" : "text-ink-secondary hover:text-ink"
                        }`}
                      >
                        {rowTok}
                      </button>
                      {sentence.tokens.map((_, j) => {
                        const w = matrix[i]?.[j] ?? 0;
                        const masked = causalMask && j > i;
                        return (
                          <button
                            key={`cell-${i}-${j}`}
                            type="button"
                            onClick={() => setQueryIdx(i)}
                            title={`${rowTok} → ${sentence.tokens[j]}: ${(w * 100).toFixed(1)}%`}
                            style={{
                              backgroundColor: weightBg(w, masked),
                              boxShadow: isRowActive ? "inset 0 0 0 1px rgba(217,119,6,0.55)" : undefined,
                            }}
                            className={`h-10 rounded-[4px] font-mono-tabular text-xs flex items-center justify-center transition-opacity ${
                              w > 0.45 ? "text-white font-semibold" : "text-ink-secondary"
                            }`}
                          >
                            {masked ? "—" : w >= 0.08 ? Math.round(w * 100) : ""}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Mecanismo Multi-Head
            </h2>

            <div className="space-y-2">
              <p className="text-sm font-medium text-ink">Cabeza de atención</p>
              <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-line bg-subtle p-0.5 text-[11px]">
                {[
                  { id: 0 as const, label: "Semántica" },
                  { id: 1 as const, label: "Sintaxis" },
                  { id: "avg" as const, label: "Promedio" },
                ].map((opt) => (
                  <button
                    key={String(opt.id)}
                    type="button"
                    onClick={() => setHead(opt.id)}
                    className={`rounded-md py-1.5 font-medium transition-colors ${
                      head === opt.id ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="block space-y-2">
              <span className="flex justify-between items-baseline">
                <span className="text-sm font-medium text-ink">Temperatura (T)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  {temperature.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.25}
                max={2.4}
                step={0.05}
                value={temperature}
                onChange={(e) => setTemperature(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
              <span className="flex justify-between text-[11px] text-ink-muted">
                <span>0.25 · muy enfocada</span>
                <span>2.4 · muy repartida</span>
              </span>
            </label>

            <label className="flex items-center justify-between rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs cursor-pointer">
              <div>
                <p className="font-semibold text-ink">Máscara causal (estilo GPT)</p>
                <p className="text-ink-muted text-[11px]">
                  Impide atender tokens futuros.
                </p>
              </div>
              <input
                type="checkbox"
                checked={causalMask}
                onChange={(e) => setCausalMask(e.target.checked)}
                className="h-4 w-4 accent-data-b"
              />
            </label>
          </div>

          {/* Breakdown bars */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Pesos desde &ldquo;{sentence.tokens[safeQueryIdx]}&rdquo;
              </h2>
              <span className="font-mono-tabular text-[11px] text-ink-muted">Σ = 100%</span>
            </div>

            <div className="space-y-2">
              {breakdown.slice(0, 6).map((item) => (
                <div key={item.idx} className="flex items-center gap-2 text-xs">
                  <span className="w-16 truncate font-medium text-ink">{item.token}</span>
                  <div className="flex-1 h-2 rounded-full bg-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-200"
                      style={{
                        width: `${item.weight * 100}%`,
                        backgroundColor: item.idx === safeQueryIdx ? "#D97706" : "#2563EB",
                      }}
                    />
                  </div>
                  <span className="font-mono-tabular w-11 text-right text-ink-secondary">
                    {(item.weight * 100).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Scaled Dot-Product Attention</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="\text{Attention}({\color{#D97706}Q}, {\color{#2563EB}K}, V) = \text{softmax}\!\left(\frac{{\color{#D97706}Q}{\color{#2563EB}K}^\top}{\sqrt{d_k}\,T}\right) V"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Por qué se usan varias cabezas</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Una sola cabeza suele especializarse en un único patrón (por ejemplo,
              correferencia o cercanía gramatical). <strong>Multi-Head Attention</strong>{" "}
              ejecuta varias proyecciones en paralelo y concatena sus hallazgos para
              capturar sintaxis, semántica y relaciones a larga distancia al mismo tiempo.
            </p>
          </div>
        </div>
      }
    />
  );
}
