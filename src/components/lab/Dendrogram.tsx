"use client";

import { useMemo } from "react";
import { CLUSTER_COLORS } from "@/lib/ml/kmeans";
import type { DendrogramNode } from "@/lib/ml/unsupervised";

interface DendrogramProps {
  root: DendrogramNode;
  leafOrder: number[];
  cutHeight: number;
  maxHeight: number;
  clusterIds: number[];
  onCutHeightChange: (h: number) => void;
}

const W = 600;
const H = 225;
const PAD_L = 46;
const PAD_R = 20;
const PAD_T = 22;
const PAD_B = 26;

interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

export function Dendrogram({
  root,
  leafOrder,
  cutHeight,
  maxHeight,
  clusterIds,
  onCutHeightChange,
}: DendrogramProps) {
  const safeMax = Math.max(0.1, maxHeight * 1.08);
  const leafCount = Math.max(1, leafOrder.length);

  const leafXMap = useMemo(() => {
    const map = new Map<number, number>();
    leafOrder.forEach((ptIdx, pos) => {
      const px =
        PAD_L +
        ((pos + 0.5) / leafCount) * (W - PAD_L - PAD_R);
      map.set(ptIdx, px);
    });
    return map;
  }, [leafOrder, leafCount]);

  const toY = (h: number) =>
    H - PAD_B - (Math.min(safeMax, Math.max(0, h)) / safeMax) * (H - PAD_T - PAD_B);

  const fromPy = (py: number) => {
    const ratio = (H - PAD_B - py) / (H - PAD_T - PAD_B);
    return Math.max(0.02, Math.min(safeMax, ratio * safeMax));
  };

  const segments = useMemo(() => {
    const out: Segment[] = [];

    const visit = (node: DendrogramNode): { x: number; y: number } => {
      if (!node.left || !node.right) {
        const ptIdx = node.pointIndices[0] ?? 0;
        return { x: leafXMap.get(ptIdx) ?? PAD_L, y: toY(0) };
      }

      const l = visit(node.left);
      const r = visit(node.right);
      const y = toY(node.height);
      const isBelowCut = node.height <= cutHeight;
      const cid = clusterIds[node.pointIndices[0] ?? 0] ?? 0;
      const color = isBelowCut
        ? CLUSTER_COLORS[cid % CLUSTER_COLORS.length]
        : "#94A3B8";

      out.push({ x1: l.x, y1: l.y, x2: l.x, y2: y, color });
      out.push({ x1: r.x, y1: r.y, x2: r.x, y2: y, color });
      out.push({ x1: l.x, y1: y, x2: r.x, y2: y, color });
      return { x: 0.5 * (l.x + r.x), y };
    };

    visit(root);
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, leafXMap, cutHeight, clusterIds, safeMax]);

  const cutY = toY(cutHeight);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-canvas">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto block cursor-ns-resize"
        role="img"
        aria-label="Dendrograma interactivo; haz clic para ajustar la altura de corte"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const py = ((e.clientY - rect.top) / rect.height) * H;
          onCutHeightChange(Number(fromPy(py).toFixed(2)));
        }}
      >
        {/* Rejilla de alturas */}
        {[0, safeMax * 0.33, safeMax * 0.66, safeMax].map((hv, i) => (
          <g key={i}>
            <line
              x1={PAD_L}
              y1={toY(hv)}
              x2={W - PAD_R}
              y2={toY(hv)}
              stroke="#E2E6EC"
              strokeWidth="1"
            />
            <text
              x={PAD_L - 8}
              y={toY(hv) + 4}
              textAnchor="end"
              className="font-mono-tabular text-xs fill-ink-muted"
            >
              {hv.toFixed(2)}
            </text>
          </g>
        ))}

        {/* Ramas del árbol */}
        {segments.map((s, i) => (
          <line
            key={i}
            x1={s.x1}
            y1={s.y1}
            x2={s.x2}
            y2={s.y2}
            stroke={s.color}
            strokeWidth={s.color === "#94A3B8" ? 1.5 : 2.2}
            strokeLinecap="round"
          />
        ))}

        {/* Hojas */}
        {leafOrder.map((ptIdx) => {
          const cid = clusterIds[ptIdx] ?? 0;
          return (
            <circle
              key={ptIdx}
              cx={leafXMap.get(ptIdx) ?? PAD_L}
              cy={toY(0)}
              r="3.2"
              fill={CLUSTER_COLORS[cid % CLUSTER_COLORS.length]}
            />
          );
        })}

        {/* Línea horizontal de corte */}
        <line
          x1={PAD_L}
          y1={cutY}
          x2={W - PAD_R}
          y2={cutY}
          stroke="#111827"
          strokeWidth="2"
          strokeDasharray="6 4"
        />
        <rect
          x={W - PAD_R - 86}
          y={Math.max(4, cutY - 12)}
          width={86}
          height={20}
          rx={6}
          fill="#111827"
        />
        <text
          x={W - PAD_R - 43}
          y={Math.max(18, cutY + 2)}
          textAnchor="middle"
          className="font-mono-tabular text-xs font-semibold fill-white"
        >
          h = {cutHeight.toFixed(2)}
        </text>
      </svg>
    </div>
  );
}
