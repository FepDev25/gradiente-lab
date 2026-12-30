"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import { CLUSTER_COLORS } from "@/lib/ml/kmeans";
import {
  generateGmmData,
  runGmmEm,
  type GmmDatasetId,
} from "@/lib/ml/unsupervised";

const W = 560;
const H = 350;
const PAD = 28;
const SCALE = (W - PAD * 2) / 2;
const toX = (x: number) => PAD + ((x + 1) / 2) * (W - PAD * 2);
const toY = (y: number) => H - PAD - ((y + 1) / 2) * (H - PAD * 2);

export default function GmmLabPage() {
  const [datasetId, setDatasetId] = useState<GmmDatasetId>("elipses");
  const [k, setK] = useState(3);
  const [step, setStep] = useState(14);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const points = useMemo(() => generateGmmData(datasetId, 29), [datasetId]);
  const history = useMemo(() => runGmmEm(points, k, 18, 29), [points, k]);
  const current = history[Math.min(step, Math.max(0, history.length - 1))];

  const safeIdx = Math.min(selectedIdx, Math.max(0, points.length - 1));
  const selectedResp = current?.responsibilities[safeIdx] ?? [];

  const llValues = useMemo(
    () => history.map((h) => h.logLikelihood),
    [history]
  );
  const stepNums = useMemo(() => history.map((h) => h.step), [history]);

  const challenges: GuidedChallenge[] = [
    {
      id: "em-convergencia",
      title: "Iteración 0 frente a convergencia",
      description:
        "Empieza en el paso 0 de Elipses inclinadas y luego avanza hasta el paso 18.",
      observation:
        "Al principio las gaussianas son círculos genéricos; con cada paso E-M se estiran, rotan y suben el Log-Likelihood hasta alinearse con los datos.",
      apply: () => {
        setDatasetId("elipses");
        setK(3);
        setStep(0);
      },
    },
    {
      id: "elipses-inclinadas",
      title: "Donde K-Means se queda corto",
      description:
        "Lleva EM al paso 18 en Elipses inclinadas con K = 3.",
      observation:
        "GMM adapta la covarianza completa de cada grupo, logrando elipses diagonales estrechas imposibles para los centroides circulares de K-Means.",
      apply: () => {
        setDatasetId("elipses");
        setK(3);
        setStep(18);
      },
    },
    {
      id: "incertidumbre-blanda",
      title: "Pertenencia blanda en fronteras",
      description:
        "Activa Grupos solapados e inspecciona un punto con anillo oscuro.",
      observation:
        "En lugar de asignar 100 % a un solo clúster, GMM devuelve probabilidades como 52 % / 44 % / 4 % para reflejar la duda real.",
      apply: () => {
        setDatasetId("solapados");
        setK(3);
        setStep(16);
        // Find most uncertain point
        const pts = generateGmmData("solapados", 29);
        const hist = runGmmEm(pts, 3, 18, 29);
        const resp = hist[16]?.responsibilities ?? [];
        let minConf = 2;
        let bestIdx = 0;
        resp.forEach((r, i) => {
          const conf = Math.max(...r);
          if (conf < minConf) {
            minConf = conf;
            bestIdx = i;
          }
        });
        setSelectedIdx(bestIdx);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="No Supervisado"
      title="Gaussian Mixture Models (EM)"
      difficulty="Avanzado"
      conceptIds={["distribucion-normal", "covarianza-correlacion"]}
      challenges={challenges}
      intuition={
        <p>
          GMM describe los datos como una mezcla de{" "}
          <ConceptTerm id="distribucion-normal">campanas gaussianas</ConceptTerm> con su propia{" "}
          <ConceptTerm id="covarianza-correlacion">covarianza</ConceptTerm>. El algoritmo EM alterna
          entre repartir pertenencias blandas (<em>E-step</em>) y reajustar las elipses
          (<em>M-step</em>). Haz clic en cualquier punto para ver sus probabilidades.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "elipses", label: "Elipses inclinadas" },
                  { id: "solapados", label: "Grupos solapados" },
                  { id: "desiguales", label: "Tamaños desiguales" },
                ] as const
              ).map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  aria-pressed={datasetId === ds.id}
                  onClick={() => setDatasetId(ds.id)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                    datasetId === ds.id
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary"
                  }`}
                >
                  {ds.label}
                </button>
              ))}
            </div>

            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto block">
                {/* Elipses gaussianas 1σ y 2σ */}
                {current?.components.map((c, idx) => {
                  const cx = toX(c.meanX);
                  const cy = toY(c.meanY);
                  const color = CLUSTER_COLORS[idx % CLUSTER_COLORS.length];
                  const deg = (-c.angleRad * 180) / Math.PI;
                  const rx1 = Math.max(4, c.rx * SCALE);
                  const ry1 = Math.max(4, c.ry * SCALE * ((H - PAD * 2) / (W - PAD * 2)));
                  return (
                    <g key={idx} transform={`rotate(${deg} ${cx} ${cy})`}>
                      <ellipse
                        cx={cx}
                        cy={cy}
                        rx={rx1 * 2}
                        ry={ry1 * 2}
                        fill={color}
                        fillOpacity="0.06"
                        stroke={color}
                        strokeOpacity="0.48"
                        strokeWidth="1.4"
                        strokeDasharray="5 4"
                      />
                      <ellipse
                        cx={cx}
                        cy={cy}
                        rx={rx1}
                        ry={ry1}
                        fill={color}
                        fillOpacity="0.11"
                        stroke={color}
                        strokeWidth="2.1"
                      />
                    </g>
                  );
                })}

                {/* Puntos */}
                {points.map((p, i) => {
                  const resp = current?.responsibilities[i] ?? [1];
                  let bestC = 0;
                  let maxP = resp[0] ?? 0;
                  for (let c = 1; c < resp.length; c++) {
                    if (resp[c] > maxP) {
                      maxP = resp[c];
                      bestC = c;
                    }
                  }
                  const uncertain = maxP < 0.7;
                  const isSel = i === safeIdx;
                  return (
                    <g
                      key={i}
                      className="cursor-pointer"
                      onClick={() => setSelectedIdx(i)}
                    >
                      {(uncertain || isSel) && (
                        <circle
                          cx={toX(p.x)}
                          cy={toY(p.y)}
                          r={isSel ? 9.5 : 7.5}
                          fill="none"
                          stroke={isSel ? "#111827" : "#64748B"}
                          strokeWidth={isSel ? 2.4 : 1.3}
                          strokeDasharray={isSel ? undefined : "2 2"}
                        />
                      )}
                      <circle
                        cx={toX(p.x)}
                        cy={toY(p.y)}
                        r="4.8"
                        fill={CLUSTER_COLORS[bestC % CLUSTER_COLORS.length]}
                        fillOpacity={Math.max(0.45, maxP)}
                        stroke="#FFFFFF"
                        strokeWidth="1.3"
                      />
                    </g>
                  );
                })}

                {/* Medias de cada componente */}
                {current?.components.map((c, idx) => (
                  <g key={`m-${idx}`}>
                    <circle
                      cx={toX(c.meanX)}
                      cy={toY(c.meanY)}
                      r="5"
                      fill="#FFFFFF"
                      stroke={CLUSTER_COLORS[idx % CLUSTER_COLORS.length]}
                      strokeWidth="2.6"
                    />
                  </g>
                ))}
              </svg>
            </div>
            <p className="text-xs text-ink-muted">
              Anillo punteado: punto con certeza menor al 70 %. Haz clic en un punto para
              inspeccionar su pertenencia blanda.
            </p>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <MetricCurve
              title="Evolución del Log-Likelihood"
              xLabel="Iteración EM"
              yLabel="Log-L"
              xValues={stepNums}
              highlightX={step}
              height={165}
              series={[{ id: "ll", label: "Log-Likelihood", color: "#2563EB", values: llValues }]}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Paso EM */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="gmm-step" className="font-semibold text-ink">
                Iteración EM
              </label>
              <span className="font-mono-tabular font-bold text-data-a">
                {step} / 18
              </span>
            </div>
            <input
              id="gmm-step"
              type="range"
              min={0}
              max={18}
              step={1}
              value={step}
              onChange={(e) => setStep(Number(e.target.value))}
              className="lab-slider"
            />
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                disabled={step <= 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-2 text-sm disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Paso
              </button>
              <button
                type="button"
                disabled={step >= 18}
                onClick={() => setStep((s) => Math.min(18, s + 1))}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-2 text-sm disabled:opacity-40"
              >
                Paso <ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setStep(18)}
                className="rounded-lg border border-data-a/35 bg-data-a/10 px-2.5 py-2 text-sm font-semibold text-data-a"
              >
                Converger
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="gmm-k" className="font-medium text-ink">
                Componentes gaussianas (K)
              </label>
              <span className="font-mono-tabular font-semibold text-ink">{k}</span>
            </div>
            <input
              id="gmm-k"
              type="range"
              min={2}
              max={4}
              step={1}
              value={k}
              onChange={(e) => setK(Number(e.target.value))}
              className="lab-slider"
            />
          </div>

          {/* Sonda del punto seleccionado */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">Pertenencia blanda (punto #{safeIdx + 1})</span>
              <span className="font-mono-tabular text-xs text-ink-muted">
                LL = {current?.logLikelihood.toFixed(1)}
              </span>
            </div>
            <div className="space-y-2">
              {selectedResp.map((r, cIdx) => (
                <div key={cIdx} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-ink">
                      Gaussiana {cIdx + 1} (peso π = {(current?.components[cIdx]?.weight ?? 0).toFixed(2)})
                    </span>
                    <span className="font-mono-tabular font-semibold text-ink">
                      {(r * 100).toFixed(1)} %
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-subtle overflow-hidden">
                    <div
                      className="h-full transition-all duration-200"
                      style={{
                        width: `${r * 100}%`,
                        backgroundColor: CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length],
                      }}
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
            <h3 className="text-lg font-semibold text-ink">E-Step (Responsabilidades)</h3>
            <MathFormula
              display
              latex={"\\gamma_{ik} = \\frac{\\pi_k\\,\\mathcal{N}(x_i \\mid \\mu_k, \\Sigma_k)}{\\sum_{j=1}^{K} \\pi_j\\,\\mathcal{N}(x_i \\mid \\mu_j, \\Sigma_j)}"}
            />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">M-Step y garantía de EM</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              En el paso M se recalculan <MathFormula latex={"\\pi_k, \\mu_k, \\Sigma_k"} /> usando
              las responsabilidades <MathFormula latex={"\\gamma_{ik}"} /> como pesos. Cada ciclo
              EM garantiza que el <strong>Log-Likelihood</strong> nunca disminuye hasta alcanzar
              un máximo local.
            </p>
          </div>
        </div>
      }
    />
  );
}
