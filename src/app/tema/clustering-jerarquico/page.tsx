"use client";

import { useMemo, useState } from "react";
import { ConceptTerm } from "@/components/concepts/ConceptTerm";
import { Dendrogram } from "@/components/lab/Dendrogram";
import { LabLayout, type GuidedChallenge } from "@/components/lab/LabLayout";
import { MathFormula } from "@/components/ui/MathFormula";
import { CLUSTER_COLORS } from "@/lib/ml/kmeans";
import {
  cutDendrogram,
  generateHierarchicalData,
  heightForK,
  runHierarchicalClustering,
  type HierDatasetId,
  type HierMetric,
  type LinkageType,
} from "@/lib/ml/unsupervised";

const W = 560;
const H = 315;
const PAD = 28;
const toX = (x: number) => PAD + ((x + 1) / 2) * (W - PAD * 2);
const toY = (y: number) => H - PAD - ((y + 1) / 2) * (H - PAD * 2);

const LINKAGE_LABELS: Record<LinkageType, { name: string; desc: string }> = {
  single: { name: "Single (mínimo)", desc: "Distancia entre los puntos más cercanos." },
  complete: { name: "Complete (máximo)", desc: "Distancia entre los puntos más lejanos." },
  average: { name: "Average (promedio)", desc: "Promedio de todas las parejas entre grupos." },
};

export default function ClusteringJerarquicoLabPage() {
  const [datasetId, setDatasetId] = useState<HierDatasetId>("grupos");
  const [linkage, setLinkage] = useState<LinkageType>("average");
  const [metric, setMetric] = useState<HierMetric>("euclidean");
  const [cutHeight, setCutHeight] = useState(0.55);

  const points = useMemo(
    () => generateHierarchicalData(datasetId, 19),
    [datasetId]
  );

  const hier = useMemo(
    () => runHierarchicalClustering(points, linkage, metric),
    [points, linkage, metric]
  );

  const safeCut = Math.min(hier.maxHeight * 1.05, Math.max(0.02, cutHeight));
  const cut = useMemo(
    () => cutDendrogram(hier.root, safeCut, points.length),
    [hier.root, safeCut, points.length]
  );

  const selectK = (targetK: number) => {
    setCutHeight(Number(heightForK(hier.root, targetK).toFixed(2)));
  };

  const challenges: GuidedChallenge[] = [
    {
      id: "efecto-cadena",
      title: "Efecto cadena en Single",
      description:
        "En Cadenas, usa Single Linkage y corta en K = 2 para separar ambos arcos.",
      observation:
        "Como Single solo mira los dos puntos más cercanos entre grupos, sigue la forma curva de cada arco sin cortarlos por la mitad.",
      apply: () => {
        setDatasetId("cadenas");
        setLinkage("single");
        setMetric("euclidean");
        const pts = generateHierarchicalData("cadenas", 19);
        const res = runHierarchicalClustering(pts, "single", "euclidean");
        setCutHeight(Number(heightForK(res.root, 2).toFixed(2)));
      },
    },
    {
      id: "compactos-complete",
      title: "Clústeres compactos (Complete)",
      description:
        "Cambia a Complete Linkage sobre Cadenas con K = 2 y compara con Single.",
      observation:
        "Complete evita alargar grupos porque penaliza la distancia máxima; suele preferir nubes esféricas y parte los arcos en mitades.",
      apply: () => {
        setDatasetId("cadenas");
        setLinkage("complete");
        setMetric("euclidean");
        const pts = generateHierarchicalData("cadenas", 19);
        const res = runHierarchicalClustering(pts, "complete", "euclidean");
        setCutHeight(Number(heightForK(res.root, 2).toFixed(2)));
      },
    },
    {
      id: "cortar-jerarquia",
      title: "Cambiar K sin re-entrenar",
      description:
        "Vuelve a Grupos y corta el mismo dendrograma para obtener exactamente 4 clústeres.",
      observation:
        "La gran ventaja jerárquica es que solo necesitas construir el árbol una vez: mover la línea horizontal revela subgrupos al instante.",
      apply: () => {
        setDatasetId("grupos");
        setLinkage("average");
        setMetric("euclidean");
        const pts = generateHierarchicalData("grupos", 19);
        const res = runHierarchicalClustering(pts, "average", "euclidean");
        setCutHeight(Number(heightForK(res.root, 4).toFixed(2)));
      },
    },
  ];

  return (
    <LabLayout
      moduleLabel="No Supervisado"
      title="Clustering Jerárquico"
      difficulty="Intermedio"
      conceptIds={["distancia-euclidiana", "distancia-manhattan"]}
      challenges={challenges}
      intuition={
        <p>
          En lugar de fijar K desde el principio, el clustering aglomerativo une paso a paso las
          parejas más cercanas usando distancia{" "}
          <ConceptTerm id="distancia-euclidiana">euclidiana</ConceptTerm> o{" "}
          <ConceptTerm id="distancia-manhattan">Manhattan</ConceptTerm>. Desliza la línea
          horizontal del <strong>dendrograma</strong> para cortar la jerarquía a cualquier altura.
        </p>
      }
      canvasSlot={
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "grupos", label: "3 grupos" },
                  { id: "cadenas", label: "Cadenas (arcos)" },
                  { id: "anillos", label: "Anillos" },
                ] as const
              ).map((ds) => (
                <button
                  key={ds.id}
                  type="button"
                  aria-pressed={datasetId === ds.id}
                  onClick={() => {
                    setDatasetId(ds.id);
                    const pts = generateHierarchicalData(ds.id, 19);
                    const res = runHierarchicalClustering(pts, linkage, metric);
                    setCutHeight(Number(heightForK(res.root, ds.id === "grupos" ? 3 : 2).toFixed(2)));
                  }}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                    datasetId === ds.id
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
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
                {points.map((p, idx) => {
                  const cid = cut.clusterIds[idx] ?? 0;
                  return (
                    <circle
                      key={idx}
                      cx={toX(p.x)}
                      cy={toY(p.y)}
                      r="7.2"
                      fill={CLUSTER_COLORS[cid % CLUSTER_COLORS.length]}
                      stroke="#FFFFFF"
                      strokeWidth="1.8"
                    />
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-ink">Dendrograma interactivo</h2>
              <span className="text-xs text-ink-muted">Haz clic para cambiar la altura de corte</span>
            </div>
            <Dendrogram
              root={hier.root}
              leafOrder={hier.leafOrder}
              cutHeight={safeCut}
              maxHeight={hier.maxHeight}
              clusterIds={cut.clusterIds}
              onCutHeightChange={setCutHeight}
            />
          </div>
        </div>
      }
      controlsSlot={
        <div className="rounded-2xl border border-line bg-surface p-4 sm:p-5 space-y-5">
          {/* Tipo de enlace */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Criterio de enlace (Linkage)</h2>
            <div className="space-y-2">
              {(["single", "complete", "average"] as LinkageType[]).map((lnk) => (
                <button
                  key={lnk}
                  type="button"
                  aria-pressed={linkage === lnk}
                  onClick={() => setLinkage(lnk)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                    linkage === lnk
                      ? "border-data-a bg-data-a/8 text-ink"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  <div className="text-sm font-semibold">{LINKAGE_LABELS[lnk].name}</div>
                  <div className="text-xs text-ink-muted">{LINKAGE_LABELS[lnk].desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Métrica */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-ink">Métrica de distancia</h2>
            <div className="grid grid-cols-2 gap-2">
              {(["euclidean", "manhattan"] as HierMetric[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={metric === m}
                  onClick={() => setMetric(m)}
                  className={`rounded-lg border px-3 py-2 text-sm font-medium ${
                    metric === m
                      ? "border-data-a bg-data-a text-white"
                      : "border-line bg-canvas text-ink-secondary"
                  }`}
                >
                  {m === "euclidean" ? "Euclidiana" : "Manhattan"}
                </button>
              ))}
            </div>
          </div>

          {/* Corte */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-sm">
              <label htmlFor="hier-cut" className="font-semibold text-ink">
                Altura de corte (h)
              </label>
              <span className="font-mono-tabular font-bold text-data-a">
                {safeCut.toFixed(2)}
              </span>
            </div>
            <input
              id="hier-cut"
              type="range"
              min={0.04}
              max={Number((hier.maxHeight * 1.05).toFixed(2))}
              step={0.02}
              value={safeCut}
              onChange={(e) => setCutHeight(Number(e.target.value))}
              className="lab-slider"
            />
            <div className="grid grid-cols-4 gap-1.5">
              {[2, 3, 4, 5].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => selectK(k)}
                  className={`rounded-lg border py-1.5 text-sm font-semibold ${
                    cut.clusterCount === k
                      ? "border-ink bg-ink text-white"
                      : "border-line bg-canvas text-ink-secondary hover:border-line-strong"
                  }`}
                >
                  K = {k}
                </button>
              ))}
            </div>
          </div>

          {/* Resumen */}
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink-secondary">Clústeres activos</span>
              <span className="font-mono-tabular text-xl font-bold text-data-ok">
                {cut.clusterCount}
              </span>
            </div>
            <div className="text-xs text-ink-muted">
              Tamaños:{" "}
              <span className="font-mono-tabular text-ink">
                {cut.clusterSizes.slice(0, 6).join(", ")}
                {cut.clusterSizes.length > 6 ? "…" : ""}
              </span>
            </div>
          </div>
        </div>
      }
      underTheHoodSlot={
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <h3 className="text-lg font-semibold text-ink">Distancias entre clústeres</h3>
            <MathFormula display latex={"d_{\\text{single}}(A,B) = \\min_{a\\in A, b\\in B} d(a,b)"} />
            <MathFormula display latex={"d_{\\text{complete}}(A,B) = \\max_{a\\in A, b\\in B} d(a,b)"} />
          </div>
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-ink">Cuándo elegirlo</h3>
            <ul className="space-y-2 text-sm text-ink-secondary leading-relaxed list-disc pl-5">
              <li>
                <strong className="text-ink">Exploración:</strong> no exige decidir K de antemano;
                el dendrograma revela toda la taxonomía de grupos.
              </li>
              <li>
                <strong className="text-ink">Coste computacional:</strong> escala cerca de{" "}
                <MathFormula latex={"O(n^2)"} />–<MathFormula latex={"O(n^3)"} />, ideal para
                conjuntos pequeños o medianos.
              </li>
            </ul>
          </div>
        </div>
      }
    />
  );
}
