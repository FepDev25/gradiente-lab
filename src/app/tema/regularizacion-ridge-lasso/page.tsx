"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  computeRegularizationPath,
  fitElasticNet,
  generateRegularizationDataset,
  type FeatureRole,
  type RegPresetId,
} from "@/lib/ml/regression";

const LAMBDA_GRID = Array.from({ length: 25 }, (_, i) =>
  Number((0.002 * Math.pow(10, (i / 24) * 3)).toFixed(4))
);

const ROLE_COLOR: Record<FeatureRole, string> = {
  informativa: "#2563EB",
  correlacionada: "#D97706",
  ruido: "#6B7280",
};

const ROLE_LABEL: Record<FeatureRole, string> = {
  informativa: "Señal",
  correlacionada: "Correl.",
  ruido: "Ruido",
};

const PW = 560;
const PH = 240;
const pPadL = 48;
const pPadR = 20;
const pPadT = 18;
const pPadB = 34;

export default function RegularizacionLabPage() {
  const [preset, setPreset] = useState<RegPresetId>("sparse");
  const [l1Ratio, setL1Ratio] = useState(1.0); // 0 = Ridge, 1 = Lasso
  const [lambdaIdx, setLambdaIdx] = useState(12);

  const lambda = LAMBDA_GRID[lambdaIdx] ?? 0.05;

  const dataset = useMemo(
    () => generateRegularizationDataset(preset, 31),
    [preset]
  );

  const path = useMemo(
    () => computeRegularizationPath(dataset, LAMBDA_GRID, l1Ratio),
    [dataset, l1Ratio]
  );

  const currentModel = useMemo(
    () =>
      fitElasticNet(
        dataset.XTrain,
        dataset.yTrain,
        dataset.XVal,
        dataset.yVal,
        lambda,
        l1Ratio
      ),
    [dataset, lambda, l1Ratio]
  );

  const maxAbsW = useMemo(() => {
    const maxVal = Math.max(
      0.5,
      ...path.weightsByFeature.flatMap((arr) => arr.map((w) => Math.abs(w)))
    );
    return maxVal * 1.12;
  }, [path]);

  const toPathX = (idx: number) =>
    pPadL + (idx / Math.max(1, LAMBDA_GRID.length - 1)) * (PW - pPadL - pPadR);
  const toPathY = (w: number) =>
    pPadT + (1 - (w + maxAbsW) / (2 * maxAbsW)) * (PH - pPadT - pPadB);

  const methodTag =
    l1Ratio === 0 ? "Ridge (L2)" : l1Ratio === 1 ? "Lasso (L1)" : "ElasticNet";

  const challenges: GuidedChallenge[] = [
    {
      id: "lasso-apaga-ruido",
      title: "Lasso apaga el ruido",
      description:
        "En el dataset esparso, usa Lasso (L1) con penalización media y observa los pesos.",
      observation:
        "Las 3 características de ruido caen exactamente a 0.00 mientras se conservan las 3 informativas: Lasso selecciona variables automáticamente.",
      apply: () => {
        setPreset("sparse");
        setL1Ratio(1);
        setLambdaIdx(15);
      },
    },
    {
      id: "ridge-encoge",
      title: "Ridge encoge sin anular",
      description:
        "Aplica la misma fuerza λ usando Ridge (L2) y compara los pesos de ruido.",
      observation:
        "Ningún coeficiente llega a cero exacto: Ridge reduce suavemente todos los pesos para controlar la varianza.",
      apply: () => {
        setPreset("sparse");
        setL1Ratio(0);
        setLambdaIdx(15);
      },
    },
    {
      id: "elasticnet-colineal",
      title: "ElasticNet con variables gemelas",
      description:
        "Activa variables colineales con mezcla α = 0.50 para equilibrar L1 y L2.",
      observation:
        "Cuando dos columnas miden casi lo mismo (Área y Pies²), ElasticNet reparte peso establemente entre ambas mientras sigue limpiando el ruido.",
      apply: () => {
        setPreset("colineal");
        setL1Ratio(0.5);
        setLambdaIdx(14);
      },
    },
  ];

  // Geometría 2D: |w1|^p + |w2|^p = r^p (L1 diamante, L2 círculo)
  const constraintPath = useMemo(() => {
    const cx = 110;
    const cy = 96;
    const r = 56;
    const pts: string[] = [];
    const steps = 80;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI * 2;
      const ca = Math.cos(t);
      const sa = Math.sin(t);
      const norm = l1Ratio * (Math.abs(ca) + Math.abs(sa)) + (1 - l1Ratio) * Math.hypot(ca, sa);
      const px = cx + (ca / norm) * r;
      const py = cy + (sa / norm) * r;
      pts.push(`${i === 0 ? "M" : "L"}${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts.join(" ") + " Z";
  }, [l1Ratio]);

  return (
    <LabLayout
      moduleLabel="Regresión"
      title="Regularización (Ridge, Lasso, ElasticNet)"
      difficulty="Intermedio"
      conceptIds={["regularizacion", "parametro-hiperparametro", "overfitting-underfitting"]}
      challenges={challenges}
      intuition={
        <p>
          La <ConceptTerm id="regularizacion">regularización</ConceptTerm> cobra un impuesto al
          tamaño de los pesos para frenar el{" "}
          <ConceptTerm id="overfitting-underfitting">sobreajuste</ConceptTerm>. Desliza{" "}
          <ConceptTerm id="parametro-hiperparametro">λ</ConceptTerm> para ver la trayectoria de
          cada coeficiente: <strong>Ridge</strong> los encoge suavemente y{" "}
          <strong>Lasso</strong> los lleva a cero exacto.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          {/* Trayectoria de coeficientes */}
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "sparse", label: "Esparso con ruido" },
                    { id: "colineal", label: "Colineal" },
                    { id: "ruidoso", label: "Mucho ruido" },
                  ] as const
                ).map((ds) => (
                  <button
                    key={ds.id}
                    type="button"
                    aria-pressed={preset === ds.id}
                    onClick={() => setPreset(ds.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      preset === ds.id
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                    }`}
                  >
                    {ds.label}
                  </button>
                ))}
              </div>
              <span className="rounded-full bg-data-a/10 px-3 py-0.5 text-xs font-semibold text-data-a">
                {methodTag}
              </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <svg
                viewBox={`0 0 ${PW} ${PH}`}
                className="w-full h-auto block cursor-ew-resize"
                role="img"
                aria-label="Trayectoria de coeficientes en función de la penalización lambda"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const px = ((e.clientX - rect.left) / rect.width) * PW;
                  const ratio = (px - pPadL) / (PW - pPadL - pPadR);
                  const idx = Math.max(0, Math.min(LAMBDA_GRID.length - 1, Math.round(ratio * (LAMBDA_GRID.length - 1))));
                  setLambdaIdx(idx);
                }}
              >
                {/* Línea cero */}
                <line
                  x1={pPadL}
                  y1={toPathY(0)}
                  x2={PW - pPadR}
                  y2={toPathY(0)}
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
                {[-maxAbsW * 0.7, 0, maxAbsW * 0.7].map((wv, i) => (
                  <text
                    key={i}
                    x={pPadL - 8}
                    y={toPathY(wv) + 4}
                    textAnchor="end"
                    className="font-mono-tabular text-xs fill-ink-muted"
                  >
                    {wv.toFixed(1)}
                  </text>
                ))}

                {/* Curvas de pesos */}
                {path.weightsByFeature.map((series, j) => {
                  const role = dataset.featureRoles[j];
                  const d = series
                    .map((w, i) => `${i === 0 ? "M" : "L"}${toPathX(i).toFixed(1)},${toPathY(w).toFixed(1)}`)
                    .join(" ");
                  return (
                    <path
                      key={j}
                      d={d}
                      fill="none"
                      stroke={ROLE_COLOR[role]}
                      strokeWidth={role === "ruido" ? 1.6 : 2.3}
                      strokeDasharray={role === "ruido" ? "4 3" : undefined}
                      opacity={role === "ruido" ? 0.75 : 0.92}
                    />
                  );
                })}

                {/* Marcador lambda actual */}
                <line
                  x1={toPathX(lambdaIdx)}
                  y1={pPadT}
                  x2={toPathX(lambdaIdx)}
                  y2={PH - pPadB}
                  stroke="#111827"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
                {currentModel.weights.map((w, j) => (
                  <circle
                    key={`dot-${j}`}
                    cx={toPathX(lambdaIdx)}
                    cy={toPathY(w)}
                    r="4"
                    fill={ROLE_COLOR[dataset.featureRoles[j]]}
                    stroke="#FFFFFF"
                    strokeWidth="1.2"
                  />
                ))}

                <text
                  x={(pPadL + PW - pPadR) / 2}
                  y={PH - 8}
                  textAnchor="middle"
                  className="text-xs fill-ink-secondary"
                >
                  Penalización λ (escala logarítmica, haz clic para mover)
                </text>
              </svg>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-a" /> Informativas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-b" /> Correlacionadas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-ink-muted" /> Ruido puro
              </span>
            </div>
          </div>

          {/* Dos paneles compactos: barras de coeficientes + geometría L1/L2 */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-4 space-y-2.5">
              <h2 className="text-base font-semibold text-ink">
                Pesos en λ = {lambda < 0.01 ? lambda.toFixed(4) : lambda.toFixed(3)}
              </h2>
              <div className="space-y-2">
                {currentModel.weights.map((w, j) => {
                  const isZero = Math.abs(w) < 1e-3;
                  const role = dataset.featureRoles[j];
                  const barPct = Math.min(100, (Math.abs(w) / maxAbsW) * 100);
                  return (
                    <div key={j} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-ink truncate">
                          {dataset.featureNames[j]}{" "}
                          <span className="text-ink-muted">({ROLE_LABEL[role]})</span>
                        </span>
                        <span
                          className={`font-mono-tabular font-semibold ${
                            isZero ? "text-data-ok" : "text-ink"
                          }`}
                        >
                          {isZero ? "0.00 (off)" : w.toFixed(2)}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-subtle overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-200"
                          style={{
                            width: `${barPct}%`,
                            backgroundColor: ROLE_COLOR[role],
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-line bg-surface p-4 space-y-2">
              <h2 className="text-base font-semibold text-ink">Geometría de la restricción</h2>
              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg viewBox="0 0 220 192" className="w-full h-auto block">
                  {/* Ejes */}
                  <line x1="16" y1="96" x2="204" y2="96" stroke="#CBD5E1" />
                  <line x1="110" y1="12" x2="110" y2="180" stroke="#CBD5E1" />
                  {/* Contornos elípticos MSE centrados en mínimo sin regularizar */}
                  {[24, 42, 60].map((rx, i) => (
                    <ellipse
                      key={i}
                      cx="154"
                      cy="48"
                      rx={rx}
                      ry={rx * 0.56}
                      transform="rotate(-28 154 48)"
                      fill="none"
                      stroke="#DC2626"
                      strokeOpacity={0.6 - i * 0.14}
                      strokeWidth="1.2"
                      strokeDasharray="4 3"
                    />
                  ))}
                  <circle cx="154" cy="48" r="3.5" fill="#DC2626" />
                  {/* Región L1/L2 */}
                  <path
                    d={constraintPath}
                    fill="#2563EB"
                    fillOpacity="0.16"
                    stroke="#2563EB"
                    strokeWidth="2.2"
                  />
                  <text x="196" y="110" textAnchor="end" className="text-xs fill-ink-muted">w₁</text>
                  <text x="116" y="24" className="text-xs fill-ink-muted">w₂</text>
                </svg>
              </div>
              <p className="text-xs text-ink-secondary leading-relaxed">
                {l1Ratio >= 0.7
                  ? "Las esquinas afiladas del diamante L1 hacen que las elipses toquen primero un eje (w = 0)."
                  : l1Ratio <= 0.25
                  ? "El círculo L2 no tiene vértices: encoge ambos pesos a la vez sin anularlos."
                  : "ElasticNet redondea los vértices para agrupar variables correlacionadas."}
              </p>
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Selección rápida de método */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Tipo de penalización</h2>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { label: "Ridge (L2)", val: 0 },
                  { label: "ElasticNet", val: 0.5 },
                  { label: "Lasso (L1)", val: 1 },
                ] as const
              ).map((m) => (
                <button
                  key={m.label}
                  type="button"
                  aria-pressed={Math.abs(l1Ratio - m.val) < 0.01}
                  onClick={() => setL1Ratio(m.val)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                    Math.abs(l1Ratio - m.val) < 0.01
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="reg-lambda" className="font-medium text-ink">
                  Fuerza de penalización (λ)
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">
                  {lambda < 0.01 ? lambda.toFixed(4) : lambda.toFixed(3)}
                </span>
              </div>
              <input
                id="reg-lambda"
                type="range"
                min={0}
                max={LAMBDA_GRID.length - 1}
                step={1}
                value={lambdaIdx}
                onChange={(e) => setLambdaIdx(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="reg-l1ratio" className="font-medium text-ink">
                  Mezcla L1 / L2 (α)
                </label>
                <span className="font-mono-tabular font-semibold text-ink">
                  {l1Ratio.toFixed(2)}
                </span>
              </div>
              <input
                id="reg-l1ratio"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={l1Ratio}
                onChange={(e) => setL1Ratio(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
              <div className="flex justify-between text-xs text-ink-muted">
                <span>100 % Ridge</span>
                <span>100 % Lasso</span>
              </div>
            </div>
          </div>

          {/* Métricas */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Train MSE</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {currentModel.trainMse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Val MSE</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-b">
                {currentModel.valMse.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Pesos activos</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-ok">
                {currentModel.activeCount} / 6
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Norma L1 / L2</div>
              <div className="mt-1 font-mono-tabular text-base font-bold text-ink">
                {currentModel.l1Norm.toFixed(2)} / {currentModel.l2Norm.toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Objetivo ElasticNet</h3>
            <MathFormula
              display
              latex={"J(w) = \\frac{1}{2n}\\|y - Xw\\|_2^2 + \\lambda\\Big(\\alpha\\|w\\|_1 + \\frac{1-\\alpha}{2}\\|w\\|_2^2\\Big)"}
            />
            <p className="text-sm text-ink-secondary leading-relaxed">
              Con <MathFormula latex={"\\alpha = 0"} /> se obtiene <strong>Ridge</strong>; con{" "}
              <MathFormula latex={"\\alpha = 1"} /> se obtiene <strong>Lasso</strong>.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Guía práctica</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Estandariza primero:</strong> si las columnas tienen
                escalas distintas, la penalización castiga injustamente a unas más que a otras.
              </li>
              <li>
                <strong className="text-ink">Lasso:</strong> útil cuando sospechas que solo pocas
                características importan de verdad.
              </li>
              <li>
                <strong className="text-ink">ElasticNet:</strong> preferible frente a Lasso puro
                cuando existen grupos de variables correlacionadas.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
