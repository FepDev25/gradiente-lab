"use client";

import { useMemo, useState } from "react";
import { Eraser } from "lucide-react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import { CLUSTER_COLORS, type Point2D } from "@/lib/ml/kmeans";
import {
  fitIsolationForest2D,
  generateAnomalyData,
  generateHighDimClusters,
  runNeighborhoodEmbedding,
  type HighDimPresetId,
} from "@/lib/ml/unsupervised";

type TabMode = "embedding" | "anomaly";

const W = 560;
const H = 350;
const PAD = 28;
const toX = (x: number) => PAD + ((x + 1) / 2) * (W - PAD * 2);
const toY = (y: number) => H - PAD - ((y + 1) / 2) * (H - PAD * 2);

export default function TsneUmapLabPage() {
  const [tab, setTab] = useState<TabMode>("embedding");

  // t-SNE / UMAP state
  const [method, setMethod] = useState<"tsne" | "umap">("tsne");
  const [hdPreset, setHdPreset] = useState<HighDimPresetId>("esferas");
  const [perplexity, setPerplexity] = useState(14);

  const hdData = useMemo(
    () => generateHighDimClusters(hdPreset, 53),
    [hdPreset]
  );
  const embedding = useMemo(
    () =>
      runNeighborhoodEmbedding(hdData, {
        method,
        perplexity,
        iterations: 95,
        seed: 61,
      }),
    [hdData, method, perplexity]
  );

  // Isolation Forest state
  const [isoPreset, setIsoPreset] = useState<"nube" | "dos-grupos">("nube");
  const [nTrees, setNTrees] = useState(32);
  const [threshold, setThreshold] = useState(0.6);
  const [customPts, setCustomPts] = useState<Point2D[]>([]);

  const isoPoints = useMemo(() => {
    const base = generateAnomalyData(isoPreset, 73);
    return customPts.length > 0 ? [...base, ...customPts] : base;
  }, [isoPreset, customPts]);

  const isoModel = useMemo(
    () => fitIsolationForest2D(isoPoints, { nTrees, threshold, seed: 89 }),
    [isoPoints, nTrees, threshold]
  );

  const anomalyCount = isoModel.anomalyFlags.filter(Boolean).length;
  const lastAddedScore =
    customPts.length > 0
      ? isoModel.scores[isoPoints.length - 1]
      : null;

  const challenges: GuidedChallenge[] = [
    {
      id: "perplejidad-baja",
      title: "Perplejidad muy baja",
      description:
        "En t-SNE, baja la perplejidad a 4 y mira cómo se rompen los vecindarios.",
      observation:
        "Con muy pocos vecinos por punto, t-SNE solo atiende parejas inmediatas y puede fragmentar un mismo grupo en islas artificiales.",
      apply: () => {
        setTab("embedding");
        setMethod("tsne");
        setHdPreset("esferas");
        setPerplexity(4);
      },
    },
    {
      id: "umap-global",
      title: "UMAP y estructura global",
      description:
        "Carga Jerarquía 4D con UMAP y compara la preservación de vecinos frente a t-SNE.",
      observation:
        "Los dos pares de grupos cercanos en 4D suelen mantenerse agrupados también en el plano 2D con buena separación entre macro-grupos.",
      apply: () => {
        setTab("embedding");
        setMethod("umap");
        setHdPreset("jerarquia");
        setPerplexity(18);
      },
    },
    {
      id: "aislar-anomalias",
      title: "Isolation Forest en acción",
      description:
        "Pasa a Anomalías y haz clic en una esquina vacía para añadir un punto raro.",
      observation:
        "Los puntos aislados requieren muy pocos cortes aleatorios para quedarse solos en una hoja, por eso reciben un score de anomalía alto (> 0.60).",
      apply: () => {
        setTab("anomaly");
        setIsoPreset("dos-grupos");
        setNTrees(40);
        setThreshold(0.58);
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="No Supervisado"
      title="t-SNE, UMAP y Anomalías"
      difficulty="Avanzado"
      conceptIds={["similitud-coseno", "maldicion-dimensionalidad", "outlier", "parametro-hiperparametro"]}
      challenges={challenges}
      intuition={
        <p>
          Cuando los datos viven en <ConceptTerm id="maldicion-dimensionalidad">muchas dimensiones</ConceptTerm>, <strong>t-SNE</strong> y{" "}
          <strong>UMAP</strong> los proyectan a 2D intentando conservar quién es vecino de quién
          según el <ConceptTerm id="parametro-hiperparametro">hiperparámetro</ConceptTerm> de
          perplejidad. En la segunda pestaña, <strong>Isolation Forest</strong> detecta cada{" "}
          <ConceptTerm id="outlier">outlier</ConceptTerm> midiendo qué tan rápido queda aislado
          por cortes aleatorios.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2 rounded-2xl border border-line bg-surface p-2">
            <button
              type="button"
              aria-pressed={tab === "embedding"}
              onClick={() => setTab("embedding")}
              className={`flex-1 min-w-[180px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                tab === "embedding" ? "bg-data-a text-white" : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              t-SNE / UMAP (4D → 2D)
            </button>
            <button
              type="button"
              aria-pressed={tab === "anomaly"}
              onClick={() => setTab("anomaly")}
              className={`flex-1 min-w-[180px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                tab === "anomaly" ? "bg-data-err text-white" : "text-ink-secondary hover:bg-subtle"
              }`}
            >
              Anomalías (Isolation Forest)
            </button>
          </div>

          {tab === "embedding" ? (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "esferas", label: "Esferas 4D" },
                    { id: "anillos", label: "Anillos 4D" },
                    { id: "jerarquia", label: "Jerarquía 4D" },
                  ] as const
                ).map((ds) => (
                  <button
                    key={ds.id}
                    type="button"
                    aria-pressed={hdPreset === ds.id}
                    onClick={() => setHdPreset(ds.id)}
                    className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                      hdPreset === ds.id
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
                  <line x1={PAD} y1={toY(0)} x2={W - PAD} y2={toY(0)} stroke="#E2E6EC" />
                  <line x1={toX(0)} y1={PAD} x2={toX(0)} y2={H - PAD} stroke="#E2E6EC" />
                  {embedding.points2D.map((p, idx) => (
                    <circle
                      key={idx}
                      cx={toX(p.x)}
                      cy={toY(p.y)}
                      r="6"
                      fill={CLUSTER_COLORS[p.group % CLUSTER_COLORS.length]}
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                    />
                  ))}
                </svg>
              </div>
              <p className="text-xs text-ink-muted">
                64 puntos originales en ℝ⁴ coloreados por su grupo real para comprobar si la
                proyección 2D los mantiene juntos y separados.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: "nube", label: "Una nube" },
                      { id: "dos-grupos", label: "Dos grupos" },
                    ] as const
                  ).map((ds) => (
                    <button
                      key={ds.id}
                      type="button"
                      aria-pressed={isoPreset === ds.id}
                      onClick={() => {
                        setIsoPreset(ds.id);
                        setCustomPts([]);
                      }}
                      className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                        isoPreset === ds.id
                          ? "border-data-a bg-data-a text-white"
                          : "border-line bg-canvas text-ink-secondary"
                      }`}
                    >
                      {ds.label}
                    </button>
                  ))}
                </div>
                {customPts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCustomPts([])}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-sm text-ink-secondary"
                  >
                    <Eraser className="h-3.5 w-3.5" /> Limpiar ({customPts.length})
                  </button>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-line bg-canvas">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="w-full h-auto block cursor-crosshair"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const px = ((e.clientX - rect.left) / rect.width) * W;
                    const py = ((e.clientY - rect.top) / rect.height) * H;
                    const x = Math.max(-0.96, Math.min(0.96, ((px - PAD) / (W - PAD * 2)) * 2 - 1));
                    const y = Math.max(-0.96, Math.min(0.96, ((H - PAD - py) / (H - PAD * 2)) * 2 - 1));
                    setCustomPts((prev) => [...prev, { x, y }]);
                  }}
                >
                  {/* Cortes de muestra del primer árbol */}
                  {isoModel.sampleSplits.map((sp, i) =>
                    sp.axis === 0 ? (
                      <line
                        key={i}
                        x1={toX(sp.value)}
                        y1={PAD}
                        x2={toX(sp.value)}
                        y2={H - PAD}
                        stroke="#94A3B8"
                        strokeOpacity="0.22"
                        strokeDasharray="3 3"
                      />
                    ) : (
                      <line
                        key={i}
                        x1={PAD}
                        y1={toY(sp.value)}
                        x2={W - PAD}
                        y2={toY(sp.value)}
                        stroke="#94A3B8"
                        strokeOpacity="0.22"
                        strokeDasharray="3 3"
                      />
                    )
                  )}

                  {isoPoints.map((p, idx) => {
                    const isAnom = isoModel.anomalyFlags[idx];
                    return (
                      <g key={idx}>
                        {isAnom && (
                          <circle
                            cx={toX(p.x)}
                            cy={toY(p.y)}
                            r="10"
                            fill="none"
                            stroke="#DC2626"
                            strokeWidth="2"
                          />
                        )}
                        <circle
                          cx={toX(p.x)}
                          cy={toY(p.y)}
                          r={isAnom ? 5.8 : 4.8}
                          fill={isAnom ? "#DC2626" : "#2563EB"}
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>
              <p className="text-xs text-ink-muted">
                Haz clic en cualquier zona para probar si Isolation Forest la marca como anomalía.
              </p>
            </div>
          )}
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {tab === "embedding" ? (
            <>
              <div className="space-y-2">
                <h2 className="text-base font-semibold text-ink">Algoritmo de proyección</h2>
                <div className="grid grid-cols-2 gap-2">
                  {(["tsne", "umap"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      aria-pressed={method === m}
                      onClick={() => setMethod(m)}
                      className={`rounded-lg border px-3 py-2 text-sm font-semibold uppercase ${
                        method === m
                          ? "border-data-a bg-data-a text-white"
                          : "border-line bg-canvas text-ink-secondary"
                      }`}
                    >
                      {m === "tsne" ? "t-SNE" : "UMAP"}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <label htmlFor="emb-perp" className="font-medium text-ink">
                    {method === "tsne" ? "Perplejidad" : "Vecinos locales (n_neighbors)"}
                  </label>
                  <span className="font-mono-tabular font-semibold text-data-a">
                    {perplexity}
                  </span>
                </div>
                <input
                  id="emb-perp"
                  type="range"
                  min={4}
                  max={32}
                  step={2}
                  value={perplexity}
                  onChange={(e) => setPerplexity(Number(e.target.value))}
                  className="lab-slider"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Preservación 5-NN</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-ok">
                    {(embedding.localPreservation * 100).toFixed(1)} %
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Separación grupos</div>
                  <div className="mt-1 font-mono-tabular text-xl font-bold text-data-a">
                    {embedding.separationScore.toFixed(2)}×
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="iso-trees" className="font-medium text-ink">
                      Árboles de aislamiento
                    </label>
                    <span className="font-mono-tabular font-semibold text-data-a">
                      {nTrees}
                    </span>
                  </div>
                  <input
                    id="iso-trees"
                    type="range"
                    min={10}
                    max={60}
                    step={2}
                    value={nTrees}
                    onChange={(e) => setNTrees(Number(e.target.value))}
                    className="lab-slider"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <label htmlFor="iso-thresh" className="font-medium text-ink">
                      Umbral de anomalía (score)
                    </label>
                    <span className="font-mono-tabular font-semibold text-data-err">
                      {threshold.toFixed(2)}
                    </span>
                  </div>
                  <input
                    id="iso-thresh"
                    type="range"
                    min={0.45}
                    max={0.75}
                    step={0.01}
                    value={threshold}
                    onChange={(e) => setThreshold(Number(e.target.value))}
                    className="lab-slider"
                    style={{ "--slider-accent": "var(--data-err)" } as React.CSSProperties}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Anomalías detectadas</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-data-err">
                    {anomalyCount} / {isoPoints.length}
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-canvas p-3">
                  <div className="text-xs text-ink-muted">Último punto</div>
                  <div className="mt-1 font-mono-tabular text-2xl font-bold text-ink">
                    {lastAddedScore !== null ? lastAddedScore.toFixed(2) : "—"}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Score de Isolation Forest</h3>
            <MathFormula
              display
              latex={"s(x, n) = 2^{-\\frac{\\mathbb{E}[h(x)]}{c(n)}}"}
            />
            <p className="text-sm text-ink-secondary leading-relaxed">
              Si la profundidad media <MathFormula latex={"\\mathbb{E}[h(x)]"} /> es muy corta, el
              exponente se acerca a 0 y <MathFormula latex={"s \\to 1"} /> (anomalía clara).
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Notas sobre t-SNE y UMAP</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Visualización, no distancias absolutas:</strong> el
                tamaño aparente de un grupo en t-SNE puede engañar; revisa siempre la preservación
                de vecinos.
              </li>
              <li>
                <strong className="text-ink">UMAP:</strong> suele ser más rápido y conservar mejor
                la estructura global, además de permitir proyectar puntos nuevos.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
