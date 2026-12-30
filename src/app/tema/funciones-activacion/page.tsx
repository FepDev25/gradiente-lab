"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  ACTIVATION_SPECS,
  computeChainGradient,
  evalExtendedActivation,
  evalExtendedDerivative,
  type ExtendedActivationId,
} from "@/lib/ml/mlp";

const W = 560;
const H = 220;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 18;
const PAD_B = 30;
const Z_MIN = -5;
const Z_MAX = 5;

const toX = (z: number) => PAD_L + ((z - Z_MIN) / (Z_MAX - Z_MIN)) * (W - PAD_L - PAD_R);

export default function FuncionesActivacionLabPage() {
  const [actId, setActId] = useState<ExtendedActivationId>("relu");
  const [z, setZ] = useState(1.2);
  const [layers, setLayers] = useState(4);
  const [showCompare, setShowCompare] = useState(true);

  const spec = useMemo(
    () => ACTIVATION_SPECS.find((s) => s.id === actId) ?? ACTIVATION_SPECS[0],
    [actId]
  );

  const zs = useMemo(
    () => Array.from({ length: 121 }, (_, i) => Z_MIN + ((Z_MAX - Z_MIN) * i) / 120),
    []
  );

  const val = useMemo(() => evalExtendedActivation(actId, z), [actId, z]);
  const deriv = useMemo(() => evalExtendedDerivative(actId, z), [actId, z]);
  const chainGrad = useMemo(() => computeChainGradient(actId, z, layers), [actId, z, layers]);

  const fMin = -1.5;
  const fMax = 5.0;
  const fToY = (v: number) =>
    H - PAD_B - ((Math.max(fMin, Math.min(fMax, v)) - fMin) / (fMax - fMin)) * (H - PAD_T - PAD_B);

  const dMin = -0.15;
  const dMax = 1.25;
  const dToY = (v: number) =>
    H - PAD_B - ((Math.max(dMin, Math.min(dMax, v)) - dMin) / (dMax - dMin)) * (H - PAD_T - PAD_B);

  const pathF = (id: ExtendedActivationId) =>
    zs
      .map((zv, i) => `${i === 0 ? "M" : "L"}${toX(zv).toFixed(1)},${fToY(evalExtendedActivation(id, zv)).toFixed(1)}`)
      .join(" ");

  const pathD = (id: ExtendedActivationId) =>
    zs
      .map((zv, i) => `${i === 0 ? "M" : "L"}${toX(zv).toFixed(1)},${dToY(evalExtendedDerivative(id, zv)).toFixed(1)}`)
      .join(" ");

  const pickZ = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const raw = Z_MIN + ((px - PAD_L) / (W - PAD_L - PAD_R)) * (Z_MAX - Z_MIN);
    setZ(Number(Math.max(Z_MIN, Math.min(Z_MAX, raw)).toFixed(1)));
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "saturacion-sigmoid",
      title: "Saturación en Sigmoid",
      description:
        "Activa Sigmoid en z = 3.8 con 6 capas y observa el gradiente acumulado.",
      observation:
        "La pendiente local cae cerca de 0.02; al multiplicarse en 6 capas seguidas el gradiente se desvanece casi a cero y la red deja de aprender.",
      apply: () => {
        setActId("sigmoid");
        setZ(3.8);
        setLayers(6);
      },
    },
    {
      id: "neurona-muerta",
      title: "Neurona muerta en ReLU",
      description:
        "Coloca z = −2.0 en ReLU y luego compáralo con Leaky ReLU.",
      observation:
        "En ReLU tanto la salida como la derivada se vuelven exactamente 0 para z < 0. Leaky ReLU conserva una pendiente 0.1 que mantiene viva la neurona.",
      apply: () => {
        setActId("relu");
        setZ(-2.0);
        setLayers(4);
      },
    },
    {
      id: "suavidad-gelu",
      title: "Suavidad moderna (GELU)",
      description:
        "Explora GELU cerca de z = −0.5 para ver su transición continua.",
      observation:
        "A diferencia de la esquina brusca de ReLU en 0, GELU curva suavemente el paso entre valores negativos y positivos, muy valorada en Transformers.",
      apply: () => {
        setActId("gelu");
        setZ(-0.5);
        setLayers(4);
      },
    },
  ];

  const gradStatus =
    Math.abs(deriv) < 0.01
      ? { label: "Neurona muerta / saturada", cls: "bg-data-err/15 text-data-err" }
      : chainGrad < 0.02
      ? { label: "Gradiente desvanecido", cls: "bg-data-b/15 text-data-b" }
      : { label: "Flujo saludable", cls: "bg-data-ok/15 text-data-ok" };

  return (
    <LabLayout
      moduleLabel="Redes Neuronales"
      title="Funciones de Activación"
      difficulty="Básico"
      conceptIds={["derivada-pendiente", "gradiente", "sigmoide-softmax", "vanishing-gradient"]}
      challenges={challenges}
      intuition={
        <p>
          Sin una activación no lineal, apilar 100 capas equivaldría a una sola recta. La forma de{" "}
          <strong>f(z)</strong> decide cómo responde la neurona y su{" "}
          <ConceptTerm id="derivada-pendiente">derivada f&apos;(z)</ConceptTerm> controla cuánto{" "}
          <ConceptTerm id="gradiente">gradiente</ConceptTerm> logra sobrevivir hacia atrás.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {ACTIVATION_SPECS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={actId === s.id}
                    onClick={() => setActId(s.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition-colors ${
                      actId === s.id
                        ? "border-transparent text-white"
                        : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                    }`}
                    style={actId === s.id ? { backgroundColor: s.color } : undefined}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-ink-secondary cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCompare}
                  onChange={(e) => setShowCompare(e.target.checked)}
                  className="h-4 w-4 rounded accent-data-a"
                />
                Comparar todas
              </label>
            </div>

            <div className="space-y-1">
              <div className="text-sm font-semibold text-ink">Activación f(z)</div>
              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  onClick={pickZ}
                  className="w-full h-auto block cursor-ew-resize"
                >
                  <line x1={PAD_L} y1={fToY(0)} x2={W - PAD_R} y2={fToY(0)} stroke="#CBD5E1" />
                  <line x1={toX(0)} y1={PAD_T} x2={toX(0)} y2={H - PAD_B} stroke="#CBD5E1" />
                  {showCompare &&
                    ACTIVATION_SPECS.filter((s) => s.id !== actId).map((s) => (
                      <path
                        key={s.id}
                        d={pathF(s.id)}
                        fill="none"
                        stroke={s.color}
                        strokeOpacity="0.22"
                        strokeWidth="1.5"
                      />
                    ))}
                  <path d={pathF(actId)} fill="none" stroke={spec.color} strokeWidth="2.8" />
                  <line
                    x1={toX(z)}
                    y1={PAD_T}
                    x2={toX(z)}
                    y2={H - PAD_B}
                    stroke="#111827"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={toX(z)}
                    cy={fToY(val)}
                    r="6"
                    fill={spec.color}
                    stroke="#111827"
                    strokeWidth="2"
                  />
                  {[-4, -2, 0, 2, 4].map((zv) => (
                    <text
                      key={zv}
                      x={toX(zv)}
                      y={H - 8}
                      textAnchor="middle"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {zv}
                    </text>
                  ))}
                </svg>
              </div>
            </div>

            <div className="space-y-1">
              <div className="text-sm font-semibold text-ink">Derivada f&apos;(z)</div>
              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  onClick={pickZ}
                  className="w-full h-auto block cursor-ew-resize"
                >
                  <line x1={PAD_L} y1={dToY(0)} x2={W - PAD_R} y2={dToY(0)} stroke="#CBD5E1" />
                  <line x1={toX(0)} y1={PAD_T} x2={toX(0)} y2={H - PAD_B} stroke="#CBD5E1" />
                  {[0, 0.5, 1].map((dv) => (
                    <text
                      key={dv}
                      x={PAD_L - 8}
                      y={dToY(dv) + 4}
                      textAnchor="end"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {dv.toFixed(1)}
                    </text>
                  ))}
                  {showCompare &&
                    ACTIVATION_SPECS.filter((s) => s.id !== actId).map((s) => (
                      <path
                        key={s.id}
                        d={pathD(s.id)}
                        fill="none"
                        stroke={s.color}
                        strokeOpacity="0.22"
                        strokeWidth="1.5"
                      />
                    ))}
                  <path d={pathD(actId)} fill="none" stroke={spec.color} strokeWidth="2.8" />
                  <line
                    x1={toX(z)}
                    y1={PAD_T}
                    x2={toX(z)}
                    y2={H - PAD_B}
                    stroke="#111827"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx={toX(z)}
                    cy={dToY(deriv)}
                    r="6"
                    fill={spec.color}
                    stroke="#111827"
                    strokeWidth="2"
                  />
                  {[-4, -2, 0, 2, 4].map((zv) => (
                    <text
                      key={zv}
                      x={toX(zv)}
                      y={H - 8}
                      textAnchor="middle"
                      className="font-mono-tabular text-xs fill-ink-muted"
                    >
                      {zv}
                    </text>
                  ))}
                </svg>
              </div>
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="act-z" className="font-semibold text-ink">
                  Entrada z
                </label>
                <span className="font-mono-tabular text-base font-bold text-ink">
                  {z.toFixed(1)}
                </span>
              </div>
              <input
                id="act-z"
                type="range"
                min={-5}
                max={5}
                step={0.1}
                value={z}
                onChange={(e) => setZ(Number(e.target.value))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="act-layers" className="font-medium text-ink">
                  Profundidad de red (capas L)
                </label>
                <span className="font-mono-tabular font-semibold text-data-a">{layers}</span>
              </div>
              <input
                id="act-layers"
                type="range"
                min={1}
                max={10}
                step={1}
                value={layers}
                onChange={(e) => setLayers(Number(e.target.value))}
                className="lab-slider"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Salida f(z)</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-ink">
                {val.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Derivada f&apos;(z)</div>
              <div className="mt-1 font-mono-tabular text-xl font-bold text-data-a">
                {deriv.toFixed(3)}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">
                Señal tras {layers} {layers === 1 ? "capa" : "capas"}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${gradStatus.cls}`}>
                {gradStatus.label}
              </span>
            </div>
            <div className="font-mono-tabular text-lg font-bold text-ink">
              |f&apos;(z)|^{layers} = {chainGrad < 0.001 && chainGrad > 0 ? chainGrad.toExponential(1) : chainGrad.toFixed(4)}
            </div>
          </div>

          <div className="rounded-xl border border-line bg-canvas p-4 space-y-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-ink">{spec.label}</span>
              <span className="font-mono-tabular text-xs text-ink-muted">Rango: {spec.range}</span>
            </div>
            <p className="text-ink-secondary">{spec.summary}</p>
            <p className="text-xs text-data-b font-medium">Riesgo: {spec.pitfall}</p>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Fórmula y derivada ({spec.label})</h3>
            <MathFormula display latex={spec.formulaLatex} />
            <MathFormula display latex={spec.derivLatex} />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Regla práctica en Deep Learning</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Capas ocultas:</strong> ReLU o GELU evitan el
                desvanecimiento rápido del gradiente.
              </li>
              <li>
                <strong className="text-ink">Capa de salida:</strong> Sigmoid para clasificación
                binaria, Softmax para multiclase y lineal para regresión.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
