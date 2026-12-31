"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  FlaskConical,
  GitBranch,
  RotateCcw,
  Route,
  Swords,
} from "lucide-react";
import { getCaseBySlug } from "@/data/cases";
import { MODULES, TOPICS, getTopicBySlug } from "@/data/curriculum";
import { LEARNING_PATHS } from "@/data/learning-paths";
import { OctopusMascot } from "@/components/mascot/OctopusMascot";
import { useHasHydrated, useProgressStore } from "@/store/useProgressStore";

type LevelAnswer = "cero" | "base" | "aplicado";
type GoalAnswer = "fundamentos" | "tabular" | "patrones" | "deep" | "decisiones";
type StyleAnswer = "guiado" | "retos";

function recommendPath(
  level: LevelAnswer,
  goal: GoalAnswer,
  style: StyleAnswer
): { pathId: string; reason: string } {
  if (goal === "deep") {
    return {
      pathId: "hacia-deep-learning",
      reason:
        level === "cero"
          ? "Arranca con Descenso de Gradiente y Perceptrón para construir la base antes de CNN y Transformers."
          : "Encaja directo con tu objetivo: avanza desde redes multicapa hasta visión, embeddings y Self-Attention.",
    };
  }
  if (goal === "tabular") {
    return {
      pathId: "datos-tabulares-negocio",
      reason:
        style === "retos"
          ? "Combina regularización, SVM y todos los ensembles con 4 casos de negocio con misiones en vivo."
          : "Secuencia completa sobre los modelos más usados en producción sobre tablas reales.",
    };
  }
  if (goal === "patrones") {
    return {
      pathId: "no-supervisado-patrones",
      reason:
        "Te guía paso a paso por K-Means, DBSCAN, GMM, PCA y t-SNE/UMAP junto a segmentación y detección de anomalías.",
    };
  }
  if (goal === "decisiones") {
    return {
      pathId: "decisiones-secuenciales-pronostico",
      reason:
        "Conecta Bandits, Q-Learning y series temporales con casos reales de marketing, logística y energía.",
    };
  }
  return {
    pathId: "desde-cero-ml-clasico",
    reason:
      level === "cero"
        ? "Es el punto de partida más equilibrado: alterna intuición visual, evaluación y 4 casos reales sin saltos bruscos."
        : "Ideal para afianzar fundamentos, métricas y clasificadores clásicos antes de especializarte.",
  };
}

export function LearningPathsView() {
  const hydrated = useHasHydrated();
  const completedSlugs = useProgressStore((s) => s.completedSlugs);
  const completedCases = useProgressStore((s) => s.completedCases);
  const activePathId = useProgressStore((s) => s.activePathId);
  const setActivePathId = useProgressStore((s) => s.setActivePathId);
  const resetPathProgress = useProgressStore((s) => s.resetPathProgress);

  const [selectedPathId, setSelectedPathId] = useState<string>(
    LEARNING_PATHS[0].id
  );
  const [level, setLevel] = useState<LevelAnswer | null>(null);
  const [goal, setGoal] = useState<GoalAnswer | null>(null);
  const [style, setStyle] = useState<StyleAnswer | null>(null);

  const effectiveCompletedLabs = useMemo(
    () => new Set(hydrated ? completedSlugs : []),
    [hydrated, completedSlugs]
  );
  const effectiveCompletedCases = useMemo(
    () => new Set(hydrated ? completedCases : []),
    [hydrated, completedCases]
  );
  const effectiveActivePathId = hydrated ? activePathId : null;

  const diagnostic =
    level && goal && style ? recommendPath(level, goal, style) : null;
  const recommendedPath = diagnostic
    ? LEARNING_PATHS.find((p) => p.id === diagnostic.pathId)
    : undefined;

  const selectedPath =
    LEARNING_PATHS.find((p) => p.id === selectedPathId) ?? LEARNING_PATHS[0];

  const pathLabDone = selectedPath.topicSlugs.filter((s) =>
    effectiveCompletedLabs.has(s)
  ).length;
  const pathCaseDone = selectedPath.relatedCaseSlugs.filter((s) =>
    effectiveCompletedCases.has(s)
  ).length;
  const pathTotalUnits =
    selectedPath.topicSlugs.length + selectedPath.relatedCaseSlugs.length;
  const pathPct =
    pathTotalUnits > 0
      ? Math.round(((pathLabDone + pathCaseDone) / pathTotalUnits) * 100)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8 space-y-12">
      {/* Encabezado */}
      <header className="group flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-secondary">
            <Route className="h-3.5 w-3.5 text-data-a" aria-hidden="true" />
            <span>5 rutas mixtas · {TOPICS.length} laboratorios · 14 casos reales</span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold tracking-tight text-ink text-balance">
            Rutas de aprendizaje
          </h1>
          <p className="text-base sm:text-lg text-ink-secondary leading-relaxed text-pretty">
            Alterna laboratorios matemáticos interactivos, casos reales de
            industria y duelos en Modo Versus siguiendo un orden claro y
            guardando tu progreso en el navegador.
          </p>
        </div>
        <OctopusMascot
          prop="compass"
          className="hidden h-24 w-40 shrink-0 sm:block"
          ariaLabel="Mascota exploradora de rutas"
        />
      </header>

      {/* Bloque 1: Diagnóstico rápido */}
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-5">
        <div className="group flex items-center gap-3">
          <OctopusMascot
            pose={diagnostic ? "eureka" : "thinking"}
            className="h-14 w-16 shrink-0"
            ariaLabel={
              diagnostic
                ? "Mascota celebrando tu ruta recomendada"
                : "Mascota pensando en tu ruta ideal"
            }
          />
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-data-a">
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Diagnóstico rápido · 3 preguntas</span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-ink">
              ¿Qué ruta te conviene ahora?
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <DiagnosticGroup
            step="1"
            question="¿Cuál es tu punto de partida?"
            options={[
              { id: "cero", label: "Empiezo desde cero en ML" },
              { id: "base", label: "Conozco lo básico (regresión / clasificación)" },
              { id: "aplicado", label: "Ya trabajo con datos y modelos" },
            ]}
            value={level}
            onChange={(v) => setLevel(v as LevelAnswer)}
          />
          <DiagnosticGroup
            step="2"
            question="¿Qué quieres dominar primero?"
            options={[
              { id: "fundamentos", label: "Fundamentos y ML clásico" },
              { id: "tabular", label: "Tablas, riesgo y ensembles" },
              { id: "patrones", label: "Clustering y anomalías" },
              { id: "deep", label: "Redes neuronales y Transformers" },
              { id: "decisiones", label: "RL y series temporales" },
            ]}
            value={goal}
            onChange={(v) => setGoal(v as GoalAnswer)}
          />
          <DiagnosticGroup
            step="3"
            question="¿Cómo prefieres avanzar?"
            options={[
              { id: "guiado", label: "Paso a paso con intuición visual" },
              { id: "retos", label: "Directo a casos reales y retos" },
            ]}
            value={style}
            onChange={(v) => setStyle(v as StyleAnswer)}
          />
        </div>

        {diagnostic && recommendedPath && (
          <div className="rounded-xl border border-data-a/35 bg-data-a/5 p-4 sm:p-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 max-w-2xl">
              <div className="text-xs font-semibold text-data-a">
                Ruta recomendada para ti
              </div>
              <div className="font-editorial text-2xl font-semibold text-ink">
                {recommendedPath.title}
              </div>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {diagnostic.reason}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setActivePathId(recommendedPath.id);
                  setSelectedPathId(recommendedPath.id);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-data-a px-4 py-2.5 text-sm font-medium text-white hover:bg-data-a/90 transition-colors"
              >
                <span>Activar ruta recomendada</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Bloque 2: Explorador de las 5 rutas mixtas */}
      <section className="space-y-5">
        <div className="border-b border-line pb-3">
          <h2 className="font-editorial text-3xl font-semibold text-ink">
            Explorar rutas y secuencia de hitos
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Cada ruta intercala laboratorios, casos reales y duelos en Modo
            Versus.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {LEARNING_PATHS.map((p) => {
            const isSel = p.id === selectedPath.id;
            const isActive = effectiveActivePathId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPathId(p.id)}
                className={`rounded-full border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                  isSel
                    ? "border-data-a bg-data-a text-white"
                    : "border-line bg-surface text-ink-secondary hover:border-data-a/50 hover:text-ink"
                }`}
              >
                <span>{p.title}</span>
                {isActive && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                      isSel
                        ? "bg-white/20 text-white"
                        : "bg-data-ok/15 text-data-ok"
                    }`}
                  >
                    Activa
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-2xl space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-semibold text-data-a">
                  {selectedPath.audience}
                </span>
                <span className="text-line-strong">·</span>
                <span className="font-mono-tabular text-ink-muted">
                  {selectedPath.estimatedLabel}
                </span>
              </div>
              <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-ink">
                {selectedPath.title}
              </h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {selectedPath.description}
              </p>
            </div>

            <div className="flex flex-col gap-3 min-w-56">
              <div className="flex items-center gap-2.5">
                {pathPct === 100 && (
                  <OctopusMascot
                    pose="celebrate"
                    className="h-12 w-14 shrink-0"
                    ariaLabel="Mascota celebrando ruta completada"
                  />
                )}
                <div className="flex-1 space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink-secondary">Progreso mixto</span>
                    <span className="font-mono-tabular font-semibold text-data-ok">
                      {pathLabDone + pathCaseDone} / {pathTotalUnits} ({pathPct}%)
                    </span>
                </div>
                  <div className="h-2 w-full rounded-full bg-subtle overflow-hidden">
                    <div
                      className="h-full rounded-full bg-data-ok transition-[width] duration-300"
                      style={{ width: `${pathPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setActivePathId(
                      effectiveActivePathId === selectedPath.id
                        ? null
                        : selectedPath.id
                    )
                  }
                  className={`flex-1 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    effectiveActivePathId === selectedPath.id
                      ? "border-data-ok bg-data-ok/10 text-data-ok"
                      : "border-ink bg-ink text-white hover:bg-ink/85"
                  }`}
                >
                  {effectiveActivePathId === selectedPath.id
                    ? "Ruta activa (quitar)"
                    : "Activar como mi ruta"}
                </button>
                {pathLabDone > 0 && (
                  <button
                    type="button"
                    onClick={() => resetPathProgress(selectedPath.topicSlugs)}
                    className="inline-flex items-center gap-1 rounded-xl border border-line bg-canvas px-3 py-2 text-xs font-medium text-ink-secondary hover:text-data-err hover:border-data-err/40 transition-colors"
                    title="Reiniciar solo los laboratorios de esta ruta"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reiniciar</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <ol className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 pt-2 border-t border-line">
            {selectedPath.milestones.map((m, idx) => {
              if (m.type === "lab") {
                const topic = getTopicBySlug(m.slug);
                if (!topic) return null;
                const done = effectiveCompletedLabs.has(topic.slug);
                return (
                  <li key={`lab-${m.slug}-${idx}`}>
                    <Link
                      href={`/tema/${topic.slug}`}
                      className={`group flex h-full items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                        done
                          ? "border-data-ok/40 bg-data-ok/5"
                          : "border-line bg-canvas hover:border-data-a/50 hover:bg-data-a/5"
                      }`}
                    >
                      <span className="font-mono-tabular text-xs font-semibold text-ink-muted w-6 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1 text-[11px] font-medium text-data-a">
                          <FlaskConical className="h-3 w-3" aria-hidden="true" />
                          <span>Laboratorio</span>
                        </div>
                        <div className="truncate text-sm font-semibold text-ink group-hover:text-data-a transition-colors">
                          {topic.title}
                        </div>
                      </div>
                      {done && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-data-ok"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </li>
                );
              }

              if (m.type === "case") {
                const c = getCaseBySlug(m.slug);
                if (!c) return null;
                const done = effectiveCompletedCases.has(c.slug);
                return (
                  <li key={`case-${m.slug}-${idx}`}>
                    <Link
                      href={`/casos/${c.slug}`}
                      className={`group flex h-full items-center gap-3 rounded-xl border p-3.5 transition-colors ${
                        done
                          ? "border-data-ok/40 bg-data-ok/5"
                          : "border-data-b/35 bg-data-b/5 hover:border-data-b/60"
                      }`}
                    >
                      <span className="font-mono-tabular text-xs font-semibold text-ink-muted w-6 shrink-0">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="inline-flex items-center gap-1 text-[11px] font-medium text-data-b">
                          <Briefcase className="h-3 w-3" aria-hidden="true" />
                          <span>Caso real</span>
                        </div>
                        <div className="truncate text-sm font-semibold text-ink group-hover:text-data-b transition-colors">
                          {c.title}
                        </div>
                      </div>
                      {done && (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-data-ok"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </li>
                );
              }

              return (
                <li key={`versus-${m.slug}-${idx}`}>
                  <Link
                    href={`/versus?${m.slug}`}
                    className="group flex h-full items-center gap-3 rounded-xl border border-line bg-surface p-3.5 transition-colors hover:border-line-strong"
                  >
                    <span className="font-mono-tabular text-xs font-semibold text-ink-muted w-6 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="inline-flex items-center gap-1 text-[11px] font-medium text-ink-secondary">
                        <Swords className="h-3 w-3" aria-hidden="true" />
                        <span>Modo Versus</span>
                      </div>
                      <div className="truncate text-sm font-semibold text-ink">
                        {m.label ?? "Comparativa 2 a 2"}
                      </div>
                    </div>
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-ink-muted"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Bloque 3: Mapa visual de prerrequisitos */}
      <section id="prerrequisitos" className="scroll-mt-24 space-y-5">
        <div className="border-b border-line pb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-data-a">
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dependencias curriculares</span>
            </div>
            <h2 className="mt-1 font-editorial text-3xl font-semibold text-ink">
              Mapa de prerrequisitos ({TOPICS.length} temas)
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-data-ok font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-data-ok" />
              Comprendido
            </span>
            <span className="inline-flex items-center gap-1.5 text-data-a font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-data-a" />
              Base lista
            </span>
            <span className="inline-flex items-center gap-1.5 text-data-b font-medium">
              <span className="h-2.5 w-2.5 rounded-full bg-data-b" />
              Base pendiente
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {MODULES.map((mod) => {
            const modTopics = TOPICS.filter(
              (t) => t.moduleId === mod.id && t.status === "disponible"
            );
            return (
              <div
                key={mod.id}
                className="rounded-2xl border border-line bg-surface p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
                  <h3 className="font-editorial text-xl font-semibold text-ink">
                    {mod.order}. {mod.shortTitle}
                  </h3>
                  <span className="font-mono-tabular text-xs text-ink-muted">
                    {
                      modTopics.filter((t) => effectiveCompletedLabs.has(t.slug))
                        .length
                    }{" "}
                    / {modTopics.length}
                  </span>
                </div>

                <ul className="space-y-2">
                  {modTopics.map((topic) => {
                    const isDone = effectiveCompletedLabs.has(topic.slug);
                    const missing = topic.prerequisites
                      .map((slug) => getTopicBySlug(slug))
                      .filter(
                        (p): p is NonNullable<typeof p> =>
                          Boolean(p) &&
                          p?.status === "disponible" &&
                          !effectiveCompletedLabs.has(p.slug)
                      );
                    const status: "done" | "ready" | "pending" = isDone
                      ? "done"
                      : missing.length === 0
                        ? "ready"
                        : "pending";

                    return (
                      <li
                        key={topic.slug}
                        className="rounded-xl border border-line bg-canvas p-3 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/tema/${topic.slug}`}
                            className="text-sm font-medium text-ink hover:text-data-a transition-colors truncate"
                          >
                            {topic.title}
                          </Link>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                              status === "done"
                                ? "border-data-ok/35 bg-data-ok/10 text-data-ok"
                                : status === "ready"
                                  ? "border-data-a/35 bg-data-a/10 text-data-a"
                                  : "border-data-b/35 bg-data-b/10 text-data-b"
                            }`}
                          >
                            {status === "done"
                              ? "Comprendido"
                              : status === "ready"
                                ? "Base lista"
                                : "Base pendiente"}
                          </span>
                        </div>
                        {status === "pending" && missing.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-ink-muted">
                            <span>Recomendado antes:</span>
                            {missing.map((pre) => (
                              <Link
                                key={pre.slug}
                                href={`/tema/${pre.slug}`}
                                className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-medium text-ink-secondary hover:border-data-a/40 hover:text-data-a transition-colors"
                              >
                                {pre.title}
                              </Link>
                            ))}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function DiagnosticGroup({
  step,
  question,
  options,
  value,
  onChange,
}: {
  step: string;
  question: string;
  options: { id: string; label: string }[];
  value: string | null;
  onChange: (val: string) => void;
}) {
  return (
    <div className="rounded-xl border border-line bg-canvas p-4 space-y-2.5">
      <div className="flex items-baseline gap-2">
        <span className="font-mono-tabular text-xs font-semibold text-data-a">
          {step}.
        </span>
        <span className="text-sm font-semibold text-ink">{question}</span>
      </div>
      <div className="space-y-1.5">
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.id)}
              className={`w-full rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                active
                  ? "border-data-a bg-data-a/10 text-data-a"
                  : "border-line bg-surface text-ink-secondary hover:border-line-strong hover:text-ink"
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
