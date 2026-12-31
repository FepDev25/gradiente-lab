"use client";

import { useMemo, useState } from "react";
import { fitCreditSvmRbf, predictCreditSvm } from "@/lib/cases/extended";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS = [
  { id: "solvente", label: "Perfil solvente", incomeK: 76, debtRatio: 18 },
  { id: "limite", label: "Caso límite", incomeK: 48, debtRatio: 33 },
  { id: "riesgo", label: "Deuda elevada", incomeK: 92, debtRatio: 54 },
] as const;

export function CreditSvmSimulator() {
  const [incomeK, setIncomeK] = useState(48);
  const [debtRatio, setDebtRatio] = useState(33);
  const [gamma, setGamma] = useState(1.2);
  const [cVal, setCVal] = useState(4);

  const model = useMemo(() => fitCreditSvmRbf(gamma, cVal), [gamma, cVal]);
  const pred = useMemo(
    () => predictCreditSvm(model, incomeK, debtRatio),
    [model, incomeK, debtRatio]
  );

  // Malla SVG de decisión 18 x 12
  const w = 440;
  const h = 250;
  const padL = 44;
  const padR = 12;
  const padT = 14;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (inc: number) => padL + ((inc - 20) / 100) * plotW;
  const toY = (d: number) => padT + plotH - ((d - 5) / 60) * plotH;

  const cells = useMemo(() => {
    const out = [];
    const cols = 18;
    const rows = 12;
    const cw = plotW / cols;
    const ch = plotH / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const inc = 20 + ((c + 0.5) / cols) * 100;
        const d = 5 + ((rows - r - 0.5) / rows) * 60;
        const res = predictCreditSvm(model, inc, d);
        out.push({
          x: padL + c * cw,
          y: padT + r * ch,
          cw,
          ch,
          approved: res.approved,
        });
      }
    }
    return out;
  }, [model, plotW, plotH]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Solicitantes de prueba:
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setIncomeK(p.incomeK);
              setDebtRatio(p.debtRatio);
            }}
            className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-secondary hover:border-line-strong hover:text-ink transition-colors"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label="Mapa de decisión SVM con kernel RBF para aprobación crediticia"
          >
            {cells.map((cell, i) => (
              <rect
                key={i}
                x={cell.x}
                y={cell.y}
                width={cell.cw + 0.6}
                height={cell.ch + 0.6}
                fill={cell.approved ? "#059669" : "#DC2626"}
                fillOpacity="0.14"
              />
            ))}
            <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#e2e6ec" />
            {model.dataset.map((row, idx) => (
              <circle
                key={idx}
                cx={toX(row.incomeK)}
                cy={toY(row.debtRatio)}
                r="3.2"
                fill={row.approved === 1 ? "#059669" : "#DC2626"}
                fillOpacity="0.72"
              />
            ))}
            {/* Solicitante sondeado */}
            <circle
              cx={toX(incomeK)}
              cy={toY(debtRatio)}
              r="7.5"
              fill={pred.approved ? "#059669" : "#DC2626"}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text x={padL + plotW / 2} y={h - 6} textAnchor="middle" fontSize="10" fill="#4b5563">
              Ingresos anuales (k€/año)
            </text>
            <text
              x="14"
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize="10"
              fill="#4b5563"
              transform={`rotate(-90 14 ${padT + plotH / 2})`}
            >
              Ratio deuda (%)
            </text>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-3.5 text-xs">
            <Slider label="Ingresos anuales" val={`${incomeK} k€`} min={20} max={120} step={2} value={incomeK} onChange={setIncomeK} />
            <Slider label="Ratio deuda" val={`${debtRatio}%`} min={5} max={65} step={1} value={debtRatio} onChange={setDebtRatio} />
            <div className="border-t border-line pt-3 space-y-3">
              <Slider label="Curvatura RBF (γ)" val={gamma.toFixed(1).replace(".", ",")} min={0.2} max={4.0} step={0.2} value={gamma} onChange={setGamma} accent="var(--data-b)" />
              <Slider label="Penalización margen (C)" val={cVal.toFixed(1).replace(".", ",")} min={1} max={10} step={1} value={cVal} onChange={setCVal} accent="var(--data-a)" />
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 space-y-1 text-xs ${
              pred.approved
                ? "border-data-ok/35 bg-data-ok/5"
                : "border-data-err/35 bg-data-err/5"
            }`}
          >
            <div className="text-ink-muted">Decisión del modelo</div>
            <div className={`font-editorial text-2xl font-semibold ${pred.approved ? "text-data-ok" : "text-data-err"}`}>
              {pred.approved ? "Aprobado" : "Denegado"}
            </div>
            <div className="font-mono-tabular text-ink-secondary">
              Margen f(x) = {pred.score.toFixed(2).replace(".", ",")} · Exactitud: {(model.accuracy * 100).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="scoring-credito-svm"
        missions={[
          {
            id: "credit-m1-nonlinear",
            title: "Logra una frontera de alta exactitud",
            goal: "Ajusta γ y C para que la SVM RBF alcance al menos 85% de exactitud sobre las 84 solicitudes.",
            hint: "Valores intermedios como γ entre 0,8 y 2,2 y C entre 3 y 8 equilibran curvatura y margen.",
            satisfied: model.accuracy >= 0.85,
            progressLabel: `Exactitud: ${(model.accuracy * 100).toFixed(1)}%`,
          },
          {
            id: "credit-m2-gamma",
            title: "Observa el riesgo de γ elevado",
            goal: "Sube γ ≥ 3,0 y comprueba cómo se multiplican las islas locales y los vectores soporte.",
            hint: "Desliza «Curvatura RBF (γ)» hacia la derecha hasta al menos 3,0.",
            satisfied: gamma >= 3.0,
            progressLabel: `γ = ${gamma.toFixed(1).replace(".", ",")} · ${model.supportCount} SV`,
          },
        ]}
      />
    </div>
  );
}

function Slider({
  label,
  val,
  min,
  max,
  step,
  value,
  accent,
  onChange,
}: {
  label: string;
  val: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between">
        <span className="font-medium text-ink">{label}</span>
        <span className="font-mono-tabular font-semibold text-ink-secondary">{val}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lab-slider"
        style={accent ? ({ "--slider-accent": accent } as React.CSSProperties) : undefined}
      />
    </div>
  );
}
