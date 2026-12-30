"use client";

import { useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  applyTinyBackpropStep,
  computeTinyBackprop,
  createInitialTinyNet,
  type TinyNetWeights,
} from "@/lib/ml/mlp";

type PhaseView = "forward" | "backward";

function edgeColor(val: number) {
  if (Math.abs(val) < 1e-4) return "#CBD5E1";
  return val >= 0 ? "#2563EB" : "#DC2626";
}

function edgeWidth(val: number) {
  return Math.max(1.2, Math.min(5.5, 1.4 + Math.abs(val) * 3.2));
}

export default function BackpropagationLabPage() {
  const [weights, setWeights] = useState<TinyNetWeights>(() => createInitialTinyNet());
  const [x1, setX1] = useState(0.9);
  const [x2, setX2] = useState(-0.6);
  const [yTrue, setYTrue] = useState<0 | 1>(1);
  const [lr, setLr] = useState(0.25);
  const [l2, setL2] = useState(0.02);
  const [dropH1, setDropH1] = useState(false);
  const [dropH2, setDropH2] = useState(false);
  const [phase, setPhase] = useState<PhaseView>("backward");
  const [lossHistory, setLossHistory] = useState<number[]>([]);

  const dropoutMask: [boolean, boolean] = [!dropH1, !dropH2];

  const trace = useMemo(
    () => computeTinyBackprop(weights, x1, x2, yTrue, l2, dropoutMask),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [weights, x1, x2, yTrue, l2, dropH1, dropH2]
  );

  const runSteps = (count: number) => {
    let curr = weights;
    const hist: number[] = [];
    for (let i = 0; i < count; i++) {
      const tr = computeTinyBackprop(curr, x1, x2, yTrue, l2, [!dropH1, !dropH2]);
      hist.push(tr.totalLoss);
      curr = applyTinyBackpropStep(curr, tr, lr);
    }
    setWeights(curr);
    setLossHistory((prev) => [...prev, ...hist].slice(-60));
  };

  const reset = () => {
    setWeights(createInitialTinyNet());
    setLossHistory([]);
    setDropH1(false);
    setDropH2(false);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "cadena-backward",
      title: "Sigue la regla de la cadena",
      description:
        "Mira el diagrama en modo Backward: el error en la salida viaja hacia cada peso.",
      observation:
        "Cada arista muestra ∂L/∂w. Cuando un gradiente es rojo o azul intenso, ese peso recibirá el ajuste más grande al dar un paso.",
      apply: () => {
        setPhase("backward");
        setDropH1(false);
        setDropH2(false);
        setL2(0.0);
        setYTrue(1);
      },
    },
    {
      id: "dropout-bloquea",
      title: "Dropout bloquea el gradiente",
      description:
        "Apaga la neurona oculta h₁ y observa qué ocurre con sus gradientes.",
      observation:
        "Al desactivar h₁ durante esta pasada, tanto su salida como los gradientes hacia sus pesos de entrada caen exactamente a 0.00 (salvo el término L2).",
      apply: () => {
        setPhase("backward");
        setDropH1(true);
        setDropH2(false);
        setL2(0.0);
      },
    },
    {
      id: "freno-l2",
      title: "Freno de pesos con L2",
      description:
        "Sube la regularización L2 a 0.25 y observa la diferencia de pérdida.",
      observation:
        "Incluso si la red acierta la etiqueta, el término L2 mantiene una pequeña fuerza que empuja los pesos grandes hacia cero para evitar sobreajuste.",
      apply: () => {
        setPhase("backward");
        setDropH1(false);
        setDropH2(false);
        setL2(0.25);
        setLr(0.2);
      },
    },
  ];

  // Posiciones SVG de la red 2 -> 2 -> 1
  const pos = {
    x1: { x: 90, y: 95 },
    x2: { x: 90, y: 225 },
    h1: { x: 280, y: 95 },
    h2: { x: 280, y: 225 },
    out: { x: 470, y: 160 },
  };

  const edges = [
    { a: pos.x1, b: pos.h1, w: weights.w1[0][0], g: trace.dL_dw1[0][0], labelY: -12 },
    { a: pos.x1, b: pos.h2, w: weights.w1[1][0], g: trace.dL_dw1[1][0], labelY: -22 },
    { a: pos.x2, b: pos.h1, w: weights.w1[0][1], g: trace.dL_dw1[0][1], labelY: 22 },
    { a: pos.x2, b: pos.h2, w: weights.w1[1][1], g: trace.dL_dw1[1][1], labelY: 16 },
    { a: pos.h1, b: pos.out, w: weights.w2[0], g: trace.dL_dw2[0], labelY: -14 },
    { a: pos.h2, b: pos.out, w: weights.w2[1], g: trace.dL_dw2[1], labelY: 18 },
  ];

  return (
    <LabLayout
      moduleLabel="Redes Neuronales"
      title="Backpropagation y Regularización"
      difficulty="Avanzado"
      conceptIds={["gradiente", "regla-cadena", "vanishing-gradient", "epoca-batch", "regularizacion"]}
      challenges={challenges}
      intuition={
        <p>
          Retropropagación aplica la{" "}
          <ConceptTerm id="regla-cadena">regla de la cadena</ConceptTerm> hacia atrás para
          saber cuánto tuvo la culpa cada peso del error final. Alterna entre{" "}
          <strong>Forward</strong> y <strong>Backward</strong> para seguir cada{" "}
          <ConceptTerm id="gradiente">gradiente</ConceptTerm> y prueba cómo{" "}
          <ConceptTerm id="regularizacion">Dropout y L2</ConceptTerm> lo modifican.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap gap-2 rounded-xl border border-line bg-canvas p-1.5">
              <button
                type="button"
                aria-pressed={phase === "forward"}
                onClick={() => setPhase("forward")}
                className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                  phase === "forward" ? "bg-data-a text-white" : "text-ink-secondary"
                }`}
              >
                Forward → (Pesos y activaciones)
              </button>
              <button
                type="button"
                aria-pressed={phase === "backward"}
                onClick={() => setPhase("backward")}
                className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                  phase === "backward" ? "bg-data-err text-white" : "text-ink-secondary"
                }`}
              >
                ← Backward (Gradientes ∂L/∂w)
              </button>
            </div>

            <div className="overflow-hidden rounded-xl border border-line bg-canvas">
              <svg viewBox="0 0 560 320" className="w-full h-auto block">
                {/* Aristas */}
                {edges.map((e, i) => {
                  const val = phase === "forward" ? e.w : e.g;
                  const mx = 0.5 * (e.a.x + e.b.x);
                  const my = 0.5 * (e.a.y + e.b.y);
                  return (
                    <g key={i}>
                      <line
                        x1={e.a.x}
                        y1={e.a.y}
                        x2={e.b.x}
                        y2={e.b.y}
                        stroke={edgeColor(val)}
                        strokeWidth={edgeWidth(val)}
                        strokeOpacity="0.82"
                        strokeDasharray={phase === "backward" ? "6 4" : undefined}
                      />
                      <rect
                        x={mx - 24}
                        y={my + e.labelY - 10}
                        width="48"
                        height="18"
                        rx="4"
                        fill="#FFFFFF"
                        stroke="#E2E6EC"
                      />
                      <text
                        x={mx}
                        y={my + e.labelY + 3}
                        textAnchor="middle"
                        className="font-mono-tabular text-xs font-semibold fill-ink"
                      >
                        {val.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* Nodos entrada */}
                {[
                  { p: pos.x1, name: "x₁", v: x1 },
                  { p: pos.x2, name: "x₂", v: x2 },
                ].map((n) => (
                  <g key={n.name}>
                    <circle cx={n.p.x} cy={n.p.y} r="28" fill="#FFFFFF" stroke="#64748B" strokeWidth="2" />
                    <text x={n.p.x} y={n.p.y - 3} textAnchor="middle" className="text-xs font-semibold fill-ink-muted">{n.name}</text>
                    <text x={n.p.x} y={n.p.y + 13} textAnchor="middle" className="font-mono-tabular text-sm font-bold fill-ink">{n.v.toFixed(1)}</text>
                  </g>
                ))}

                {/* Nodos ocultos */}
                {[
                  { p: pos.h1, name: "h₁", a: trace.a1[0], dz: trace.dL_dz1[0], off: dropH1 },
                  { p: pos.h2, name: "h₂", a: trace.a1[1], dz: trace.dL_dz1[1], off: dropH2 },
                ].map((n) => (
                  <g key={n.name} opacity={n.off ? 0.38 : 1}>
                    <circle
                      cx={n.p.x}
                      cy={n.p.y}
                      r="32"
                      fill={n.off ? "#F1F5F9" : "#DBEAFE"}
                      stroke={n.off ? "#94A3B8" : "#2563EB"}
                      strokeWidth="2.4"
                      strokeDasharray={n.off ? "4 3" : undefined}
                    />
                    <text x={n.p.x} y={n.p.y - 4} textAnchor="middle" className="text-xs font-semibold fill-ink">
                      {n.name} {n.off ? "(off)" : ""}
                    </text>
                    <text x={n.p.x} y={n.p.y + 13} textAnchor="middle" className="font-mono-tabular text-xs font-bold fill-ink">
                      {phase === "forward" ? `a=${n.a.toFixed(2)}` : `δ=${n.dz.toFixed(2)}`}
                    </text>
                  </g>
                ))}

                {/* Nodo salida */}
                <g>
                  <circle cx={pos.out.x} cy={pos.out.y} r="36" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.6" />
                  <text x={pos.out.x} y={pos.out.y - 5} textAnchor="middle" className="text-xs font-semibold fill-ink">
                    ŷ (y={yTrue})
                  </text>
                  <text x={pos.out.x} y={pos.out.y + 14} textAnchor="middle" className="font-mono-tabular text-sm font-bold fill-ink">
                    {phase === "forward" ? trace.yHat.toFixed(2) : `δ=${trace.dL_dz2.toFixed(2)}`}
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
            <MetricCurve
              title="Pérdida total en cada paso aplicado"
              xLabel="Paso"
              yLabel="Loss"
              height={160}
              emptyMessage="Pulsa «Aplicar 1 paso» o «5 pasos» para ver descender la pérdida."
              series={[{ id: "loss", label: "Pérdida total", color: "#DC2626", values: lossHistory }]}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runSteps(1)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-data-a/35 bg-data-a/10 px-3 py-2 text-sm font-semibold text-data-a"
            >
              <Play className="h-4 w-4" /> Aplicar 1 paso
            </button>
            <button
              type="button"
              onClick={() => runSteps(5)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-data-a bg-data-a px-3 py-2 text-sm font-semibold text-white"
            >
              <Play className="h-4 w-4" /> 5 pasos
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl border border-line bg-canvas p-2.5">
              <div className="text-xs text-ink-muted">BCE</div>
              <div className="mt-0.5 font-mono-tabular text-base font-bold text-data-err">
                {trace.bceLoss.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-2.5">
              <div className="text-xs text-ink-muted">Penal. L2</div>
              <div className="mt-0.5 font-mono-tabular text-base font-bold text-data-b">
                {trace.l2Loss.toFixed(3)}
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-2.5">
              <div className="text-xs text-ink-muted">‖∇L‖</div>
              <div className="mt-0.5 font-mono-tabular text-base font-bold text-ink">
                {trace.gradNorm.toFixed(2)}
              </div>
            </div>
          </div>

          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-ink">Clase real objetivo (y)</span>
              <div className="flex gap-1.5">
                {([0, 1] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={yTrue === v}
                    onClick={() => setYTrue(v)}
                    className={`rounded-lg border px-3 py-1 font-mono-tabular text-sm font-semibold ${
                      yTrue === v ? "border-data-b bg-data-b text-white" : "border-line bg-canvas text-ink-secondary"
                    }`}
                  >
                    y = {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="bp-x1">x₁</label>
                  <span className="font-mono-tabular">{x1.toFixed(1)}</span>
                </div>
                <input id="bp-x1" type="range" min={-1} max={1} step={0.1} value={x1} onChange={(e) => setX1(Number(e.target.value))} className="lab-slider" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor="bp-x2">x₂</label>
                  <span className="font-mono-tabular">{x2.toFixed(1)}</span>
                </div>
                <input id="bp-x2" type="range" min={-1} max={1} step={0.1} value={x2} onChange={(e) => setX2(Number(e.target.value))} className="lab-slider" />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bp-lr" className="font-medium text-ink">Tasa de aprendizaje (η)</label>
                <span className="font-mono-tabular font-semibold text-data-a">{lr.toFixed(2)}</span>
              </div>
              <input id="bp-lr" type="range" min={0.05} max={0.6} step={0.05} value={lr} onChange={(e) => setLr(Number(e.target.value))} className="lab-slider" />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="bp-l2" className="font-medium text-ink">Regularización L2</label>
                <span className="font-mono-tabular font-semibold text-data-b">{l2.toFixed(2)}</span>
              </div>
              <input id="bp-l2" type="range" min={0} max={0.35} step={0.01} value={l2} onChange={(e) => setL2(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties} />
            </div>
          </div>

          <div className="rounded-xl border border-line bg-canvas p-3.5 space-y-2">
            <div className="text-sm font-semibold text-ink">Dropout (apagar neuronas ocultas)</div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={dropH1}
                onClick={() => setDropH1((v) => !v)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                  dropH1 ? "border-data-err bg-data-err/10 text-data-err" : "border-line bg-surface text-ink"
                }`}
              >
                {dropH1 ? "h₁ apagada" : "Apagar h₁"}
              </button>
              <button
                type="button"
                aria-pressed={dropH2}
                onClick={() => setDropH2((v) => !v)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                  dropH2 ? "border-data-err bg-data-err/10 text-data-err" : "border-line bg-surface text-ink"
                }`}
              >
                {dropH2 ? "h₂ apagada" : "Apagar h₂"}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={reset}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink-secondary"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar pesos
          </button>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Regla de la cadena</h3>
            <MathFormula display latex={"\\frac{\\partial L}{\\partial z_2} = \\hat{y} - y"} />
            <MathFormula display latex={"\\frac{\\partial L}{\\partial w_1} = \\frac{\\partial L}{\\partial z_2} \\cdot w_2 \\cdot (1 - a_1^2) \\cdot x + \\lambda w_1"} />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Por qué Dropout y L2 evitan memorizar</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              <strong>Dropout</strong> impide que unas neuronas dependan rígidamente de otras al
              apagar subconjuntos aleatorios en cada paso. <strong>L2 (weight decay)</strong>{" "}
              añade <MathFormula latex={"\\lambda w"} /> al gradiente para mantener los pesos
              pequeños y las fronteras suaves.
            </p>
          </div>
        </div>
      }
    />
  );
}
