"use client";

import { useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  computeComplexitySweep,
  runBiasVarianceExperiment,
  TRUE_FUNCTIONS,
  type TrueFunctionId,
} from "@/lib/ml/fundamentals";

const W = 560;
const H = 340;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 22;
const PAD_B = 34;

const toX = (x: number) => PAD_L + ((x + 0.98) / 1.96) * (W - PAD_L - PAD_R);
const toY = (y: number) => H - PAD_B - ((y + 1.45) / 2.9) * (H - PAD_T - PAD_B);

function polyline(xs: number[], ys: number[]) {
  return xs
    .map((x, i) => {
      const y = Math.max(-1.42, Math.min(1.42, ys[i]));
      return `${i === 0 ? "M" : "L"}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`;
    })
    .join(" ");
}

export default function BiasVarianceLabPage() {
  const [fnId, setFnId] = useState<TrueFunctionId>("seno");
  const [degree, setDegree] = useState(3);
  const [sampleSize, setSampleSize] = useState(22);
  const [noise, setNoise] = useState(0.2);
  const [seed, setSeed] = useState(17);

  const experiment = useMemo(
    () =>
      runBiasVarianceExperiment({
        fnId,
        degree,
        sampleSize,
        noise,
        numModels: 14,
        seed,
      }),
    [fnId, degree, sampleSize, noise, seed]
  );

  const sweep = useMemo(
    () =>
      computeComplexitySweep({
        fnId,
        sampleSize,
        noise,
        numModels: 12,
        seed,
        maxDegree: 10,
      }),
    [fnId, sampleSize, noise, seed]
  );

  const diagnosis = useMemo(() => {
    if (experiment.biasSq > experiment.variance * 1.6 && experiment.biasSq > 0.04) {
      return {
        label: "Alto sesgo (Underfitting)",
        cls: "bg-data-b/15 text-data-b",
        note: "Todas las curvas coinciden entre sí, pero son demasiado rígidas para seguir la forma real.",
      };
    }
    if (experiment.variance > Math.max(0.06, experiment.biasSq * 1.5)) {
      return {
        label: "Alta varianza (Overfitting)",
        cls: "bg-data-err/15 text-data-err",
        note: "Cada muestra produce una curva muy distinta: el modelo memoriza el ruido.",
      };
    }
    return {
      label: "Equilibrio saludable",
      cls: "bg-data-ok/15 text-data-ok",
      note: "La curva promedio se acerca a la función real sin dispersarse demasiado entre muestras.",
    };
  }, [experiment.biasSq, experiment.variance]);

  const totalDenom = Math.max(1e-6, experiment.totalError);
  const biasShare = (experiment.biasSq / totalDenom) * 100;
  const varShare = (experiment.variance / totalDenom) * 100;
  const noiseShare = (experiment.irreducibleNoise / totalDenom) * 100;

  const challenges: GuidedChallenge[] = [
    {
      id: "alto-sesgo",
      title: "Modelo demasiado rígido",
      description:
        "Ajusta grado 1 sobre una onda seno y observa las 14 rectas superpuestas.",
      observation:
        "Las líneas azules están muy juntas (poca varianza), pero todas fallan sistemáticamente lejos de la curva real punteada (alto sesgo).",
      apply: () => {
        setFnId("seno");
        setDegree(1);
        setSampleSize(22);
        setNoise(0.18);
      },
    },
    {
      id: "alta-varianza",
      title: "Memorizando el ruido",
      description:
        "Sube a grado 9 con solo 14 puntos de entrenamiento por submuestra.",
      observation:
        "El abanico de curvas se dispara hacia arriba y abajo porque cada pequeño cambio en el muestreo altera por completo el polinomio.",
      apply: () => {
        setFnId("seno");
        setDegree(9);
        setSampleSize(14);
        setNoise(0.24);
      },
    },
    {
      id: "mas-datos",
      title: "Más datos doman la varianza",
      description:
        "Mantén una complejidad alta (grado 7) pero aumenta la muestra a 40 puntos.",
      observation:
        "La varianza cae drásticamente y las curvas se agrupan alrededor de la tendencia real sin necesidad de simplificar el modelo.",
      apply: () => {
        setFnId("seno");
        setDegree(7);
        setSampleSize(40);
        setNoise(0.2);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Fundamentos"
      title="Bias vs. Variance (Overfitting)"
      difficulty="Básico"
      conceptIds={["overfitting-underfitting", "sesgo-varianza", "train-val-test"]}
      challenges={challenges}
      intuition={
        <p>
          Entrenamos <strong>14 modelos</strong> del mismo tipo sobre muestras aleatorias
          distintas. La distancia entre la curva promedio y la función real es el{" "}
          <ConceptTerm id="sesgo-varianza">sesgo (bias)</ConceptTerm>; cuánto se abren las 14
          curvas entre sí es la <strong>varianza</strong>. Sube el grado para ver el paso de{" "}
          <ConceptTerm id="overfitting-underfitting">underfitting a overfitting</ConceptTerm>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {TRUE_FUNCTIONS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={fnId === f.id}
                    onClick={() => setFnId(f.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                      fnId === f.id
                        ? "border-data-a bg-data-a text-white"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSeed((s) => s + 13)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-secondary hover:border-line-strong"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Nuevo muestreo
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto block"
                role="img"
                aria-label="14 modelos ajustados comparados con la curva promedio y la función verdadera"
              >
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

                {/* 14 curvas individuales (muestran la varianza) */}
                {experiment.modelCurves.map((curve, idx) => (
                  <path
                    key={idx}
                    d={polyline(experiment.xs, curve)}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth="1.25"
                    strokeOpacity="0.24"
                  />
                ))}

                {/* Función verdadera */}
                <path
                  d={polyline(experiment.xs, experiment.trueYs)}
                  fill="none"
                  stroke="#111827"
                  strokeWidth="2.2"
                  strokeDasharray="6 4"
                />

                {/* Curva promedio de los 14 modelos (distancia a la real = sesgo) */}
                <path
                  d={polyline(experiment.xs, experiment.meanCurve)}
                  fill="none"
                  stroke="#D97706"
                  strokeWidth="2.6"
                />

                {/* Puntos de una muestra de ejemplo */}
                {experiment.sampleTrainPoints.slice(0, 24).map((p, i) => (
                  <circle
                    key={i}
                    cx={toX(p.x)}
                    cy={toY(Math.max(-1.38, Math.min(1.38, p.y)))}
                    r="3.2"
                    fill="#111827"
                    fillOpacity="0.45"
                  />
                ))}
              </svg>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 border-t-2 border-dashed border-ink inline-block" />
                Función real f(x)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-data-b inline-block" />
                Promedio de 14 modelos
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 bg-data-a/40 inline-block" />
                Curvas individuales (varianza)
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <MetricCurve
              title="Curva de complejidad (grados 1 a 10)"
              xLabel="Grado polinómico"
              yLabel="Error"
              xValues={sweep.degrees}
              highlightX={degree}
              height={195}
              series={[
                { id: "total", label: "Error total", color: "#DC2626", values: sweep.totalErrorSeries },
                { id: "bias", label: "Bias²", color: "#D97706", values: sweep.biasSqSeries },
                { id: "var", label: "Varianza", color: "#2563EB", values: sweep.varianceSeries },
              ]}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-ink">Diagnóstico actual</h2>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${diagnosis.cls}`}>
              {diagnosis.label}
            </span>
          </div>
          <p className="text-sm text-ink-secondary leading-relaxed">{diagnosis.note}</p>

          {/* Sliders */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bv-degree" className="font-medium text-ink">
                  Complejidad (grado del polinomio)
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">{degree}</span>
              </div>
              <input
                id="bv-degree"
                type="range"
                min={1}
                max={10}
                step={1}
                value={degree}
                onChange={(e) => setDegree(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bv-size" className="font-medium text-ink">
                  Tamaño de cada muestra (N)
                </label>
                <span className="font-mono-tabular font-semibold text-ink">{sampleSize} pts</span>
              </div>
              <input
                id="bv-size"
                type="range"
                min={12}
                max={40}
                step={2}
                value={sampleSize}
                onChange={(e) => setSampleSize(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bv-noise" className="font-medium text-ink">
                  Ruido de los datos (σ)
                </label>
                <span className="font-mono-tabular font-semibold text-ink">{noise.toFixed(2)}</span>
              </div>
              <input
                id="bv-noise"
                type="range"
                min={0.05}
                max={0.45}
                step={0.02}
                value={noise}
                onChange={(e) => setNoise(Number(e.target.value))}
                className="lab-slider"
              />
            </div>
          </div>

          {/* Desglose proporcional */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink">Descomposición del error</span>
              <span className="font-mono-tabular font-bold text-data-err">
                Total: {experiment.totalError.toFixed(3)}
              </span>
            </div>

            <div className="flex h-3 w-full overflow-hidden rounded-full bg-subtle border border-line">
              <div className="bg-data-b transition-all duration-300" style={{ width: `${biasShare}%` }} />
              <div className="bg-data-a transition-all duration-300" style={{ width: `${varShare}%` }} />
              <div className="bg-ink-muted/60 transition-all duration-300" style={{ width: `${noiseShare}%` }} />
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-lg border border-line bg-surface p-2">
                <div className="text-ink-muted">Bias²</div>
                <div className="font-mono-tabular text-sm font-bold text-data-b">
                  {experiment.biasSq.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg border border-line bg-surface p-2">
                <div className="text-ink-muted">Varianza</div>
                <div className="font-mono-tabular text-sm font-bold text-data-a">
                  {experiment.variance.toFixed(3)}
                </div>
              </div>
              <div className="rounded-lg border border-line bg-surface p-2">
                <div className="text-ink-muted">Ruido (σ²)</div>
                <div className="font-mono-tabular text-sm font-bold text-ink-secondary">
                  {experiment.irreducibleNoise.toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Identidad Bias-Variance</h3>
            <MathFormula
              display
              latex={"\\mathbb{E}\\big[(y - \\hat{f}(x))^2\\big] = \\text{Bias}^2 + \\text{Var} + \\sigma^2"}
            />
            <p className="text-sm text-ink-secondary leading-relaxed">
              El término <MathFormula latex={"\\sigma^2"} /> es el error irreducible provocado por
              el ruido natural de los datos; ningún modelo puede bajarlo.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Cómo corregir cada problema</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Si domina el sesgo:</strong> usa un modelo más
                expresivo, agrega características relevantes o reduce la regularización.
              </li>
              <li>
                <strong className="text-ink">Si domina la varianza:</strong> consigue más datos,
                simplifica el modelo, aplica regularización o combina modelos con ensembles.
              </li>
              <li>
                <strong className="text-ink">Evaluación honesta:</strong> mide siempre sobre datos
                de validación o prueba que el modelo no haya visto al entrenarse.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
