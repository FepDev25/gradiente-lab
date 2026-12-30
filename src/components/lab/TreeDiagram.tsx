"use client";

import type { DecisionTreeNode } from "@/lib/ml/trees";

interface TreeDiagramProps {
  root: DecisionTreeNode;
  maxVisibleDepth?: number;
}

interface PlacedNode {
  node: DecisionTreeNode;
  x: number;
  y: number;
  parentX?: number;
  parentY?: number;
  edgeLabel?: string;
}

const W = 680;
const ROW_H = 66;
const PAD_X = 46;
const PAD_T = 30;

export function TreeDiagram({ root, maxVisibleDepth = 3 }: TreeDiagramProps) {
  const placed: PlacedNode[] = [];
  let maxDepthDrawn = 0;

  function place(
    node: DecisionTreeNode,
    minX: number,
    maxX: number,
    depth: number,
    parentX?: number,
    parentY?: number,
    edgeLabel?: string
  ) {
    const x = 0.5 * (minX + maxX);
    const y = PAD_T + depth * ROW_H;
    if (depth > maxDepthDrawn) maxDepthDrawn = depth;
    placed.push({ node, x, y, parentX, parentY, edgeLabel });

    if (depth < maxVisibleDepth && node.left && node.right) {
      place(node.left, minX, x, depth + 1, x, y, "Sí");
      place(node.right, x, maxX, depth + 1, x, y, "No");
    }
  }

  place(root, PAD_X, W - PAD_X, 0);
  const H = PAD_T + (maxDepthDrawn + 1) * ROW_H - 12;

  return (
    <div className="rounded-xl border border-line bg-canvas p-2.5 space-y-1.5 overflow-x-auto">
      <div className="flex items-center justify-between px-1 text-[11px] text-ink-muted">
        <span className="font-semibold text-ink-secondary">
          Estructura del árbol (primeros {maxVisibleDepth + 1} niveles)
        </span>
        <span>Izquierda: cumple regla · Derecha: no cumple</span>
      </div>

      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full min-w-[460px] h-auto"
        role="img"
        aria-label="Diagrama jerárquico de divisiones del árbol de decisión"
      >
        {/* Edges */}
        {placed.map((p) => {
          if (p.parentX === undefined || p.parentY === undefined) return null;
          const mx = 0.5 * (p.parentX + p.x);
          const my = 0.5 * (p.parentY + p.y);
          return (
            <g key={`edge-${p.node.id}`}>
              <line
                x1={p.parentX}
                y1={p.parentY + 18}
                x2={p.x}
                y2={p.y - 18}
                stroke="#CBD5E1"
                strokeWidth="1.4"
              />
              <text
                x={mx}
                y={my - 2}
                textAnchor="middle"
                className="text-[8.5px] font-medium fill-ink-muted"
              >
                {p.edgeLabel}
              </text>
            </g>
          );
        })}

        {/* Nodes */}
        {placed.map(({ node, x, y }) => {
          const isLeaf = !node.left || !node.right || node.depth >= maxVisibleDepth;
          const isSplit = node.feature !== undefined && node.threshold !== undefined && !isLeaf;
          const stroke = node.prediction === 1 ? "#D97706" : "#2563EB";
          const fill = isLeaf
            ? node.prediction === 1
              ? "#FEF3C7"
              : "#DBEAFE"
            : "#FFFFFF";
          const boxW = node.depth >= 3 ? 66 : 86;
          const boxH = 34;

          return (
            <g key={`node-${node.id}`}>
              <rect
                x={x - boxW / 2}
                y={y - boxH / 2}
                width={boxW}
                height={boxH}
                rx="7"
                fill={fill}
                stroke={stroke}
                strokeWidth="1.4"
              />
              <text
                x={x}
                y={y - 3}
                textAnchor="middle"
                className="font-mono-tabular text-[9px] font-semibold fill-ink"
              >
                {isSplit
                  ? `${node.feature === 0 ? "x₁" : "x₂"}≤${node.threshold!.toFixed(2)}`
                  : `Clase ${node.prediction === 1 ? "B" : "A"}`}
              </text>
              <text
                x={x}
                y={y + 10}
                textAnchor="middle"
                className="font-mono-tabular text-[8px] fill-ink-secondary"
              >
                n={node.samples} · {(node.probClass1 * 100).toFixed(0)}%B
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
