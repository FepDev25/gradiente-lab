"use client";

import { useMemo, useState } from "react";
import {
  createVisionPreset,
  fitCreditLinearBaseline,
  fitCreditSvmRbf,
  predictSpamNaiveBayes,
  runInspectionCnn,
  runSensorDbscan,
  runTicketAttention,
  trainWarehouseQLearning,
} from "@/lib/cases/extended";

function ModelShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
      <div className="space-y-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-data-a">
          Comparativa del modelo en acción
        </div>
        <h4 className="font-editorial text-xl sm:text-2xl font-semibold text-ink">
          {title}
        </h4>
        <p className="text-sm text-ink-secondary leading-relaxed max-w-3xl">
          {subtitle}
        </p>
      </div>
      {children}
    </div>
  );
}

const SAMPLE_SPAM_MSG = ["calidad", "envío", "excelente", "oferta"];

// 9. SPAM: α = 0 vs α = 1
export function SpamModelVisual() {
  const [alpha, setAlpha] = useState<0 | 1>(1);
  const resNo = useMemo(() => predictSpamNaiveBayes(SAMPLE_SPAM_MSG, 0), []);
  const resYes = useMemo(() => predictSpamNaiveBayes(SAMPLE_SPAM_MSG, 1), []);
  const active = alpha === 0 ? resNo : resYes;

  return (
    <ModelShell
      title="Impacto de una sola palabra no vista: α = 0 vs. Laplace (α = 1)"
      subtitle="Mensaje de prueba: «calidad · envío · excelente · oferta». «oferta» nunca apareció en reseñas legítimas del entrenamiento."
    >
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={alpha === 0}
          onClick={() => setAlpha(0)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
            alpha === 0
              ? "border-data-err bg-data-err/10 text-data-err"
              : "border-line bg-canvas text-ink-secondary"
          }`}
        >
          Sin suavizado (α = 0)
        </button>
        <button
          type="button"
          aria-pressed={alpha === 1}
          onClick={() => setAlpha(1)}
          className={`rounded-full border px-3.5 py-1.5 text-xs font-medium ${
            alpha === 1
              ? "border-data-ok bg-data-ok/10 text-data-ok"
              : "border-line bg-canvas text-ink-secondary"
          }`}
        >
          Laplace (α = 1)
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
          <div className="text-ink-muted">Probabilidad estimada de spam</div>
          <div
            className={`font-mono-tabular text-3xl font-semibold ${
              active.isSpam ? "text-data-err" : "text-data-ok"
            }`}
          >
            {(active.probSpam * 100).toFixed(1).replace(".", ",")}%
          </div>
          <div className="text-ink-secondary">
            {alpha === 0
              ? "Al tener conteo 0 en legítimas, «oferta» fuerza spam al 100% e ignora las 3 palabras positivas."
              : "Laplace mantiene verosimilitudes positivas y deja que «calidad, envío y excelente» pesen en la decisión."}
          </div>
        </div>
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
          <div className="font-semibold text-ink">Aporte en log-odds por palabra</div>
          {active.contributions.map((c) => (
            <div key={c.word} className="flex justify-between">
              <span className="text-ink">«{c.word}»</span>
              <span
                className={`font-mono-tabular font-semibold ${
                  c.logOdds >= 0 ? "text-data-err" : "text-data-ok"
                }`}
              >
                {c.hasZero && alpha === 0
                  ? "∞ (colapso)"
                  : `${c.logOdds >= 0 ? "+" : "−"}${Math.abs(c.logOdds).toFixed(2).replace(".", ",")}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </ModelShell>
  );
}

// 10. CRÉDITO SVM: Lineal vs RBF
export function CreditSvmModelVisual() {
  const linear = useMemo(() => fitCreditLinearBaseline(), []);
  const rbf = useMemo(() => fitCreditSvmRbf(1.2, 4), []);

  return (
    <ModelShell
      title="Frontera lineal rígida vs. SVM con Kernel RBF"
      subtitle="Evaluado sobre las 84 solicitudes históricas estandarizadas. Observa cuántos impagos se cuelan cuando la frontera no puede curvarse."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-2">
          <div className="text-xs font-semibold text-data-b">SVM / Recta lineal</div>
          <div className="font-mono-tabular text-3xl font-semibold text-ink">
            {(linear.accuracy * 100).toFixed(1).replace(".", ",")}%
          </div>
          <div className="text-xs text-ink-secondary">
            Exactitud · <strong className="text-data-err">{linear.fpDefaultApproved} impagos</strong> aprobados por error (FP)
          </div>
        </div>
        <div className="rounded-xl border border-data-ok/35 bg-data-ok/5 p-4 space-y-2">
          <div className="text-xs font-semibold text-data-ok">SVM con Kernel RBF (γ = 1,2)</div>
          <div className="font-mono-tabular text-3xl font-semibold text-data-ok">
            {(rbf.accuracy * 100).toFixed(1).replace(".", ",")}%
          </div>
          <div className="text-xs text-ink-secondary">
            Exactitud · <strong className="text-ink">{rbf.fpDefaultApproved} impagos</strong> aprobados · {rbf.supportCount} vectores soporte
          </div>
        </div>
      </div>
    </ModelShell>
  );
}

// 11. SENSORES: ε muy amplio vs calibrado
export function SensorModelVisual() {
  const wide = useMemo(() => runSensorDbscan(1.3, 4), []);
  const tuned = useMemo(() => runSensorDbscan(0.65, 4), []);
  const tight = useMemo(() => runSensorDbscan(0.28, 4), []);

  const cards = [
    { label: "ε = 0,28 (muy estricto)", res: tight, tone: "text-data-b" },
    { label: "ε = 0,65 (calibrado)", res: tuned, tone: "text-data-ok" },
    { label: "ε = 1,30 (muy laxo)", res: wide, tone: "text-data-err" },
  ];

  return (
    <ModelShell
      title="Compromiso precisión vs. recall al calibrar el radio ε"
      subtitle="12 fallos reales ocultos entre 94 lecturas sanas en dos regímenes (eco y pico)."
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-line bg-canvas p-4 space-y-2">
            <div className="font-semibold text-ink">{c.label}</div>
            <div className={`font-mono-tabular text-2xl font-semibold ${c.tone}`}>
              F1 {c.res.f1.toFixed(2).replace(".", ",")}
            </div>
            <div className="font-mono-tabular text-ink-secondary space-y-0.5">
              <div>Clústeres normales: {c.res.clusterCount}</div>
              <div>Detectadas: {c.res.tp}/12 (FN: {c.res.fn})</div>
              <div>Falsas alarmas (FP): {c.res.fp}</div>
            </div>
          </div>
        ))}
      </div>
    </ModelShell>
  );
}

// 12. VISIÓN CNN: Suavizado vs Borde vertical sobre grieta
export function VisionModelVisual() {
  const grid = useMemo(() => createVisionPreset("grieta-vertical"), []);
  const blur = useMemo(() => runInspectionCnn(grid, "suavizado", true), [grid]);
  const vert = useMemo(() => runInspectionCnn(grid, "vertical", true), [grid]);

  return (
    <ModelShell
      title="Por qué importa elegir el filtro adecuado sobre una grieta vertical"
      subtitle="Misma pieza con defecto vertical evaluada con dos kernels 3×3 distintos (umbral de rechazo = 1,20)."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-line bg-canvas p-4 space-y-1.5">
          <div className="font-semibold text-data-b">Kernel de suavizado medio</div>
          <div className="font-mono-tabular text-2xl font-semibold text-ink">
            {blur.maxActivation.toFixed(2).replace(".", ",")}
          </div>
          <div className="text-ink-secondary">
            Veredicto: <strong>{blur.isDefective ? "Defectuosa" : "Apta (se escapa)"}</strong>. Difumina la grieta y no dispara la alarma.
          </div>
        </div>
        <div className="rounded-xl border border-data-ok/35 bg-data-ok/5 p-4 space-y-1.5">
          <div className="font-semibold text-data-ok">Kernel de borde vertical</div>
          <div className="font-mono-tabular text-2xl font-semibold text-data-ok">
            {vert.maxActivation.toFixed(2).replace(".", ",")}
          </div>
          <div className="text-ink-secondary">
            Veredicto: <strong>{vert.isDefective ? "Defectuosa (detectada)" : "Apta"}</strong>. Amplifica el contraste brusco a lo largo de la grieta.
          </div>
        </div>
      </div>
    </ModelShell>
  );
}

// 13. ALMACÉN RL: Ruta miope vs Q-Learning
export function WarehouseModelVisual() {
  const res = useMemo(
    () => trainWarehouseQLearning({ episodes: 140, gamma: 0.92, congested: true }),
    []
  );

  return (
    <ModelShell
      title="Ruta miope directa vs. política aprendida con Q-Learning"
      subtitle="Comparación del retorno acumulado tras 140 episodios en el almacén con pasillos congestionados (−7 pts/paso)."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-data-err/30 bg-canvas p-4 space-y-1.5">
          <div className="font-semibold text-data-err">Ruta miope (cruza el atasco)</div>
          <div className="font-mono-tabular text-3xl font-semibold text-data-err">
            {res.naiveReward} pts
          </div>
          <div className="text-ink-secondary">
            Atraviesa (1,2) y (2,2), sufriendo dos penalizaciones de congestión.
          </div>
        </div>
        <div className="rounded-xl border border-data-ok/35 bg-data-ok/5 p-4 space-y-1.5">
          <div className="font-semibold text-data-ok">Política Q-Learning (rodeo óptimo)</div>
          <div className="font-mono-tabular text-3xl font-semibold text-data-ok">
            +{res.pathReward} pts
          </div>
          <div className="text-ink-secondary">
            Llega a (4,4) en {res.pathSteps} pasos rodeando los pasillos saturados.
          </div>
        </div>
      </div>
    </ModelShell>
  );
}

// 14. ATENCIÓN: Bag-of-Words vs Self-Attention en ticket negado
export function AttentionModelVisual() {
  const res = useMemo(() => runTicketAttention("negacion", 0.7), []);

  return (
    <ModelShell
      title="Ticket «Consulta factura no hubo cobro duplicado»: BoW vs. Atención"
      subtitle="Muestra cómo un clasificador por palabras clave sobre-reacciona mientras la atención contextual atenúa la urgencia."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs">
        <div className="rounded-xl border border-data-err/30 bg-canvas p-4 space-y-1.5">
          <div className="font-semibold text-data-err">Conteo de palabras clave (BoW)</div>
          <div className="font-mono-tabular text-2xl font-semibold text-data-err">
            {(res.bowScore * 100).toFixed(0)}% · {res.bowPriority}
          </div>
          <div className="text-ink-secondary">
            Suma «cobro» + «duplicado» e ignora que la frase empieza con «no hubo».
          </div>
        </div>
        <div className="rounded-xl border border-data-ok/35 bg-data-ok/5 p-4 space-y-1.5">
          <div className="font-semibold text-data-ok">Self-Attention (T = 0,7)</div>
          <div className="font-mono-tabular text-2xl font-semibold text-data-ok">
            {(res.attentionScore * 100).toFixed(0)}% · {res.priority}
          </div>
          <div className="text-ink-secondary">
            Usa el peso hacia «no» para rebajar la prioridad y evitar un escalado innecesario.
          </div>
        </div>
      </div>
    </ModelShell>
  );
}
