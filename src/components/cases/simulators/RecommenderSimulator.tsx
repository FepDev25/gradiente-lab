"use client";

import { useMemo, useState } from "react";
import { rankContentByCosine } from "@/lib/cases/unsupervised-rl";
import { CaseMissionChecklist } from "../CaseMissionChecklist";

type Prefs = [number, number, number, number];

const GENRES = [
  { idx: 0, label: "Ciencia ficción", color: "#2563EB" },
  { idx: 1, label: "Drama", color: "#D97706" },
  { idx: 2, label: "Documental", color: "#059669" },
  { idx: 3, label: "Comedia", color: "#DC2626" },
] as const;

const PRESETS: { id: string; label: string; prefs: Prefs }[] = [
  { id: "scifi", label: "Fan de Sci-Fi", prefs: [0.95, 0.35, 0.25, 0.1] },
  { id: "doc", label: "Documental y realidad", prefs: [0.2, 0.25, 0.95, 0.1] },
  { id: "comedia", label: "Noche de comedia", prefs: [0.15, 0.25, 0.1, 0.95] },
];

export function RecommenderSimulator() {
  const [prefs, setPrefs] = useState<Prefs>(PRESETS[0].prefs);
  const { ranked, userProj2D, userNorm } = useMemo(
    () => rankContentByCosine(prefs),
    [prefs]
  );
  const top5 = ranked.slice(0, 5);

  const cx = 140;
  const cy = 135;
  const radius = 100;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-ink-muted mr-1">
          Perfiles de usuario:
        </span>
        {PRESETS.map((p) => {
          const active = p.prefs.every((v, i) => prefs[i] === v);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setPrefs([...p.prefs] as Prefs)}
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
        {/* Controles + Mapa vectorial 2D */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl border border-line bg-canvas p-4 space-y-3.5">
            {GENRES.map((g) => (
              <div key={g.label} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <label htmlFor={`rec-${g.idx}`} className="font-medium text-ink">
                    {g.label}
                  </label>
                  <span className="font-mono-tabular font-semibold text-ink-secondary">
                    {prefs[g.idx].toFixed(2).replace(".", ",")}
                  </span>
                </div>
                <input
                  id={`rec-${g.idx}`}
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={prefs[g.idx]}
                  onChange={(e) => {
                    const next = [...prefs] as Prefs;
                    next[g.idx] = Number(e.target.value);
                    setPrefs(next);
                  }}
                  className="lab-slider"
                  style={{ "--slider-accent": g.color } as React.CSSProperties}
                />
              </div>
            ))}
          </div>

          {/* Proyección vectorial 2D */}
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-semibold text-ink">
                Proyección de direcciones (2D)
              </span>
              <span className="font-mono-tabular text-ink-muted">
                ||u|| = {userNorm.toFixed(2).replace(".", ",")}
              </span>
            </div>
            <svg
              viewBox="0 0 280 270"
              className="w-full h-auto"
              role="img"
              aria-label="Diagrama vectorial 2D comparando el perfil del usuario con los títulos recomendados"
            >
              <circle cx={cx} cy={cy} r={radius} fill="#f7f8fa" stroke="#cbd5e1" strokeDasharray="3 3" />
              <line x1={cx - radius - 10} y1={cy} x2={cx + radius + 10} y2={cy} stroke="#e2e6ec" />
              <line x1={cx} y1={cy - radius - 10} x2={cx} y2={cy + radius + 10} stroke="#e2e6ec" />
              <text x={cx} y={16} textAnchor="middle" fontSize="10" fill="#6b7280">Comedia</text>
              <text x={cx} y={260} textAnchor="middle" fontSize="10" fill="#6b7280">Drama</text>
              <text x={18} y={cy + 3} textAnchor="start" fontSize="10" fill="#6b7280">Sci-Fi</text>
              <text x={262} y={cy + 3} textAnchor="end" fontSize="10" fill="#6b7280">Doc.</text>

              {ranked.map((item, idx) => {
                const isTop = idx < 3;
                const px = cx + item.proj2D[0] * radius * 0.92;
                const py = cy - item.proj2D[1] * radius * 0.92;
                return (
                  <g key={item.id}>
                    {isTop && (
                      <line
                        x1={cx}
                        y1={cy}
                        x2={px}
                        y2={py}
                        stroke="#059669"
                        strokeWidth="1.2"
                        strokeOpacity="0.45"
                      />
                    )}
                    <circle
                      cx={px}
                      cy={py}
                      r={isTop ? 5 : 3.2}
                      fill={isTop ? "#059669" : "#94a3b8"}
                      stroke="#ffffff"
                      strokeWidth={isTop ? 1.5 : 0}
                    />
                  </g>
                );
              })}

              {/* Vector del usuario */}
              {userNorm > 1e-4 && (
                <g>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={cx + userProj2D[0] * radius * 0.92}
                    y2={cy - userProj2D[1] * radius * 0.92}
                    stroke="#2563EB"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={cx + userProj2D[0] * radius * 0.92}
                    cy={cy - userProj2D[1] * radius * 0.92}
                    r="6"
                    fill="#2563EB"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                </g>
              )}
            </svg>
            <div className="flex flex-wrap gap-3 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-a" />
                Tu perfil
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-data-ok" />
                Top-3 recomendados
              </span>
            </div>
          </div>
        </div>

        {/* Ranking Top-5 */}
        <div className="lg:col-span-7 space-y-3">
          {userNorm < 1e-4 ? (
            <div className="rounded-xl border border-data-b/35 bg-data-b/5 p-5 text-sm text-ink-secondary">
              Vector nulo (arranque en frío): sube al menos un género para
              calcular el ángulo respecto a tu perfil.
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-ink">
                  Top-5 recomendaciones ordenadas por similitud coseno
                </span>
                <span className="text-ink-muted">
                  Menor ángulo (°) = mayor afinidad
                </span>
              </div>
              <ol className="space-y-2.5">
                {top5.map((item, idx) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-line bg-canvas p-3.5 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tabular text-xs font-semibold text-data-a">
                            #{idx + 1}
                          </span>
                          <span className="font-editorial text-lg font-semibold text-ink">
                            {item.title}
                          </span>
                          <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-xs text-ink-secondary">
                            {item.genreTag}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                          {item.summary}
                        </p>
                      </div>
                      <div className="text-right font-mono-tabular shrink-0">
                        <div className="text-base font-semibold text-data-ok">
                          cos {item.similarity.toFixed(2).replace(".", ",")}
                        </div>
                        <div className="text-xs text-ink-muted">
                          θ = {item.angleDeg.toFixed(1).replace(".", ",")}° ·{" "}
                          {item.duration}
                        </div>
                      </div>
                    </div>
                    <div className="h-2 w-full rounded-full bg-subtle overflow-hidden">
                      <div
                        className="h-full rounded-full bg-data-ok"
                        style={{ width: `${Math.max(2, item.similarity * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>

      <CaseMissionChecklist
        caseSlug="recomendacion-contenido"
        missions={[
          {
            id: "rec-m1-hybrid",
            title: "Perfil híbrido equilibrado",
            goal: "Combina al menos dos géneros con peso ≥ 0,60 cada uno y logra que el título #1 mantenga afinidad cos ≥ 0,85.",
            hint: "Mezcla Sci-Fi y Documental, o Drama y Comedia, en niveles altos y observa el ángulo θ del primer resultado.",
            satisfied:
              prefs.filter((v) => v >= 0.6).length >= 2 &&
              userNorm > 1e-4 &&
              (top5[0]?.similarity ?? 0) >= 0.85,
            progressLabel: `Géneros ≥0,6: ${prefs.filter((v) => v >= 0.6).length} · cos #1: ${(top5[0]?.similarity ?? 0).toFixed(2).replace(".", ",")}`,
          },
          {
            id: "rec-m2-scale-invariance",
            title: "Prueba la invarianza a la norma",
            goal: "Reduce la intensidad total de tu perfil a ||u|| ≤ 0,55 (sin dejarlo en 0) y verifica que aún hay una recomendación clara (cos ≥ 0,90).",
            hint: "Baja todos los sliders a valores bajos (ej. 0,30 en un género y 0,10 en los demás).",
            satisfied:
              userNorm > 0.05 &&
              userNorm <= 0.55 &&
              (top5[0]?.similarity ?? 0) >= 0.9,
            progressLabel: `||u|| = ${userNorm.toFixed(2).replace(".", ",")} · cos #1: ${(top5[0]?.similarity ?? 0).toFixed(2).replace(".", ",")}`,
          },
        ]}
      />
    </div>
  );
}
