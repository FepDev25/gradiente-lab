"use client";

import { useMemo, useState } from "react";
import {
  evaluateFraudThreshold,
  fitFraudLogistic,
  fitHousingRidge,
  predictChurn,
  trainChurnForest,
  trainClinicalTree,
  type CartNode,
  type ChurnInput,
} from "@/lib/cases/supervised";

function ModelShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-data-a">
          Comparativa del modelo en acción
        </div>
        <h4 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
          {title}
        </h4>
        <p className="text-sm text-ink-secondary leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </div>
      {children}
    </div>
  );
}

// =============================================================================
// 1. VIVIENDAS: OLS (λ = 0) vs Ridge (λ = 15)
// =============================================================================
export function HousingModelVisual() {
  const [selectedLambda, setSelectedLambda] = useState<0 | 15>(15);

  const ols = useMemo(() => fitHousingRidge(0), []);
  const ridge = useMemo(() => fitHousingRidge(15), []);
  const active = selectedLambda === 0 ? ols : ridge;

  const labels = [
    "Superficie (m²)",
    "Habitaciones (ud)",
    "Distancia centro (km)",
    "Antigüedad (años)",
  ];

  const stdWeights = (m: typeof ols) =>
    m.weights.map((w, i) => Math.round(w * m.stds[i]));

  const olsStd = stdWeights(ols);
  const ridgeStd = stdWeights(ridge);
  const activeStd = stdWeights(active);
  const maxAbs = Math.max(1000, ...olsStd.map(Math.abs), ...ridgeStd.map(Math.abs));

  const fmtEuro = (v: number) =>
    `${v >= 0 ? "+" : "−"}${Math.abs(Math.round(v)).toLocaleString("es-ES")} €`;

  return (
    <ModelShell
      title="Efecto de la regularización Ridge en los coeficientes"
      subtitle="Pesos estandarizados (€ de impacto por +1 desviación típica). Compara mínimos cuadrados sin penalizar frente a Ridge para ver cómo se estabilizan las variables correlacionadas."
    >
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { val: 0 as const, label: "Sin regularizar · OLS (λ = 0)" },
            { val: 15 as const, label: "Regularizado · Ridge (λ = 15)" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.val}
            type="button"
            aria-pressed={selectedLambda === opt.val}
            onClick={() => setSelectedLambda(opt.val)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedLambda === opt.val
                ? "border-data-a bg-data-a/10 text-data-a"
                : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-4 space-y-3">
          {labels.map((lbl, i) => {
            const val = activeStd[i];
            const ref = selectedLambda === 0 ? ridgeStd[i] : olsStd[i];
            const wPct = (Math.abs(val) / maxAbs) * 46;
            const refPct = (Math.abs(ref) / maxAbs) * 46;
            const pos = val >= 0;
            const refPos = ref >= 0;
            return (
              <div key={lbl} className="space-y-1">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-ink">{lbl}</span>
                  <span className="font-mono-tabular">
                    <strong className={pos ? "text-data-ok" : "text-data-err"}>
                      {fmtEuro(val)} / 1σ
                    </strong>
                    <span className="ml-2 text-ink-muted">
                      (vs {fmtEuro(ref)})
                    </span>
                  </span>
                </div>
                <div className="relative h-4 rounded-full bg-surface border border-line overflow-hidden">
                  <div className="absolute left-1/2 top-0 h-full w-px bg-line-strong" />
                  <div
                    className={`absolute top-1 h-2 rounded-full transition-all duration-300 ${
                      pos ? "bg-data-ok" : "bg-data-err"
                    }`}
                    style={{
                      left: pos ? "50%" : `${50 - wPct}%`,
                      width: `${Math.max(1, wPct)}%`,
                    }}
                  />
                  {/* Marcador de referencia del otro modelo */}
                  <div
                    className="absolute top-0 h-full w-0.5 bg-ink/50"
                    style={{
                      left: refPos ? `${50 + refPct}%` : `${50 - refPct}%`,
                    }}
                    title="Valor en el otro modelo"
                  />
                </div>
              </div>
            );
          })}
          <p className="pt-1 text-xs text-ink-muted">
            La marca vertical negra indica el peso en el modelo alternativo.
            Observa cómo Ridge encoge especialmente habitaciones y variables con
            solapamiento.
          </p>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <MetricCompareCard
            label="Error medio (MAE)"
            activeValue={`±${Math.round(active.mae).toLocaleString("es-ES")} €`}
            compareText={`OLS: ±${Math.round(ols.mae).toLocaleString("es-ES")} € · Ridge: ±${Math.round(ridge.mae).toLocaleString("es-ES")} €`}
            tone="text-data-ok"
          />
          <MetricCompareCard
            label="Varianza explicada (R²)"
            activeValue={active.r2.toFixed(3).replace(".", ",")}
            compareText={`OLS: ${ols.r2.toFixed(3).replace(".", ",")} · Ridge: ${ridge.r2.toFixed(3).replace(".", ",")}`}
            tone="text-data-a"
          />
        </div>
      </div>
    </ModelShell>
  );
}

// =============================================================================
// 2. FRAUDE: Curva Coste vs Umbral + Regla fija (> 600 €) vs Logística
// =============================================================================
export function FraudModelVisual() {
  const [mode, setMode] = useState<"logistic" | "heuristic">("logistic");
  const model = useMemo(() => fitFraudLogistic(), []);

  const sweep = useMemo(() => {
    const pts = [];
    for (let t = 5; t <= 90; t += 5) {
      pts.push(evaluateFraudThreshold(model, t / 100, 15, 650));
    }
    return pts;
  }, [model]);

  const best = useMemo(
    () =>
      sweep.reduce((acc, cur) => (cur.totalCost < acc.totalCost ? cur : acc)),
    [sweep]
  );

  const heuristic = useMemo(() => {
    let tp = 0;
    let fp = 0;
    let fn = 0;
    let tn = 0;
    for (const row of model.dataset) {
      const pred = row.amount > 600;
      const actual = row.isFraud === 1;
      if (actual && pred) tp++;
      else if (!actual && pred) fp++;
      else if (actual && !pred) fn++;
      else tn++;
    }
    return {
      tp,
      fp,
      fn,
      tn,
      fpCost: fp * 15,
      fnCost: fn * 650,
      totalCost: fp * 15 + fn * 650,
      recall: tp + fn > 0 ? tp / (tp + fn) : 0,
    };
  }, [model]);

  const maxCost = Math.max(
    heuristic.totalCost,
    ...sweep.map((p) => p.totalCost),
    1000
  );

  const w = 480;
  const h = 190;
  const padL = 52;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (tau: number) => padL + ((tau - 0.05) / 0.85) * plotW;
  const toY = (c: number) => padT + plotH - (c / maxCost) * plotH;

  const curvePath = sweep
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${toX(p.threshold).toFixed(1)},${toY(p.totalCost).toFixed(1)}`
    )
    .join(" ");

  const activeTotal = mode === "logistic" ? best.totalCost : heuristic.totalCost;
  const activeFp = mode === "logistic" ? best.fp : heuristic.fp;
  const activeFn = mode === "logistic" ? best.fn : heuristic.fn;
  const savingsVsHeuristic = heuristic.totalCost - best.totalCost;

  return (
    <ModelShell
      title="Curva de coste esperado vs. umbral y comparación con regla fija"
      subtitle="Sobre las 500 operaciones (15 fraudes reales, FP = 15 €, FN = 650 €). Compara una heurística simple de monto contra la regresión logística en su umbral óptimo."
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={mode === "logistic"}
          onClick={() => setMode("logistic")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            mode === "logistic"
              ? "border-data-a bg-data-a/10 text-data-a"
              : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
          }`}
        >
          Regresión Logística (τ* = {(best.threshold * 100).toFixed(0)}%)
        </button>
        <button
          type="button"
          aria-pressed={mode === "heuristic"}
          onClick={() => setMode("heuristic")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            mode === "heuristic"
              ? "border-data-b bg-data-b/10 text-data-b"
              : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
          }`}
        >
          Regla fija (monto &gt; 600 €)
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label="Curva de coste total esperado en función del umbral de alerta"
          >
            <rect
              x={padL}
              y={padT}
              width={plotW}
              height={plotH}
              fill="#ffffff"
              stroke="#e2e6ec"
            />
            {[0, 0.5, 1].map((f) => {
              const val = Math.round(maxCost * f);
              return (
                <g key={f}>
                  <line
                    x1={padL}
                    y1={toY(val)}
                    x2={padL + plotW}
                    y2={toY(val)}
                    stroke="#eef2f6"
                  />
                  <text
                    x={padL - 6}
                    y={toY(val) + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill="#6b7280"
                  >
                    {val.toLocaleString("es-ES")} €
                  </text>
                </g>
              );
            })}
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((t) => (
              <text
                key={t}
                x={toX(t)}
                y={padT + plotH + 14}
                textAnchor="middle"
                fontSize="10"
                fill="#6b7280"
              >
                {(t * 100).toFixed(0)}%
              </text>
            ))}

            {/* Línea horizontal de la regla fija */}
            <line
              x1={padL}
              y1={toY(heuristic.totalCost)}
              x2={padL + plotW}
              y2={toY(heuristic.totalCost)}
              stroke="#D97706"
              strokeWidth={mode === "heuristic" ? 2.4 : 1.5}
              strokeDasharray="5 4"
            />
            <text
              x={padL + plotW - 4}
              y={Math.max(padT + 11, toY(heuristic.totalCost) - 5)}
              textAnchor="end"
              fontSize="10"
              fill="#D97706"
            >
              Regla &gt;600 €: {heuristic.totalCost.toLocaleString("es-ES")} €
            </text>

            {/* Curva logística */}
            <path
              d={curvePath}
              fill="none"
              stroke="#2563EB"
              strokeWidth={mode === "logistic" ? 2.6 : 1.6}
              strokeLinejoin="round"
            />

            {/* Punto óptimo */}
            <circle
              cx={toX(best.threshold)}
              cy={toY(best.totalCost)}
              r="5.5"
              fill="#059669"
              stroke="#ffffff"
              strokeWidth="2"
            />
            <text
              x={toX(best.threshold) + 8}
              y={Math.min(padT + plotH - 8, toY(best.totalCost) + 4)}
              fontSize="10"
              fill="#059669"
              fontWeight="600"
            >
              Óptimo τ={(best.threshold * 100).toFixed(0)}%
            </text>

            <text
              x={padL + plotW / 2}
              y={h - 4}
              textAnchor="middle"
              fontSize="10"
              fill="#6b7280"
            >
              Umbral de alerta (τ)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-4 space-y-3">
          <MetricCompareCard
            label={
              mode === "logistic"
                ? `Coste · Logística (τ = ${(best.threshold * 100).toFixed(0)}%)`
                : "Coste · Regla fija (> 600 €)"
            }
            activeValue={`${activeTotal.toLocaleString("es-ES")} €`}
            compareText={`FP: ${activeFp} (${(activeFp * 15).toLocaleString("es-ES")} €) · FN: ${activeFn} (${(activeFn * 650).toLocaleString("es-ES")} €)`}
            tone={mode === "logistic" ? "text-data-ok" : "text-data-b"}
          />
          <MetricCompareCard
            label="Ahorro de Logística vs Regla fija"
            activeValue={`${savingsVsHeuristic >= 0 ? "+" : "−"}${Math.abs(savingsVsHeuristic).toLocaleString("es-ES")} €`}
            compareText={`Recall Logística: ${(best.recall * 100).toFixed(0)}% · Regla: ${(heuristic.recall * 100).toFixed(0)}%`}
            tone={savingsVsHeuristic >= 0 ? "text-data-ok" : "text-data-err"}
          />
        </div>
      </div>
    </ModelShell>
  );
}

// =============================================================================
// 3. TRIAJE: Comparativa de profundidades del árbol CART (2 vs 3 vs 5)
// =============================================================================
function countLeaves(node: CartNode): number {
  if (node.isLeaf || !node.left || !node.right) return 1;
  return countLeaves(node.left) + countLeaves(node.right);
}

export function TriageModelVisual() {
  const [depth, setDepth] = useState<2 | 3 | 5>(3);

  const models = useMemo(
    () =>
      ([2, 3, 5] as const).map((d) => {
        const res = trainClinicalTree(d, d === 5 ? 3 : 8);
        return {
          depth: d,
          leaves: countLeaves(res.tree),
          trainAcc: res.trainAccuracy,
          valAcc: res.valAccuracy,
          gap: res.trainAccuracy - res.valAccuracy,
        };
      }),
    []
  );

  const active = models.find((m) => m.depth === depth) ?? models[1];

  return (
    <ModelShell
      title="Equilibrio entre interpretabilidad y sobreajuste según profundidad"
      subtitle="Compara tres árboles CART entrenados con los mismos 180 pacientes y evaluados sobre pacientes no vistos. Más niveles aumentan las reglas pero no siempre mejoran la validación."
    >
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { d: 2 as const, label: "Simple · max_depth = 2" },
            { d: 3 as const, label: "Clínico · max_depth = 3" },
            { d: 5 as const, label: "Profundo · max_depth = 5" },
          ] as const
        ).map((opt) => (
          <button
            key={opt.d}
            type="button"
            aria-pressed={depth === opt.d}
            onClick={() => setDepth(opt.d)}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              depth === opt.d
                ? "border-data-a bg-data-a/10 text-data-a"
                : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-line bg-canvas p-4 space-y-4">
          {models.map((m) => {
            const isSel = m.depth === depth;
            return (
              <div
                key={m.depth}
                className={`space-y-1.5 rounded-lg p-2.5 border transition-colors ${
                  isSel
                    ? "border-data-a/40 bg-surface"
                    : "border-transparent"
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-ink">
                    max_depth = {m.depth}{" "}
                    <span className="font-normal text-ink-muted">
                      ({m.leaves} hojas)
                    </span>
                  </span>
                  <span className="font-mono-tabular text-ink-secondary">
                    Entr. {(m.trainAcc * 100).toFixed(1)}% · Val.{" "}
                    <strong className="text-data-ok">
                      {(m.valAcc * 100).toFixed(1)}%
                    </strong>
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                    <span className="w-10">Entr.</span>
                    <div className="h-2.5 flex-1 rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full bg-data-a"
                        style={{ width: `${m.trainAcc * 100}%` }}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-ink-muted">
                    <span className="w-10">Val.</span>
                    <div className="h-2.5 flex-1 rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full bg-data-ok"
                        style={{ width: `${m.valAcc * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 gap-3">
          <MetricCompareCard
            label={`Complejidad · depth = ${active.depth}`}
            activeValue={`${active.leaves} reglas / hojas`}
            compareText="En urgencias, un médico debe poder auditar la ruta completa en segundos."
            tone="text-data-a"
          />
          <MetricCompareCard
            label="Brecha entrenamiento − validación"
            activeValue={`${active.gap >= 0 ? "+" : "−"}${Math.abs(active.gap * 100).toFixed(1).replace(".", ",")} pts`}
            compareText={
              active.gap > 0.08
                ? "Brecha amplia: señal clara de sobreajuste sobre la muestra de entrenamiento."
                : "Brecha contenida: buena generalización sobre pacientes nuevos."
            }
            tone={active.gap > 0.08 ? "text-data-err" : "text-data-ok"}
          />
        </div>
      </div>
    </ModelShell>
  );
}

// =============================================================================
// 4. CHURN: 1 Árbol vs Random Forest (15 árboles)
// =============================================================================
const CHURN_PROFILES: { label: string; input: ChurnInput }[] = [
  {
    label: "Sano anual",
    input: { tenureMonths: 26, supportTickets: 1, monthlyUsageHours: 20, isAnnualPlan: 1 },
  },
  {
    label: "Intermedio",
    input: { tenureMonths: 11, supportTickets: 3, monthlyUsageHours: 9, isAnnualPlan: 0 },
  },
  {
    label: "En fricción",
    input: { tenureMonths: 8, supportTickets: 5, monthlyUsageHours: 5.5, isAnnualPlan: 0 },
  },
  {
    label: "Nuevo bajo uso",
    input: { tenureMonths: 2, supportTickets: 2, monthlyUsageHours: 2.5, isAnnualPlan: 0 },
  },
];

export function ChurnModelVisual() {
  const [modelType, setModelType] = useState<"forest" | "single">("forest");
  const single = useMemo(() => trainChurnForest(1), []);
  const forest = useMemo(() => trainChurnForest(15), []);

  const rows = useMemo(
    () =>
      CHURN_PROFILES.map((p) => {
        const p1 = predictChurn(single, p.input);
        const p15 = predictChurn(forest, p.input);
        return {
          label: p.label,
          singleProb: p1.probability,
          forestProb: p15.probability,
          votes: p15.treeVotes,
        };
      }),
    [single, forest]
  );

  return (
    <ModelShell
      title="1 árbol individual vs. comité Random Forest (15 árboles)"
      subtitle="Un árbol solo emite decisiones bruscas (muy sensibles al muestreo). Promediar 15 árboles entrenados con bootstrap suaviza las probabilidades en cuentas límite."
    >
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={modelType === "forest"}
          onClick={() => setModelType("forest")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            modelType === "forest"
              ? "border-data-ok bg-data-ok/10 text-data-ok"
              : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
          }`}
        >
          Random Forest (15 árboles)
        </button>
        <button
          type="button"
          aria-pressed={modelType === "single"}
          onClick={() => setModelType("single")}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
            modelType === "single"
              ? "border-data-b bg-data-b/10 text-data-b"
              : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
          }`}
        >
          1 árbol individual
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-xl border border-line bg-canvas p-4 space-y-3">
          {rows.map((r) => {
            const activePct =
              (modelType === "forest" ? r.forestProb : r.singleProb) * 100;
            const otherPct =
              (modelType === "forest" ? r.singleProb : r.forestProb) * 100;
            return (
              <div key={r.label} className="space-y-1">
                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-medium text-ink">
                    {r.label}
                    {modelType === "forest" && (
                      <span className="ml-2 text-ink-muted font-mono-tabular">
                        ({r.votes}/15 votan baja)
                      </span>
                    )}
                  </span>
                  <span className="font-mono-tabular">
                    <strong className={modelType === "forest" ? "text-data-ok" : "text-data-b"}>
                      {activePct.toFixed(1).replace(".", ",")}%
                    </strong>
                    <span className="ml-2 text-ink-muted">
                      vs {otherPct.toFixed(1).replace(".", ",")}%
                    </span>
                  </span>
                </div>
                <div className="relative h-3.5 rounded-full bg-surface border border-line overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      modelType === "forest" ? "bg-data-ok" : "bg-data-b"
                    }`}
                    style={{ width: `${Math.max(2, activePct)}%` }}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-ink/50"
                    style={{ left: `${otherPct}%` }}
                  />
                </div>
              </div>
            );
          })}
          <p className="pt-1 text-xs text-ink-muted">
            La marca negra señala la estimación del modelo contrario. En las
            cuentas intermedias es donde el voto de 15 árboles reduce el ruido.
          </p>
        </div>

        <div className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3">
          <MetricCompareCard
            label="Exactitud · 1 árbol"
            activeValue={`${(single.accuracy * 100).toFixed(1).replace(".", ",")}%`}
            compareText="Alta varianza: depende mucho de qué clientes cayeron en su bootstrap."
            tone="text-data-b"
          />
          <MetricCompareCard
            label="Exactitud · Random Forest"
            activeValue={`${(forest.accuracy * 100).toFixed(1).replace(".", ",")}%`}
            compareText="15 árboles con submuestreo de variables estabilizan el ranking de riesgo."
            tone="text-data-ok"
          />
        </div>
      </div>
    </ModelShell>
  );
}

function MetricCompareCard({
  label,
  activeValue,
  compareText,
  tone,
}: {
  label: string;
  activeValue: string;
  compareText: string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-line bg-canvas p-4 flex flex-col justify-center">
      <span className="text-xs font-medium text-ink-muted">{label}</span>
      <span
        className={`mt-1 font-mono-tabular text-2xl font-semibold tracking-tight ${tone}`}
      >
        {activeValue}
      </span>
      <span className="mt-1 text-xs text-ink-secondary leading-relaxed">
        {compareText}
      </span>
    </div>
  );
}
