"use client";

import { useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import {
  CNN_IMAGES,
  convolve2D,
  createCnnImage,
  getPatchProducts,
  KERNEL_PRESETS,
  maxPool2x2,
  type CnnImageId,
  type KernelPresetId,
  type Matrix2D,
} from "@/lib/ml/deep";

function activationColor(val: number, minVal: number, maxVal: number, relu: boolean): string {
  if (relu) {
    const t = maxVal > 1e-4 ? Math.max(0, Math.min(1, val / maxVal)) : 0;
    const r = Math.round(247 + (37 - 247) * t);
    const g = Math.round(248 + (99 - 248) * t);
    const b = Math.round(250 + (235 - 250) * t);
    return `rgb(${r},${g},${b})`;
  }
  const maxAbs = Math.max(Math.abs(minVal), Math.abs(maxVal), 1e-4);
  const n = Math.max(-1, Math.min(1, val / maxAbs));
  if (n >= 0) {
    const r = Math.round(247 + (37 - 247) * n);
    const g = Math.round(248 + (99 - 248) * n);
    const b = Math.round(250 + (235 - 250) * n);
    return `rgb(${r},${g},${b})`;
  }
  const t = -n;
  const r = Math.round(247 + (217 - 247) * t);
  const g = Math.round(248 + (119 - 248) * t);
  const b = Math.round(250 + (6 - 250) * t);
  return `rgb(${r},${g},${b})`;
}

export default function CnnLabPage() {
  const [imageId, setImageId] = useState<CnnImageId>("digit7");
  const [image, setImage] = useState<Matrix2D>(() => createCnnImage("digit7"));
  const [painting, setPainting] = useState<0 | 1 | null>(null);

  const [presetId, setPresetId] = useState<KernelPresetId>("sobel-x");
  const [kernel, setKernel] = useState<Matrix2D>(() =>
    KERNEL_PRESETS[0].kernel.map((r) => [...r])
  );
  const [padding, setPadding] = useState<0 | 1>(1);
  const [stride, setStride] = useState<1 | 2>(1);
  const [relu, setRelu] = useState(false);
  const [showPooling, setShowPooling] = useState(true);

  const [selectedCell, setSelectedCell] = useState<{ r: number; c: number }>({ r: 3, c: 5 });

  const conv = useMemo(
    () => convolve2D(image, kernel, { padding, stride, relu }),
    [image, kernel, padding, stride, relu]
  );

  const pooled = useMemo(() => maxPool2x2(conv.output), [conv.output]);

  const safeR = Math.min(selectedCell.r, conv.outSize - 1);
  const safeC = Math.min(selectedCell.c, conv.outSize - 1);

  const patch = useMemo(
    () => getPatchProducts(image, kernel, safeR, safeC, padding, stride),
    [image, kernel, safeR, safeC, padding, stride]
  );

  const handleTogglePixel = (r: number, c: number, forceVal?: 0 | 1) => {
    setImage((prev) =>
      prev.map((row, ri) =>
        ri === r
          ? row.map((v, ci) =>
              ci === c ? (forceVal !== undefined ? forceVal : v > 0.5 ? 0 : 1) : v
            )
          : row
      )
    );
  };

  const handleKernelEdit = (kr: number, kc: number, val: number) => {
    setKernel((prev) =>
      prev.map((row, ri) =>
        ri === kr ? row.map((v, ci) => (ci === kc ? val : v)) : row
      )
    );
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "sobel-vertical",
      title: "1. Detecta bordes verticales",
      description:
        "Aplica Sobel X sobre la Cruz para ver desaparecer la barra horizontal y brillar la vertical.",
      observation:
        "Como el kernel tiene −1/−2 a la izquierda y +1/+2 a la derecha, las zonas uniformes se cancelan a 0 y solo se activan los cambios bruscos de izquierda a derecha.",
      apply: () => {
        setImageId("cross");
        setImage(createCnnImage("cross"));
        setPresetId("sobel-x");
        setKernel(KERNEL_PRESETS[0].kernel.map((r) => [...r]));
        setPadding(1);
        setStride(1);
        setRelu(false);
        setSelectedCell({ r: 5, c: 4 });
      },
    },
    {
      id: "relu-effect",
      title: "2. Activa ReLU sobre la convolución",
      description:
        "Compara el mapa con valores positivos/negativos frente a ReLU (anula negativos).",
      observation:
        "Con ReLU las respuestas negativas (ámbar, borde claro→oscuro) se vuelven 0, dejando únicamente las activaciones positivas (azul, oscuro→claro).",
      apply: () => {
        setImageId("circle");
        setImage(createCnnImage("circle"));
        setPresetId("sobel-x");
        setKernel(KERNEL_PRESETS[0].kernel.map((r) => [...r]));
        setPadding(1);
        setStride(1);
        setRelu(true);
        setSelectedCell({ r: 5, c: 8 });
      },
    },
    {
      id: "stride-pooling",
      title: "3. Stride 2 + Max Pooling 2×2",
      description:
        "Comprime una imagen 12×12 en un mapa diminuto conservando las señales más fuertes.",
      observation:
        "Cada paso con Stride 2 y Padding 0 reduce drásticamente el tamaño espacial (12×12 → 5×5 → 2×2), igual que las capas profundas de una CNN real.",
      apply: () => {
        setImageId("digit7");
        setImage(createCnnImage("digit7"));
        setPresetId("laplacian");
        setKernel(KERNEL_PRESETS[2].kernel.map((r) => [...r]));
        setPadding(0);
        setStride(2);
        setRelu(true);
        setShowPooling(true);
        setSelectedCell({ r: 1, c: 2 });
      },
    },
  ];

  const activeOutVal = conv.output[safeR]?.[safeC] ?? 0;

  return (
    <LabLayout
      moduleLabel="Módulo 7 · Deep Learning Moderno"
      title="Redes Convolucionales (CNN)"
      difficulty="Intermedio"
      conceptIds={["convolucion-filtro", "epoca-batch", "vector-espacio", "parametro-hiperparametro"]}
      intuition={
        <p>
          Una CNN analiza imágenes deslizando una pequeña lupa numérica —un{" "}
          <ConceptTerm id="convolucion-filtro">filtro o kernel 3×3</ConceptTerm>— por cada posición. Multiplica celda por
          celda, suma el resultado y construye un <em>mapa de activación</em> que
          resalta rasgos concretos (bordes, esquinas o trazos). Haz clic o arrastra para
          pintar píxeles en la imagen 12×12 o inspeccionar cualquier celda de salida.
        </p>
      }
      canvasSlot={
        <div
          className="rounded-2xl border border-line bg-surface p-3 sm:p-4 space-y-4 select-none"
          onPointerUp={() => setPainting(null)}
          onPointerLeave={() => setPainting(null)}
        >
          {/* Image selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Imagen de entrada">
              {CNN_IMAGES.map((imgOpt) => (
                <button
                  key={imgOpt.id}
                  type="button"
                  onClick={() => {
                    setImageId(imgOpt.id);
                    setImage(createCnnImage(imgOpt.id));
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    imageId === imgOpt.id
                      ? "bg-ink text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {imgOpt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setImageId("custom");
                setImage(createCnnImage("custom"));
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs text-ink-secondary hover:text-data-err"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Limpiar</span>
            </button>
          </div>

          {/* Grids: Input 12x12 + Activation Map */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">Entrada 12×12</span>
                <span className="font-mono-tabular text-[11px] text-ink-muted">
                  Pinta píxeles
                </span>
              </div>
              <div
                className="grid gap-[1px] rounded-xl border border-line bg-line p-1 aspect-square touch-none"
                style={{ gridTemplateColumns: "repeat(12, minmax(0, 1fr))" }}
              >
                {image.map((row, r) =>
                  row.map((val, c) => {
                    const inPatch =
                      r >= patch.startR &&
                      r < patch.startR + 3 &&
                      c >= patch.startC &&
                      c < patch.startC + 3;
                    const shade = Math.round(255 - val * 225);
                    return (
                      <div
                        key={`${r}-${c}`}
                        onPointerDown={() => {
                          const target: 0 | 1 = val > 0.5 ? 0 : 1;
                          setPainting(target);
                          handleTogglePixel(r, c, target);
                        }}
                        onPointerEnter={() => {
                          if (painting !== null) handleTogglePixel(r, c, painting);
                        }}
                        style={{
                          backgroundColor: `rgb(${shade},${shade},${Math.min(255, shade + 6)})`,
                          boxShadow: inPatch ? "inset 0 0 0 1.5px #2563EB" : undefined,
                        }}
                        className="cursor-pointer rounded-[2px]"
                      />
                    );
                  })
                )}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-ink">
                  Mapa de activación ({conv.outSize}×{conv.outSize})
                </span>
                <span className="font-mono-tabular text-[11px] text-data-a">
                  ({safeR}, {safeC}) = {activeOutVal.toFixed(2)}
                </span>
              </div>
              <div
                className="grid gap-[1px] rounded-xl border border-line bg-line p-1 aspect-square"
                style={{
                  gridTemplateColumns: `repeat(${conv.outSize}, minmax(0, 1fr))`,
                }}
              >
                {conv.output.map((row, r) =>
                  row.map((val, c) => {
                    const isSelected = r === safeR && c === safeC;
                    return (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        onClick={() => setSelectedCell({ r, c })}
                        onMouseEnter={() => setSelectedCell({ r, c })}
                        aria-label={`Celda (${r}, ${c}) valor ${val.toFixed(2)}`}
                        style={{
                          backgroundColor: activationColor(val, conv.minVal, conv.maxVal, relu),
                          boxShadow: isSelected ? "inset 0 0 0 2px #111827" : undefined,
                        }}
                        className="rounded-[2px] cursor-pointer focus-visible:outline-none"
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Step-by-step cell calculation */}
          <div className="rounded-xl border border-line bg-canvas p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Cálculo de la ventana 3×3 en salida ({safeR}, {safeC})
              </span>
              <span className="font-mono-tabular text-xs font-semibold text-data-a">
                Σ = {patch.rawSum.toFixed(2)}
                {relu && patch.rawSum < 0 ? " → ReLU: 0.00" : ""}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 max-w-[340px] text-[10px] font-mono-tabular">
              {patch.pixels.map((pRow, kr) =>
                pRow.map((px, kc) => {
                  const kw = kernel[kr][kc];
                  const prod = patch.products[kr][kc];
                  return (
                    <div
                      key={`${kr}-${kc}`}
                      className="rounded-md border border-line bg-surface px-2 py-1 text-center"
                    >
                      <span className="text-ink-muted">
                        {px.toFixed(1)}×{kw.toFixed(1)}
                      </span>
                      <span
                        className={`block font-semibold ${
                          prod > 0.01 ? "text-data-a" : prod < -0.01 ? "text-data-b" : "text-ink-muted"
                        }`}
                      >
                        {prod >= 0 ? "+" : ""}
                        {prod.toFixed(2)}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Optional Max Pooling preview */}
          {showPooling && pooled.length > 0 && (
            <div className="flex items-center gap-4 rounded-xl border border-line bg-canvas p-3">
              <div
                className="grid gap-[1px] rounded-lg border border-line bg-line p-0.5 w-24 h-24 shrink-0"
                style={{ gridTemplateColumns: `repeat(${pooled[0].length}, minmax(0, 1fr))` }}
              >
                {pooled.map((row, r) =>
                  row.map((val, c) => (
                    <div
                      key={`pool-${r}-${c}`}
                      style={{
                        backgroundColor: activationColor(val, conv.minVal, conv.maxVal, relu),
                      }}
                      className="rounded-[2px]"
                    />
                  ))
                )}
              </div>
              <div className="space-y-1 text-xs">
                <p className="font-semibold text-ink">
                  Max Pooling 2×2 → {pooled.length}×{pooled[0].length}
                </p>
                <p className="text-ink-secondary leading-relaxed">
                  De cada bloque 2×2 conserva únicamente el valor máximo, reduciendo la
                  dimensión a la mitad y ganando tolerancia a pequeños desplazamientos.
                </p>
              </div>
            </div>
          )}
        </div>
      }
      controlsSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Filtro / Kernel 3×3
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {KERNEL_PRESETS.map((kp) => (
                <button
                  key={kp.id}
                  type="button"
                  onClick={() => {
                    setPresetId(kp.id);
                    setKernel(kp.kernel.map((r) => [...r]));
                  }}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    presetId === kp.id
                      ? "bg-data-a text-white"
                      : "border border-line bg-canvas text-ink-secondary hover:text-ink"
                  }`}
                >
                  {kp.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {kernel.map((row, kr) =>
                row.map((w, kc) => (
                  <input
                    key={`k-${kr}-${kc}`}
                    type="number"
                    step={0.5}
                    value={w}
                    onChange={(e) => handleKernelEdit(kr, kc, Number(e.target.value) || 0)}
                    aria-label={`Peso kernel fila ${kr + 1} columna ${kc + 1}`}
                    className="w-full rounded-lg border border-line bg-canvas py-2 text-center font-mono-tabular text-sm font-semibold text-ink focus:border-data-a focus:outline-none focus:ring-2 focus:ring-data-a/15"
                  />
                ))
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 border-t border-line pt-4 text-xs">
              <div className="space-y-1.5">
                <p className="font-medium text-ink">Padding</p>
                <div className="grid grid-cols-2 rounded-lg border border-line bg-subtle p-0.5">
                  {([0, 1] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPadding(p)}
                      className={`rounded-md py-1.5 font-mono-tabular font-medium ${
                        padding === p ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                      }`}
                    >
                      P = {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1.5">
                <p className="font-medium text-ink">Stride (paso)</p>
                <div className="grid grid-cols-2 rounded-lg border border-line bg-subtle p-0.5">
                  {([1, 2] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStride(s)}
                      className={`rounded-md py-1.5 font-mono-tabular font-medium ${
                        stride === s ? "bg-surface text-ink shadow-xs" : "text-ink-secondary"
                      }`}
                    >
                      S = {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 border-t border-line pt-4 text-xs text-ink-secondary">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={relu}
                  onChange={(e) => setRelu(e.target.checked)}
                  className="accent-data-a"
                />
                Activación ReLU
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showPooling}
                  onChange={(e) => setShowPooling(e.target.checked)}
                  className="accent-ink"
                />
                Max Pooling 2×2
              </label>
            </div>
          </div>

          {/* Pipeline dimensions readout */}
          <div className="rounded-2xl border border-line bg-surface p-5 space-y-2.5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Dimensiones de la capa
            </h2>
            <p className="font-mono-tabular text-sm font-semibold text-ink">
              12×12 → {conv.outSize}×{conv.outSize}
              {showPooling && pooled.length > 0 ? ` → ${pooled.length}×${pooled[0].length}` : ""}
            </p>
            <div className="flex items-center gap-3 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-data-a" /> Positivo
              </span>
              {!relu && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-data-b" /> Negativo
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm border border-line bg-canvas" /> Cero
              </span>
            </div>
            <p className="text-[11px] text-ink-muted pt-1">
              El <ConceptTerm id="parametro-hiperparametro">hiperparámetro</ConceptTerm>{" "}
              <em>padding</em> añade ceros en el borde para no encoger la imagen en cada capa.
            </p>
          </div>
        </div>
      }
      challenges={challenges}
      underTheHoodSlot={
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Convolución discreta 2D</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="(I * {\color{#2563EB}K})(r, c) = \sum_{u=0}^{2}\sum_{v=0}^{2} I(rS - P + u,\, cS - P + v)\,{\color{#2563EB}K}(u, v)"
                display
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-ink">Tamaño espacial de salida</h3>
            <div className="rounded-xl border border-line bg-surface px-4 py-3 text-center">
              <MathFormula
                latex="W_{\text{out}} = \left\lfloor \frac{W - K + 2{\color{#D97706}P}}{{\color{#2563EB}S}} \right\rfloor + 1"
                display
              />
            </div>
          </div>
        </div>
      }
    />
  );
}
