"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MetricCurve } from "@/components/lab/MetricCurve";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  DOMAIN_LIMIT,
  initOptimizerState,
  OPTIMIZER_LIST,
  stepOptimizer,
  SURFACE_LIST,
  SURFACES,
  type OptimizerId,
  type OptimizerState,
  type SurfaceId,
} from "@/lib/ml/optimization";

const MAX_STEPS = 120;

// Editorial contour ramp: cool slate-blue low valleys -> soft paper -> warm amber ridges
function lossToRgb(normalized: number): [number, number, number] {
  const t = Math.max(0, Math.min(1, Math.sqrt(normalized)));
  if (t < 0.5) {
    const u = t * 2;
    return [
      Math.round(219 + (247 - 219) * u),
      Math.round(234 + (248 - 234) * u),
      Math.round(254 + (250 - 254) * u),
    ];
  }
  const u = (t - 0.5) * 2;
  return [
    Math.round(247 + (253 - 247) * u),
    Math.round(248 + (230 - 248) * u),
    Math.round(250 + (194 - 250) * u),
  ];
}

export default function DescensoGradientePage() {
  const [surfaceId, setSurfaceId] = useState<SurfaceId>("bowl");
  const [start, setStart] = useState<{ x: number; y: number }>(SURFACES.bowl.defaultStart);
  const [lr, setLr] = useState(0.22);
  const [momentum, setMomentum] = useState(0.85);
  const [speed, setSpeed] = useState(12); // steps per second
  const [enabled, setEnabled] = useState<Record<OptimizerId, boolean>>({
    sgd: true,
    momentum: true,
    rmsprop: false,
    adam: true,
  });
  const [playing, setPlaying] = useState(false);

  const surface = SURFACES[surfaceId];

  const buildInitialStates = useCallback(
    (surfId: SurfaceId, pt: { x: number; y: number }) => {
      const s = SURFACES[surfId];
      return {
        sgd: initOptimizerState("sgd", pt.x, pt.y, s),
        momentum: initOptimizerState("momentum", pt.x, pt.y, s),
        rmsprop: initOptimizerState("rmsprop", pt.x, pt.y, s),
        adam: initOptimizerState("adam", pt.x, pt.y, s),
      } satisfies Record<OptimizerId, OptimizerState>;
    },
    []
  );

  const [states, setStates] = useState<Record<OptimizerId, OptimizerState>>(() =>
    buildInitialStates("bowl", SURFACES.bowl.defaultStart)
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const contourRef = useRef<HTMLCanvasElement | null>(null);

  const resetTo = useCallback(
    (surfId: SurfaceId, pt: { x: number; y: number }) => {
      setPlaying(false);
      setStates(buildInitialStates(surfId, pt));
    },
    [buildInitialStates]
  );

  const advanceOneStep = useCallback(() => {
    setStates((prev) => {
      const anyCanMove = OPTIMIZER_LIST.some(
        (opt) => enabled[opt.id] && !prev[opt.id].diverged && prev[opt.id].step < MAX_STEPS
      );
      if (!anyCanMove) {
        setPlaying(false);
        return prev;
      }
      const next = { ...prev };
      for (const opt of OPTIMIZER_LIST) {
        if (enabled[opt.id] && prev[opt.id].step < MAX_STEPS) {
          next[opt.id] = stepOptimizer(prev[opt.id], surface, lr, momentum);
        }
      }
      return next;
    });
  }, [enabled, lr, momentum, surface]);

  useEffect(() => {
    if (!playing) return;
    const interval = window.setInterval(advanceOneStep, Math.round(1000 / speed));
    return () => window.clearInterval(interval);
  }, [playing, speed, advanceOneStep]);

  // Cache contour background on offscreen canvas when surface changes
  useEffect(() => {
    if (typeof document === "undefined") return;
    let off = contourRef.current;
    if (!off) {
      off = document.createElement("canvas");
      contourRef.current = off;
    }
    const res = 240;
    off.width = res;
    off.height = res;
    const ctx = off.getContext("2d");
    if (!ctx) return;

    const img = ctx.createImageData(res, res);
    const data = img.data;
    const values = new Float32Array(res * res);
    let minV = Infinity;
    for (let gy = 0; gy < res; gy++) {
      const y = DOMAIN_LIMIT - ((gy + 0.5) / res) * (DOMAIN_LIMIT * 2);
      for (let gx = 0; gx < res; gx++) {
        const x = ((gx + 0.5) / res) * (DOMAIN_LIMIT * 2) - DOMAIN_LIMIT;
        const v = surface.fn(x, y);
        values[gy * res + gx] = v;
        if (v < minV) minV = v;
      }
    }

    const levels = 14;
    const bandValues = new Float32Array(res * res);
    for (let i = 0; i < res * res; i++) {
      const norm = Math.max(0, Math.min(1, (values[i] - minV) / surface.maxContour));
      bandValues[i] = Math.sqrt(norm) * levels;
    }

    for (let gy = 0; gy < res; gy++) {
      for (let gx = 0; gx < res; gx++) {
        const i = gy * res + gx;
        const norm = Math.max(0, Math.min(1, (values[i] - minV) / surface.maxContour));
        let [r, g, b] = lossToRgb(norm);

        // Uniform-thickness topographic contour lines using screen-space gradient
        const bv = bandValues[i];
        const dx = gx < res - 1 ? bandValues[i + 1] - bv : 0;
        const dy = gy < res - 1 ? bandValues[i + res] - bv : 0;
        const grad = Math.hypot(dx, dy);
        if (grad > 1e-4) {
          const distToLine = Math.abs(bv - Math.round(bv)) / grad;
          if (distToLine < 0.85) {
            const strength = Math.max(0, 1 - distToLine / 0.85) * 0.16;
            r = Math.round(r * (1 - strength) + 17 * strength);
            g = Math.round(g * (1 - strength) + 24 * strength);
            b = Math.round(b * (1 - strength) + 39 * strength);
          }
        }

        const idx = i * 4;
        data[idx] = r;
        data[idx + 1] = g;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [surface]);

  const paint = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = Math.max(220, Math.floor(container.clientWidth));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    if (contourRef.current) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(contourRef.current, 0, 0, size, size);
    }

    const toPx = (x: number, y: number) => ({
      x: ((x + DOMAIN_LIMIT) / (DOMAIN_LIMIT * 2)) * size,
      y: ((DOMAIN_LIMIT - y) / (DOMAIN_LIMIT * 2)) * size,
    });

    // Subtle axes
    ctx.strokeStyle = "rgba(17, 24, 39, 0.12)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(size / 2, 0);
    ctx.lineTo(size / 2, size);
    ctx.moveTo(0, size / 2);
    ctx.lineTo(size, size / 2);
    ctx.stroke();

    // Global minimum star/crosshair
    const gm = toPx(surface.globalMin.x, surface.globalMin.y);
    ctx.save();
    ctx.strokeStyle = "#059669";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(gm.x - 7, gm.y);
    ctx.lineTo(gm.x + 7, gm.y);
    ctx.moveTo(gm.x, gm.y - 7);
    ctx.lineTo(gm.x, gm.y + 7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gm.x, gm.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Start marker
    const sp = toPx(start.x, start.y);
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "#111827";
    ctx.stroke();

    // Optimizer trajectories
    for (const opt of OPTIMIZER_LIST) {
      if (!enabled[opt.id]) continue;
      const st = states[opt.id];
      if (st.path.length > 1) {
        ctx.beginPath();
        st.path.forEach((p, idx) => {
          const px = toPx(p.x, p.y);
          if (idx === 0) ctx.moveTo(px.x, px.y);
          else ctx.lineTo(px.x, px.y);
        });
        ctx.strokeStyle = opt.color;
        ctx.lineWidth = 2.2;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.stroke();
      }
      const cur = toPx(st.x, st.y);
      ctx.beginPath();
      ctx.arc(cur.x, cur.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = opt.color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();
    }
  }, [surface, start, enabled, states]);

  useEffect(() => {
    paint();
  }, [paint]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const ro = new ResizeObserver(() => paint());
    ro.observe(container);
    return () => ro.disconnect();
  }, [paint]);

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * (DOMAIN_LIMIT * 2) - DOMAIN_LIMIT;
    const y = DOMAIN_LIMIT - ((e.clientY - rect.top) / rect.height) * (DOMAIN_LIMIT * 2);
    const nextStart = {
      x: Math.max(-DOMAIN_LIMIT + 0.1, Math.min(DOMAIN_LIMIT - 0.1, x)),
      y: Math.max(-DOMAIN_LIMIT + 0.1, Math.min(DOMAIN_LIMIT - 0.1, y)),
    };
    setStart(nextStart);
    resetTo(surfaceId, nextStart);
  };

  const curveSeries = useMemo(
    () =>
      OPTIMIZER_LIST.filter((o) => enabled[o.id]).map((o) => ({
        id: o.id,
        label: o.label,
        color: o.color,
        values: states[o.id].losses,
      })),
    [enabled, states]
  );

  const currentStep = Math.max(
    ...OPTIMIZER_LIST.filter((o) => enabled[o.id]).map((o) => states[o.id].step),
    0
  );

  const challenges: GuidedChallenge[] = [
    {
      id: "zigzag-sgd",
      title: "1. Provoca zig-zag con α alta",
      description:
        "Sube la tasa de aprendizaje en el Valle elíptico y observa oscilar a SGD.",
      observation:
        "Como la pendiente en Y es mucho más empinada que en X, un paso demasiado grande hace que SGD rebote de pared a pared mientras Momentum y Adam amortiguan la oscilación.",
      apply: () => {
        const pt = { x: -1.85, y: 1.25 };
        setSurfaceId("bowl");
        setStart(pt);
        setLr(0.5);
        setMomentum(0.88);
        setEnabled({ sgd: true, momentum: true, rmsprop: false, adam: true });
        resetTo("bowl", pt);
        setPlaying(true);
      },
    },
    {
      id: "escape-local",
      title: "2. Escapa del mínimo local",
      description:
        "En Doble valle, compara cómo Momentum logra cruzar la colina central.",
      observation:
        "SGD se detiene en el primer valle poco profundo donde el gradiente se anula. Momentum conserva inercia acumulada y puede saltar al mínimo global más bajo.",
      apply: () => {
        const pt = { x: -1.75, y: 0.7 };
        setSurfaceId("double-valley");
        setStart(pt);
        setLr(0.28);
        setMomentum(0.92);
        setEnabled({ sgd: true, momentum: true, rmsprop: false, adam: false });
        resetTo("double-valley", pt);
        setPlaying(true);
      },
    },
    {
      id: "rosenbrock-race",
      title: "3. Carrera en Rosenbrock",
      description:
        "Enfrenta a los 4 optimizadores recorriendo el famoso valle curvo estrecho.",
      observation:
        "Los métodos adaptativos (RMSProp y Adam) normalizan el tamaño del paso en cada eje, permitiéndoles avanzar con estabilidad hacia la meta (1, 1).",
      apply: () => {
        const pt = { x: -1.45, y: 1.5 };
        setSurfaceId("rosenbrock");
        setStart(pt);
        setLr(0.12);
        setMomentum(0.85);
        setEnabled({ sgd: true, momentum: true, rmsprop: true, adam: true });
        resetTo("rosenbrock", pt);
        setPlaying(true);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="Módulo 1 · Fundamentos"
      title="Descenso de Gradiente"
      difficulty="Básico"
      conceptIds={[
        "derivada-pendiente",
        "gradiente",
        "learning-rate",
        "minimo-local-global",
        "funcion-perdida",
      ]}
      intuition={
        <p>
          Imagina bajar una montaña con niebla mirando solo la inclinación bajo tus pies.
          El <ConceptTerm id="gradiente">gradiente</ConceptTerm> señala la subida más
          pronunciada, así que damos pasos en sentido contrario. Haz clic en cualquier
          punto del mapa de curvas de nivel para soltar hasta cuatro optimizadores y
          comparar cómo influye la{" "}
          <ConceptTerm id="learning-rate">tasa de aprendizaje</ConceptTerm> en su ruta.
        </p>
      }
      canvasSlot={
        <div className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-3">
          {/* Surface selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Superficie de pérdida">
              {SURFACE_LIST.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSurfaceId(s.id);
                    setStart(s.defaultStart);
                    resetTo(s.id, s.defaultStart);
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    surfaceId === s.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink hover:border-line-strong"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <span className="font-mono-tabular text-[11px] text-ink-muted">
              Paso {currentStep} / {MAX_STEPS}
            </span>
          </div>

          {/* Contour Canvas */}
          <div
            ref={containerRef}
            className="relative w-full aspect-square overflow-hidden rounded-xl border border-line bg-canvas"
          >
            <canvas
              ref={canvasRef}
              onClick={handleCanvasClick}
              className="block h-full w-full cursor-crosshair touch-none"
              aria-label="Mapa de curvas de nivel interactivo de descenso de gradiente"
            />
          </div>

          {/* Playback bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 text-xs font-medium text-white hover:bg-ink/90 active:scale-[0.98] transition-transform"
              >
                {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span>{playing ? "Pausar" : "Ejecutar"}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  advanceOneStep();
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <StepForward className="h-3.5 w-3.5" />
                <span>Paso +1</span>
              </button>
              <button
                type="button"
                onClick={() => resetTo(surfaceId, start)}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:text-ink hover:bg-subtle"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reiniciar</span>
              </button>
            </div>
            <p className="text-[11px] text-ink-muted">
              Haz clic en el mapa para cambiar el punto inicial.
            </p>
          </div>
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Parámetros de optimización
            </h2>

            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Tasa de aprendizaje (α)</span>
                <span className="font-mono-tabular text-base font-semibold text-data-a">
                  {lr.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.02}
                max={0.65}
                step={0.02}
                value={lr}
                onChange={(e) => setLr(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#2563EB" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Inercia / Momentum (β)</span>
                <span className="font-mono-tabular text-sm font-semibold text-data-b">
                  {momentum.toFixed(2)}
                </span>
              </span>
              <input
                type="range"
                min={0.1}
                max={0.96}
                step={0.02}
                value={momentum}
                onChange={(e) => setMomentum(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#D97706" } as React.CSSProperties}
              />
            </label>

            <label className="block space-y-2">
              <span className="flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Velocidad de reproducción</span>
                <span className="font-mono-tabular text-xs font-semibold text-ink-secondary">
                  {speed} pasos/s
                </span>
              </span>
              <input
                type="range"
                min={2}
                max={30}
                step={2}
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                className="lab-slider"
                style={{ "--slider-accent": "#111827" } as React.CSSProperties}
              />
            </label>

            <div className="space-y-2 border-t border-line pt-4">
              <p className="text-sm font-medium text-ink">Optimizadores visibles</p>
              <div className="grid grid-cols-2 gap-2">
                {OPTIMIZER_LIST.map((opt) => {
                  const active = enabled[opt.id];
                  const st = states[opt.id];
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setEnabled((prev) => ({
                          ...prev,
                          [opt.id]: !prev[opt.id],
                        }))
                      }
                      className={`rounded-xl border p-2.5 text-left transition-colors ${
                        active
                          ? "border-line-strong bg-canvas"
                          : "border-line bg-surface opacity-55 hover:opacity-80"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: opt.color }}
                          />
                          {opt.label}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-ink-muted">
                          {st.diverged ? "div." : st.losses[st.losses.length - 1].toFixed(2)}
                        </span>
                      </div>
                      <span className="mt-1 block text-[10px] text-ink-muted leading-snug">
                        {opt.shortDesc}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Loss Curve */}
          <div className="rounded-2xl border border-line bg-surface p-5">
            <MetricCurve
              title="Pérdida L(x, y) por paso"
              xLabel="Paso"
              yLabel="Loss"
              series={curveSeries}
              maxPoints={Math.max(20, currentStep)}
            />
          </div>

          {/* Coordinates summary */}
          <div className="rounded-2xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between text-xs text-ink-secondary">
              <span>Superficie: <strong className="text-ink">{surface.label}</strong></span>
              <span className="font-mono-tabular text-[11px] text-data-ok">
                Meta ({surface.globalMin.x.toFixed(2)}, {surface.globalMin.y.toFixed(2)})
              </span>
            </div>
            <p className="mt-1 text-[11px] text-ink-muted">{surface.description}</p>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Reglas de actualización</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 space-y-3">
              <div>
                <p className="text-[11px] font-semibold text-data-a mb-1">SGD</p>
                <MathFormula latex="\theta_{t+1} = \theta_t - {\color{#2563EB}\alpha}\,\nabla L(\theta_t)" display />
              </div>
              <div className="border-t border-line pt-2.5">
                <p className="text-[11px] font-semibold text-data-b mb-1">Momentum</p>
                <MathFormula latex="v_{t+1} = {\color{#D97706}\beta} v_t - {\color{#2563EB}\alpha}\,\nabla L(\theta_t), \quad \theta_{t+1} = \theta_t + v_{t+1}" display />
              </div>
              <div className="border-t border-line pt-2.5">
                <p className="text-[11px] font-semibold text-ink mb-1">Adam (intuición)</p>
                <MathFormula latex="\theta_{t+1} = \theta_t - {\color{#2563EB}\alpha}\,\frac{\hat{m}_t}{\sqrt{\hat{v}_t} + \varepsilon}" display />
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Qué recordar en la práctica</h3>
            <ul className="space-y-2 text-sm text-ink-secondary list-disc pl-5 leading-relaxed">
              <li>
                <strong>Tasa α demasiado alta</strong> provoca oscilación o divergencia;
                demasiado baja estanca la convergencia.
              </li>
              <li>
                <strong>Momentum</strong> amortigua direcciones que cambian de signo (zig-zag)
                y acelera direcciones consistentes.
              </li>
              <li>
                <strong>Adam y RMSProp</strong> escalan el paso individualmente por cada parámetro,
                lo que los convierte en el punto de partida estándar para entrenar redes neuronales.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
