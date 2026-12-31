"use client";

import { useMemo, useState } from "react";
import {
  fitHousingRidge,
  predictHousing,
  type HousingInput,
} from "@/lib/cases/supervised";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

const PRESETS: { id: string; label: string; input: HousingInput }[] = [
  {
    id: "estudio",
    label: "Estudio céntrico",
    input: { area: 48, rooms: 1, distance: 1.2, age: 14 },
  },
  {
    id: "familiar",
    label: "Piso familiar",
    input: { area: 98, rooms: 3, distance: 4.0, age: 10 },
  },
  {
    id: "atico",
    label: "Ático nuevo",
    input: { area: 142, rooms: 4, distance: 2.0, age: 2 },
  },
];

function formatEur(value: number, signed = false): string {
  const rounded = Math.round(value / 100) * 100;
  const abs = Math.abs(rounded).toLocaleString("es-ES");
  if (!signed) return `${abs} €`;
  if (rounded === 0) return "0 €";
  return `${rounded > 0 ? "+" : "−"}${abs} €`;
}

export function HousingSimulator() {
  const [input, setInput] = useState<HousingInput>(PRESETS[1].input);
  const [lambda, setLambda] = useState<number>(1);

  const model = useMemo(() => fitHousingRidge(lambda), [lambda]);
  const pred = useMemo(() => predictHousing(model, input), [model, input]);

  const maxAbsDelta = Math.max(
    10000,
    ...pred.contributions.map((c) => Math.abs(c.deltaEuro))
  );

  const strongest = [...pred.contributions].sort(
    (a, b) => Math.abs(b.deltaEuro) - Math.abs(a.deltaEuro)
  )[0];

  return (
    <div className="space-y-5">
      {/* Perfiles en 1 clic */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Perfiles rápidos:
        </span>
        {PRESETS.map((p) => {
          const active =
            input.area === p.input.area &&
            input.rooms === p.input.rooms &&
            input.distance === p.input.distance &&
            input.age === p.input.age;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setInput(p.input)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                active
                  ? "border-data-a bg-data-a/10 text-data-a"
                  : "border-line bg-canvas text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Controles */}
        <div className="lg:col-span-5 space-y-4 rounded-xl border border-line bg-canvas p-4">
          <SliderRow
            id="h-area"
            label="Superficie útil"
            valueText={`${input.area} m²`}
            min={35}
            max={165}
            step={1}
            value={input.area}
            onChange={(v) => setInput((s) => ({ ...s, area: v }))}
          />
          <SliderRow
            id="h-rooms"
            label="Habitaciones"
            valueText={`${input.rooms} ud`}
            min={1}
            max={5}
            step={1}
            value={input.rooms}
            onChange={(v) => setInput((s) => ({ ...s, rooms: v }))}
          />
          <SliderRow
            id="h-dist"
            label="Distancia al centro"
            valueText={`${input.distance.toFixed(1).replace(".", ",")} km`}
            min={0.5}
            max={12}
            step={0.5}
            value={input.distance}
            onChange={(v) => setInput((s) => ({ ...s, distance: v }))}
          />
          <SliderRow
            id="h-age"
            label="Antigüedad"
            valueText={`${input.age} años`}
            min={0}
            max={40}
            step={1}
            value={input.age}
            onChange={(v) => setInput((s) => ({ ...s, age: v }))}
          />

          <div className="border-t border-line pt-3">
            <SliderRow
              id="h-lambda"
              label="Regularización Ridge (λ)"
              valueText={lambda.toFixed(1).replace(".", ",")}
              min={0}
              max={60}
              step={1}
              value={lambda}
              accent="var(--data-b)"
              onChange={(v) => setLambda(v)}
            />
            <p className="mt-1 text-xs text-ink-muted">
              A mayor λ, los coeficientes se encogen hacia 0 para evitar
              inestabilidad entre superficie y habitaciones.
            </p>
          </div>
        </div>

        {/* Salida explicada */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="text-xs font-medium text-ink-muted">
                Valoración estimada (regresión Ridge real)
              </div>
              <div className="mt-1 font-mono-tabular text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
                {formatEur(pred.price)}
              </div>
              <div className="mt-1 text-xs text-ink-secondary font-mono-tabular">
                Rango 90%: {formatEur(pred.low90)} – {formatEur(pred.high90)}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs sm:text-right">
              <div>
                <div className="text-ink-muted">MAE ajuste</div>
                <div className="font-mono-tabular font-semibold text-data-ok">
                  ±{formatEur(model.mae)}
                </div>
              </div>
              <div>
                <div className="text-ink-muted">R²</div>
                <div className="font-mono-tabular font-semibold text-data-a">
                  {model.r2.toFixed(2).replace(".", ",")}
                </div>
              </div>
            </div>
          </div>

          {/* Desglose por variable */}
          <div className="rounded-xl border border-line bg-surface p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-ink">
                Desglose respecto a la vivienda media ({formatEur(pred.basePrice)})
              </span>
              <span className="text-ink-muted">
                Suma exacta = {formatEur(pred.price)}
              </span>
            </div>

            <div className="space-y-3">
              {pred.contributions.map((c) => {
                const widthPct = (Math.abs(c.deltaEuro) / maxAbsDelta) * 50;
                const positive = c.deltaEuro >= 0;
                return (
                  <div key={c.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="text-ink">
                        {c.label}{" "}
                        <span className="font-mono-tabular text-ink-muted">
                          ({c.value} {c.unit} vs media {c.meanValue.toFixed(1).replace(".", ",")})
                        </span>
                      </span>
                      <span
                        className={`font-mono-tabular font-semibold whitespace-nowrap ${
                          positive ? "text-data-ok" : "text-data-err"
                        }`}
                      >
                        {formatEur(c.deltaEuro, true)}
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full rounded-full bg-subtle overflow-hidden">
                      <div className="absolute left-1/2 top-0 h-full w-px bg-line-strong" />
                      <div
                        className={`absolute top-0 h-full rounded-full ${
                          positive ? "bg-data-ok" : "bg-data-err"
                        }`}
                        style={{
                          left: positive ? "50%" : `${50 - widthPct}%`,
                          width: `${Math.max(1, widthPct)}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="border-t border-line pt-3 text-xs text-ink-secondary leading-relaxed">
              <strong className="text-ink">Por qué sale este precio:</strong>{" "}
              el factor que más desplaza esta vivienda frente al promedio es{" "}
              <span className="font-medium text-ink">
                {strongest.label.toLowerCase()}
              </span>{" "}
              ({formatEur(strongest.deltaEuro, true)}). El resto de variables
              compensan o refuerzan esa diferencia.
            </p>
          </div>
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="tasacion-viviendas"
        missions={[
          {
            id: "housing-m1-target",
            title: "Tasación objetivo en rango",
            goal: "Configura una vivienda familiar (≥ 3 habitaciones y ≤ 120 m²) cuya valoración estimada quede entre 240 000 € y 290 000 €.",
            hint: "Parte del perfil «Piso familiar» y aumenta un poco la distancia al centro o la antigüedad.",
            satisfied:
              input.rooms >= 3 &&
              input.area <= 120 &&
              pred.price >= 240000 &&
              pred.price <= 290000,
            progressLabel: `${formatEur(pred.price)} · ${input.rooms} hab · ${input.area} m²`,
          },
          {
            id: "housing-m2-ridge",
            title: "Encoge los pesos con Ridge",
            goal: "Sube la regularización Ridge a λ ≥ 30 para comprobar cómo se modera el impacto de superficie y habitaciones.",
            hint: "Mueve el deslizador inferior «Regularización Ridge (λ)» hacia la derecha hasta al menos 30.",
            satisfied: lambda >= 30,
            progressLabel: `λ = ${lambda.toFixed(0)} / 30`,
          },
        ]}
      />
    </div>
  );
}

function SliderRow({
  id,
  label,
  valueText,
  min,
  max,
  step,
  value,
  accent,
  onChange,
}: {
  id: string;
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  accent?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <label htmlFor={id} className="font-medium text-ink">
          {label}
        </label>
        <span className="font-mono-tabular font-semibold text-ink-secondary">
          {valueText}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lab-slider"
        style={
          accent
            ? ({ "--slider-accent": accent } as React.CSSProperties)
            : undefined
        }
      />
    </div>
  );
}
