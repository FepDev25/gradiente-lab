"use client";

import { useMemo, useState } from "react";
import { evaluateSensorPoint, runSensorDbscan } from "@/lib/cases/extended";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const CLUSTER_COLORS = ["#2563EB", "#059669", "#7C3AED"] as const;

export function SensorAnomalySimulator() {
  const [eps, setEps] = useState(0.65);
  const [minPts, setMinPts] = useState(4);
  const [vibration, setVibration] = useState(2.4);
  const [tempC, setTempC] = useState(56);

  const model = useMemo(() => runSensorDbscan(eps, minPts), [eps, minPts]);
  const probe = useMemo(
    () => evaluateSensorPoint(model, vibration, tempC),
    [model, vibration, tempC]
  );

  const w = 440;
  const h = 250;
  const padL = 44;
  const padR = 14;
  const padT = 14;
  const padB = 34;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const toX = (v: number) => padL + (v / 12) * plotW;
  const toY = (t: number) => padT + plotH - ((t - 40) / 75) * plotH;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-line bg-canvas p-3 sm:p-4">
          <svg
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            role="img"
            aria-label="Mapa de vibración frente a temperatura con clústeres y anomalías DBSCAN"
          >
            <rect x={padL} y={padT} width={plotW} height={plotH} fill="#ffffff" stroke="#e2e6ec" />
            {model.readings.map((r, idx) => {
              const lbl = model.labels[idx];
              const isAnom = lbl === -1;
              return (
                <circle
                  key={r.id}
                  cx={toX(r.vibration)}
                  cy={toY(r.tempC)}
                  r={isAnom ? 4.4 : 3.2}
                  fill={isAnom ? "#DC2626" : CLUSTER_COLORS[lbl % CLUSTER_COLORS.length]}
                  fillOpacity={isAnom ? 0.9 : 0.65}
                  stroke={r.isTrueAnomaly ? "#111827" : "none"}
                  strokeWidth={r.isTrueAnomaly ? 1 : 0}
                />
              );
            })}
            <circle
              cx={toX(vibration)}
              cy={toY(tempC)}
              r="7.5"
              fill={probe.isAnomaly ? "#DC2626" : "#059669"}
              stroke="#ffffff"
              strokeWidth="2.5"
            />
            <text x={padL + plotW / 2} y={h - 6} textAnchor="middle" fontSize="10" fill="#4b5563">
              Vibración RMS (mm/s)
            </text>
            <text
              x="14"
              y={padT + plotH / 2}
              textAnchor="middle"
              fontSize="10"
              fill="#4b5563"
              transform={`rotate(-90 14 ${padT + plotH / 2})`}
            >
              Temperatura (°C)
            </text>
          </svg>
          <p className="mt-2 text-[11px] text-ink-muted px-1">
            Puntos rojos = detectados como anomalía · borde oscuro = avería real conocida.
          </p>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-3 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-ink">Radio de vecindad (ε en σ)</span>
                <span className="font-mono-tabular font-semibold text-data-a">{eps.toFixed(2).replace(".", ",")}</span>
              </div>
              <input type="range" min={0.25} max={1.3} step={0.05} value={eps} onChange={(e) => setEps(Number(e.target.value))} className="lab-slider" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium text-ink">Vecinos mínimos (minPts)</span>
                <span className="font-mono-tabular font-semibold text-ink-secondary">{minPts}</span>
              </div>
              <input type="range" min={3} max={10} step={1} value={minPts} onChange={(e) => setMinPts(Number(e.target.value))} className="lab-slider" />
            </div>
            <div className="border-t border-line pt-3 space-y-3">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-medium text-ink">Sonda vibración</span>
                  <span className="font-mono-tabular">{vibration.toFixed(1).replace(".", ",")} mm/s</span>
                </div>
                <input type="range" min={0.5} max={11.5} step={0.2} value={vibration} onChange={(e) => setVibration(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties} />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="font-medium text-ink">Sonda temperatura</span>
                  <span className="font-mono-tabular">{tempC} °C</span>
                </div>
                <input type="range" min={42} max={112} step={1} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="lab-slider" style={{ "--slider-accent": "var(--data-b)" } as React.CSSProperties} />
              </div>
            </div>
          </div>

          <div
            className={`rounded-xl border p-4 text-xs space-y-1 ${
              probe.isAnomaly
                ? "border-data-err/35 bg-data-err/5"
                : "border-data-ok/35 bg-data-ok/5"
            }`}
          >
            <div className={`font-editorial text-xl font-semibold ${probe.isAnomaly ? "text-data-err" : "text-data-ok"}`}>
              {probe.isAnomaly ? "Alerta: lectura anómala" : "Operación normal"}
            </div>
            <div className="font-mono-tabular text-ink-secondary">
              F1: {model.f1.toFixed(2).replace(".", ",")} · VP {model.tp}/12 · FP {model.fp} · Clústeres: {model.clusterCount}
            </div>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="anomalias-sensores"
        missions={[
          {
            id: "sensor-m1-calibrate",
            title: "Separa los 2 regímenes sanos",
            goal: "Calibra ε y minPts para obtener 2 clústeres normales y detectar ≥ 10 de 12 fallos con F1 ≥ 0,75.",
            hint: "Prueba ε cerca de 0,60–0,75 y minPts entre 4 y 6.",
            satisfied: model.clusterCount === 2 && model.tp >= 10 && model.f1 >= 0.75,
            progressLabel: `Clústeres: ${model.clusterCount} · VP: ${model.tp}/12 · F1: ${model.f1.toFixed(2).replace(".", ",")}`,
          },
          {
            id: "sensor-m2-alert",
            title: "Simula una avería de turbina",
            goal: "Mueve la sonda a una zona peligrosa (vibración o temperatura anómala) que dispare alerta.",
            hint: "Sube vibración ≥ 9 mm/s o temperatura ≥ 100 °C.",
            satisfied: probe.isAnomaly,
            progressLabel: probe.isAnomaly ? "Alerta activa" : "Normal",
          },
        ]}
      />
    </div>
  );
}
