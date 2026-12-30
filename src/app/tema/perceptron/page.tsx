"use client";

import { useCallback, useMemo, useState } from "react";
import { Play, RotateCcw } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { InteractiveCanvas2D } from "@/components/lab/InteractiveCanvas2D";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  getLogicGatePoints,
  predictPerceptron,
  stepPerceptronEpoch,
  type LogicGateId,
  type PerceptronWeights,
} from "@/lib/ml/mlp";

const INITIAL_W: PerceptronWeights = { w1: 0.4, w2: -0.6, b: 0.2 };

export default function PerceptronLabPage() {
  const [gate, setGate] = useState<LogicGateId>("and");
  const [weights, setWeights] = useState<PerceptronWeights>(INITIAL_W);
  const [lr, setLr] = useState(0.3);
  const [epochs, setEpochs] = useState(0);

  const points = useMemo(() => getLogicGatePoints(gate), [gate]);

  const rows = useMemo(
    () =>
      points.map((p) => {
        const res = predictPerceptron(weights, p.x, p.y);
        return { p, ...res, ok: res.label === p.label };
      }),
    [points, weights]
  );

  const correctCount = rows.filter((r) => r.ok).length;

  const predictProb = useCallback(
    (x: number, y: number) => predictPerceptron(weights, x, y).prob,
    [weights]
  );

  const drawOverlay = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      toPx: (x: number, y: number) => { x: number; y: number }
    ) => {
      // Frontera exacta w1*x + w2*y + b = 0
      const { w1, w2, b } = weights;
      if (Math.hypot(w1, w2) < 1e-4) return;

      ctx.save();
      ctx.strokeStyle = "#111827";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      if (Math.abs(w2) > Math.abs(w1)) {
        const y1 = (-b - w1 * -1) / w2;
        const y2 = (-b - w1 * 1) / w2;
        const p1 = toPx(-1, y1);
        const p2 = toPx(1, y2);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      } else {
        const x1 = (-b - w2 * -1) / w1;
        const x2 = (-b - w2 * 1) / w1;
        const p1 = toPx(x1, -1);
        const p2 = toPx(x2, 1);
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
      ctx.stroke();

      // Vector de pesos desde el punto más cercano de la recta al origen
      const norm2 = w1 * w1 + w2 * w2;
      const ox = (-b * w1) / norm2;
      const oy = (-b * w2) / norm2;
      const len = Math.min(0.45, Math.max(0.22, Math.sqrt(norm2) * 0.25));
      const ux = (w1 / Math.sqrt(norm2)) * len;
      const uy = (w2 / Math.sqrt(norm2)) * len;
      const start = toPx(ox, oy);
      const end = toPx(ox + ux, oy + uy);

      ctx.strokeStyle = "#D97706";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(start.x, start.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      // Punta de flecha
      const ang = Math.atan2(end.y - start.y, end.x - start.x);
      ctx.fillStyle = "#D97706";
      ctx.beginPath();
      ctx.moveTo(end.x, end.y);
      ctx.lineTo(end.x - 10 * Math.cos(ang - 0.45), end.y - 10 * Math.sin(ang - 0.45));
      ctx.lineTo(end.x - 10 * Math.cos(ang + 0.45), end.y - 10 * Math.sin(ang + 0.45));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    [weights]
  );

  const runEpochs = (count: number) => {
    let curr = weights;
    let added = 0;
    for (let i = 0; i < count; i++) {
      const res = stepPerceptronEpoch(points, curr, lr);
      curr = res.next;
      added++;
      if (res.errors === 0) break;
    }
    setWeights(curr);
    setEpochs((e) => e + added);
  };

  const reset = (nextGate = gate) => {
    setGate(nextGate);
    setWeights(INITIAL_W);
    setEpochs(0);
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "separar-and",
      title: "Separar AND en pocos pasos",
      description:
        "Entrena el perceptrón desde pesos iniciales alejados hasta alcanzar 4/4 en AND.",
      observation:
        "Como AND es linealmente separable, el teorema de convergencia garantiza que la recta encontrará una solución perfecta en pocas épocas.",
      apply: () => {
        const pts = getLogicGatePoints("and");
        let curr = { w1: -0.3, w2: 0.4, b: 0.3 };
        let used = 0;
        for (let i = 0; i < 12; i++) {
          const res = stepPerceptronEpoch(pts, curr, 0.3);
          curr = res.next;
          used++;
          if (res.errors === 0) break;
        }
        setGate("and");
        setLr(0.3);
        setWeights(curr);
        setEpochs(used);
      },
    },
    {
      id: "mover-sesgo",
      title: "Desplazar la frontera con b",
      description:
        "En OR, fija w₁ = 1, w₂ = 1 y comprueba cómo el sesgo b mueve la recta en paralelo.",
      observation:
        "Los pesos controlan la inclinación de la recta y el sesgo b la traslada sin rotarla hasta dejar solo el punto (−, −) en la clase azul.",
      apply: () => {
        setGate("or");
        setWeights({ w1: 1.0, w2: 1.0, b: 0.35 });
        setEpochs(0);
      },
    },
    {
      id: "muro-xor",
      title: "El muro histórico de XOR",
      description:
        "Carga XOR y ejecuta 10 épocas de entrenamiento para intentar separar diagonales opuestas.",
      observation:
        "Ninguna línea recta puede separar (0,1),(1,0) de (0,0),(1,1): el perceptrón nunca supera 3/4. Esta limitación impulsó las redes multicapa (MLP).",
      apply: () => {
        const pts = getLogicGatePoints("xor");
        let curr = { w1: 0.5, w2: 0.2, b: -0.1 };
        for (let i = 0; i < 10; i++) {
          curr = stepPerceptronEpoch(pts, curr, 0.35).next;
        }
        setGate("xor");
        setLr(0.35);
        setWeights(curr);
        setEpochs(10);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Redes Neuronales"
      title="El Perceptrón Clásico"
      difficulty="Básico"
      conceptIds={["vector-espacio", "frontera-decision", "learning-rate"]}
      challenges={challenges}
      intuition={
        <p>
          Una sola neurona calcula una suma ponderada y la corta con una línea recta: es su{" "}
          <ConceptTerm id="frontera-decision">frontera de decisión</ConceptTerm>. La flecha
          ámbar representa el <ConceptTerm id="vector-espacio">vector de pesos</ConceptTerm>{" "}
          apuntando hacia la clase 1. Prueba las compuertas lógicas y comprueba por qué no puede
          resolver <strong>XOR</strong>.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              {(["and", "or", "nand", "xor"] as LogicGateId[]).map((g) => (
                <button
                  key={g}
                  type="button"
                  aria-pressed={gate === g}
                  onClick={() => reset(g)}
                  className={`rounded-lg border px-3.5 py-1.5 text-sm font-semibold uppercase transition-colors ${
                    gate === g
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>

            <InteractiveCanvas2D
              points={points}
              predictProb1={predictProb}
              mode="probe"
              probe={null}
              drawOverlay={drawOverlay}
              heatmapKey={`${gate}-${weights.w1.toFixed(3)}-${weights.w2.toFixed(3)}-${weights.b.toFixed(3)}`}
            />
          </div>

          {/* Tabla de verdad */}
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-2.5">
            <h2 className="text-base font-semibold text-ink">
              Tabla de verdad ({gate.toUpperCase()})
            </h2>
            <div className="overflow-x-auto rounded-xl border border-line bg-canvas">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-subtle/60 text-ink-secondary">
                  <tr>
                    <th className="px-3 py-2 font-medium">x₁</th>
                    <th className="px-3 py-2 font-medium">x₂</th>
                    <th className="px-3 py-2 font-medium">z = w·x + b</th>
                    <th className="px-3 py-2 font-medium">Real</th>
                    <th className="px-3 py-2 font-medium">Pred.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line font-mono-tabular">
                  {rows.map((r, i) => (
                    <tr key={i} className={r.ok ? "" : "bg-data-err/5"}>
                      <td className="px-3 py-2">{r.p.x > 0 ? "+1" : "−1"}</td>
                      <td className="px-3 py-2">{r.p.y > 0 ? "+1" : "−1"}</td>
                      <td className="px-3 py-2">{r.z.toFixed(2)}</td>
                      <td className="px-3 py-2 font-semibold">{r.p.label}</td>
                      <td
                        className={`px-3 py-2 font-semibold ${
                          r.ok ? "text-data-ok" : "text-data-err"
                        }`}
                      >
                        {r.label} {r.ok ? "✓" : "✗"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Aciertos</div>
              <div
                className={`mt-1 font-mono-tabular text-2xl font-bold ${
                  correctCount === 4 ? "text-data-ok" : "text-data-b"
                }`}
              >
                {correctCount} / 4
              </div>
            </div>
            <div className="rounded-xl border border-line bg-canvas p-3">
              <div className="text-xs text-ink-muted">Épocas</div>
              <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                {epochs}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => runEpochs(1)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-data-a/35 bg-data-a/10 px-3 py-2 text-sm font-semibold text-data-a"
            >
              <Play className="h-4 w-4" /> 1 época
            </button>
            <button
              type="button"
              onClick={() => runEpochs(10)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-data-a bg-data-a px-3 py-2 text-sm font-semibold text-white"
            >
              <Play className="h-4 w-4" /> 10 épocas
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="p-w1" className="font-medium text-ink">Peso w₁ (eje X)</label>
                <span className="font-mono-tabular font-semibold text-ink">{weights.w1.toFixed(2)}</span>
              </div>
              <input
                id="p-w1"
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={weights.w1}
                onChange={(e) => setWeights((w) => ({ ...w, w1: Number(e.target.value) }))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="p-w2" className="font-medium text-ink">Peso w₂ (eje Y)</label>
                <span className="font-mono-tabular font-semibold text-ink">{weights.w2.toFixed(2)}</span>
              </div>
              <input
                id="p-w2"
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={weights.w2}
                onChange={(e) => setWeights((w) => ({ ...w, w2: Number(e.target.value) }))}
                className="lab-slider"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="p-b" className="font-medium text-ink">Sesgo (b)</label>
                <span className="font-mono-tabular font-semibold text-data-b">{weights.b.toFixed(2)}</span>
              </div>
              <input
                id="p-b"
                type="range"
                min={-2}
                max={2}
                step={0.05}
                value={weights.b}
                onChange={(e) => setWeights((w) => ({ ...w, b: Number(e.target.value) }))}
                className="lab-slider"
                style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties}
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <label htmlFor="p-lr" className="font-medium text-ink">Tasa de aprendizaje (η)</label>
                <span className="font-mono-tabular font-semibold text-data-a">{lr.toFixed(2)}</span>
              </div>
              <input
                id="p-lr"
                type="range"
                min={0.05}
                max={0.8}
                step={0.05}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="lab-slider"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => reset(gate)}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink-secondary"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reiniciar pesos
          </button>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Regla de Rosenblatt (1958)</h3>
            <MathFormula display latex={"\\hat{y} = \\mathbb{1}(w_1 x_1 + w_2 x_2 + b \\ge 0)"} />
            <MathFormula display latex={"w \\leftarrow w + \\eta\\,(y - \\hat{y})\\,x"} />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Por qué nació el Deep Learning</h3>
            <p className="text-sm text-ink-secondary leading-relaxed">
              Un solo perceptrón solo puede dibujar un hiperplano lineal. Al apilar neuronas en
              capas ocultas con funciones de activación no lineales (MLP), la red combina varias
              rectas para resolver XOR y fronteras arbitrariamente complejas.
            </p>
          </div>
        </div>
      }
    />
  );
}
