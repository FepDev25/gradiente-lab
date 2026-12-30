"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import {
  InteractiveCanvas2D,
  type ProbeCoord,
} from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import { DATASET_PRESETS, generateDataset } from "@/lib/ml/datasets";
import {
  fitHistogramBoost1D,
  trainStackingClassifier,
} from "@/lib/ml/ensembles";
import { generateRegressionData } from "@/lib/ml/regression";
import type { DatasetId } from "@/lib/ml/types";

type TabMode = "xgb" | "stacking";
type StackingView = "meta" | "logistic" | "knn" | "tree";

const W = 560;
const H = 330;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 20;
const PAD_B = 34;

const toX = (x: number) => PAD_L + ((x + 1.04) / 2.08) * (W - PAD_L - PAD_R);
const toY = (y: number) => H - PAD_B - ((y + 1.28) / 2.56) * (H - PAD_T - PAD_B);

export default function XgboostStackingLabPage() {
  const [tab, setTab] = useState<TabMode>("xgb");

  // XGBoost / LightGBM 1D state
  const [nTrees, setNTrees] = useState(14);
  const [regLambda, setRegLambda] = useState(1.0);
  const [gamma, setGamma] = useState(0.02);
  const [numBins, setNumBins] = useState(16);
  const [showBins, setShowBins] = useState(true);

  const regPoints = useMemo(() => generateRegressionData("sine", 30, 0.16, 19), []);
  const xgbModel = useMemo(
    () =>
      fitHistogramBoost1D(regPoints, {
        nTrees,
        learningRate: 0.25,
        maxDepth: 2,
        regLambda,
        gamma,
        numBins,
      }),
    [regPoints, nTrees, regLambda, gamma, numBins]
  );

  const xgbPath = useMemo(() => {
    return Array.from({ length: 120 }, (_, i) => {
      const xv = -1.0 + (2.0 * i) / 119;
      const yv = Math.max(-1.24, Math.min(1.24, xgbModel.predict(xv)));
      return `${i === 0 ? "M" : "L"}${toX(xv).toFixed(1)},${toY(yv).toFixed(1)}`;
    }).join(" ");
  }, [xgbModel]);

  // Stacking state
  const [stackDataset, setStackDataset] = useState<DatasetId>("moons");
  const [useLogistic, setUseLogistic] = useState(true);
  const [useKnn, setUseKnn] = useState(true);
  const [useTree, setUseTree] = useState(true);
  const [stackView, setStackView] = useState<StackingView>("meta");
  const [probe, setProbe] = useState<ProbeCoord | null>({ x: 0, y: 0 });

  const stackPoints = useMemo(
    () => generateDataset(stackDataset, 110, 0.18, 42),
    [stackDataset]
  );
  const stackModel = useMemo(
    () => trainStackingClassifier(stackPoints, { useLogistic, useKnn, useTree }),
    [stackPoints, useLogistic, useKnn, useTree]
  );

  const activePredict = useMemo(() => {
    if (stackView === "meta") return stackModel.predictProb1;
    const found = stackModel.baseModels.find((m) => m.id === stackView);
    return found ? found.predictProb1 : stackModel.predictProb1;
  }, [stackView, stackModel]);

  const maxWeight = Math.max(
    0.5,
    ...stackModel.baseModels.map((m) => m.weight)
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "poda-gamma",
      title: "Poda por γ en XGBoost",
      description:
        "Sube la penalización de poda γ a 0.25 y observa los cortes podados.",
      observation:
        "XGBoost exige que cada nueva división aporte ganancia superior a γ. Al subir γ se frenan los cortes que solo persiguen ruido.",
      apply: () => {
        setTab("xgb");
        setNTrees(18);
        setRegLambda(1.5);
        setGamma(0.25);
        setNumBins(16);
      },
    },
    {
      id: "histogramas-lgbm",
      title: "Histogramas (LightGBM)",
      description:
        "Reduce los cubos del histograma de 24 a 6 y compara el ajuste en la curva.",
      observation:
        "Agrupar el eje X en pocos bins reduce drásticamente los cortes candidatos (entrenamiento mucho más rápido) conservando la forma general.",
      apply: () => {
        setTab("xgb");
        setNTrees(16);
        setRegLambda(0.8);
        setGamma(0.01);
        setNumBins(6);
        setShowBins(true);
      },
    },
    {
      id: "comite-stacking",
      title: "Comité diverso con Stacking",
      description:
        "Pasa a Stacking en Lunas y revisa el peso que recibe cada modelo base.",
      observation:
        "El meta-modelo aprende a confiar más en KNN y Árbol (que capturan curvas) y menos en la recta rígida de Logística.",
      apply: () => {
        setTab("stacking");
        setStackDataset("moons");
        setUseLogistic(true);
        setUseKnn(true);
        setUseTree(true);
        setStackView("meta");
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Ensembles"
      title="XGBoost, LightGBM y Stacking"
      difficulty="Avanzado"
      conceptIds={["regularizacion", "parametro-hiperparametro", "sesgo-varianza"]}
      challenges={challenges}
      intuition={
        <p>
          XGBoost y LightGBM llevan el boosting a producción con{" "}
          <ConceptTerm id="regularizacion">regularización</ConceptTerm> explícita (λ, γ) y cortes
          rápidos por histogramas. <strong>Stacking</strong> toma otra ruta: combina modelos
          distintos usando un meta-modelo que aprende en quién confiar para equilibrar{" "}
          <ConceptTerm id="sesgo-varianza">sesgo y varianza</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-2">
            <button
              type="button"
              aria-pressed={tab === "xgb"}
              onClick={() => setTab("xgb")}
              className={`flex-1 min-w-[180px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                tab === "xgb" ? "bg-data-a text-white" : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              XGBoost y LightGBM
            </button>
            <button
              type="button"
              aria-pressed={tab === "stacking"}
              onClick={() => setTab("stacking")}
              className={`flex-1 min-w-[180px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                tab === "stacking" ? "bg-data-a text-white" : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Stacking (2 niveles)
            </button>
          </div>

          {tab === "xgb" ? (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink">
                  Boosting regularizado con histogramas ({numBins} bins)
                </h2>
                <label className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showBins}
                    onChange={(e) => setShowBins(e.target.checked)}
                    className="h-4 w-4 rounded accent-data-b"
                  />
                  Mostrar bordes de bins
                </label>
              </div>
              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                  {[-1, -0.5, 0, 0.5, 1].map((v) => (
                    <g key={v}>
                      <line
                        x1={PAD_L}
                        y1={toY(v)}
                        x2={W - PAD_R}
                        y2={toY(v)}
                        stroke={v === 0 ? "#CBD5E1" : "#E2E6EC"}
                      />
                      <text
                        x={PAD_L - 8}
                        y={toY(v) + 4}
                        textAnchor="end"
                        className="font-mono-tabular text-xs fill-ink-muted"
                      >
                        {v.toFixed(1)}
                      </text>
                    </g>
                  ))}

                  {showBins &&
                    xgbModel.binEdges.map((edge, i) => (
                      <line
                        key={i}
                        x1={toX(edge)}
                        y1={PAD_T}
                        x2={toX(edge)}
                        y2={H - PAD_B}
                        stroke="#D97706"
                        strokeOpacity="0.22"
                        strokeDasharray="2 3"
                      />
                    ))}

                  <path
                    d={xgbPath}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />

                  {regPoints.map((p, idx) => (
                    <circle
                      key={idx}
                      cx={toX(p.x)}
                      cy={toY(p.y)}
                      r="4.6"
                      fill={p.split === "val" ? "#D97706" : "#2563EB"}
                      stroke="#FFFFFF"
                      strokeWidth="1.4"
                    />
                  ))}
                </svg>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-a" /> Entrenamiento
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-data-b" /> Validación
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-0.5 w-4 bg-data-a inline-block" /> Predicción XGBoost
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap gap-1.5">
                {DATASET_PRESETS.filter((d) => d.id !== "spiral" && d.id !== "custom").map((ds) => (
                  <button
                    key={ds.id}
                    type="button"
                    aria-pressed={stackDataset === ds.id}
                    onClick={() => setStackDataset(ds.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                      stackDataset === ds.id
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    {ds.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "meta", label: "Meta-Modelo" },
                    { id: "logistic", label: "Logística" },
                    { id: "knn", label: "KNN" },
                    { id: "tree", label: "Árbol" },
                  ] as const
                ).map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={stackView === v.id}
                    onClick={() => setStackView(v.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      stackView === v.id
                        ? v.id === "meta"
                          ? "border-data-ok bg-data-ok text-white"
                          : "border-ink bg-ink text-white"
                        : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    {v.label}
                  </button>
                ))}
              </div>

              <InteractiveCanvas2D
                points={stackPoints}
                predictProb1={activePredict}
                mode="probe"
                probe={probe}
                onProbeChange={setProbe}
                heatmapKey={`stack-${stackDataset}-${stackView}-${useLogistic}-${useKnn}-${useTree}`}
              />
            </div>
          )}
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {tab === "xgb" ? (
            <>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="xgb-trees" className="font-medium text-ink">
                      Número de árboles
                    </label>
                    <span className="font-mono-tabular font-semibold text-data-a">{nTrees}</span>
                  </div>
                  <input
                    id="xgb-trees"
                    type="range"
                    min={1}
                    max={25}
                    step={1}
                    value={nTrees}
                    onChange={(e) => setNTrees(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="xgb-lambda" className="font-medium text-ink">
                      Regularización de hojas (λ)
                    </label>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {regLambda.toFixed(1)}
                    </span>
                  </div>
                  <input
                    id="xgb-lambda"
                    type="range"
                    min={0}
                    max={6}
                    step={0.2}
                    value={regLambda}
                    onChange={(e) => setRegLambda(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="xgb-gamma" className="font-medium text-ink">
                      Penalización de poda (γ)
                    </label>
                    <span className="font-mono-tabular font-semibold text-data-err">
                      {gamma.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="xgb-gamma"
                    type="range"
                    min={0}
                    max={0.4}
                    step={0.02}
                    value={gamma}
                    onChange={(e) => setGamma(Number(e.target.value))}
                    className="lab-slider"
                    style={{ "--slider-accent": "var(--data-err)" } as React.CSSProperties}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="xgb-bins" className="font-medium text-ink">
                      Cubos del histograma (LightGBM)
                    </label>
                    <span className="font-mono-tabular font-semibold text-data-b">
                      {numBins}
                    </span>
                  </div>
                  <input
                    id="xgb-bins"
                    type="range"
                    min={4}
                    max={24}
                    step={2}
                    value={numBins}
                    onChange={(e) => setNumBins(Number(e.target.value))}
                    className="lab-slider"
                    style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Train MSE</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                    {xgbModel.trainMse.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Val MSE</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-b">
                    {xgbModel.valMse.toFixed(3)}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Cortes creados</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-ok">
                    {xgbModel.totalSplits}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Cortes podados</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-err">
                    {xgbModel.prunedSplits}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-data-ok/30 bg-data-ok/10 p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-data-ok">
                    Exactitud Meta-Modelo (Nivel 1)
                  </div>
                  <div className="font-mono-tabular text-2xl font-bold text-ink">
                    {(stackModel.metaAccuracy * 100).toFixed(1)} %
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-base font-semibold text-ink">
                  Modelos base (Nivel 0) y peso aprendido
                </h2>
                {stackModel.baseModels.map((bm) => {
                  const toggle =
                    bm.id === "logistic"
                      ? () => setUseLogistic((v) => !v)
                      : bm.id === "knn"
                      ? () => setUseKnn((v) => !v)
                      : () => setUseTree((v) => !v);
                  const wPct = bm.enabled ? (bm.weight / maxWeight) * 100 : 0;
                  return (
                    <div
                      key={bm.id}
                      className="rounded-xl border border-line bg-canvas p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-sm font-semibold text-ink cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bm.enabled}
                            onChange={toggle}
                            className="h-4 w-4 rounded accent-data-a"
                          />
                          {bm.label}
                        </label>
                        <span className="font-mono-tabular text-xs font-semibold text-ink-secondary">
                          {(bm.accuracy * 100).toFixed(1)} %
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-ink-muted">
                        <span>Peso meta:</span>
                        <div className="h-2 flex-1 rounded-full bg-subtle overflow-hidden">
                          <div
                            className="h-full bg-data-a transition-all duration-300"
                            style={{ width: `${wPct}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular font-semibold text-ink w-10 text-right">
                          {bm.enabled ? bm.weight.toFixed(2) : "—"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Ganancia regularizada (XGBoost)</h3>
            <MathFormula
              display
              latex={"\\text{Gain} = \\frac{1}{2}\\left[\\frac{G_L^2}{H_L+\\lambda}+\\frac{G_R^2}{H_R+\\lambda}-\\frac{(G_L+G_R)^2}{H_L+H_R+\\lambda}\\right] - \\gamma"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">¿Cuándo brillan en el mundo real?</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">XGBoost / LightGBM:</strong> dominan datos tabulares
                combinando gradientes de segundo orden, poda con γ y búsqueda rápida por
                histogramas.
              </li>
              <li>
                <strong className="text-ink">Stacking:</strong> ideal cuando tienes modelos muy
                distintos (lineal, vecinos, árboles) y usas predicciones <em>out-of-fold</em> para
                no filtrar información al meta-modelo.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
