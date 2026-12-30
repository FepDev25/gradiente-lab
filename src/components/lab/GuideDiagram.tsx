"use client";

import type { ReactNode } from "react";
import type { GuideDiagramId } from "@/data/guides/types";

function EspacioFeaturesDiagram() {
  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación del espacio de características antes y después de escalar con Z-Score"
    >
      {/* Panel izquierdo: Sin escalar */}
      <g>
        <text
          x="135"
          y="24"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#111827"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Sin escalar
        </text>
        <rect
          x="35"
          y="38"
          width="200"
          height="148"
          rx="10"
          fill="#F7F8FA"
          stroke="#E2E6EC"
        />
        {/* Rejilla */}
        <line x1="85" y1="38" x2="85" y2="186" stroke="#E2E6EC" />
        <line x1="135" y1="38" x2="135" y2="186" stroke="#E2E6EC" />
        <line x1="185" y1="38" x2="185" y2="186" stroke="#E2E6EC" />
        <line x1="35" y1="112" x2="235" y2="112" stroke="#E2E6EC" />
        {/* Ejes */}
        <text
          x="135"
          y="206"
          textAnchor="middle"
          fontSize="11"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Precio ($) — rango 50.000
        </text>
        <text
          x="18"
          y="112"
          textAnchor="middle"
          fontSize="11"
          fill="#4B5563"
          transform="rotate(-90 18 112)"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Hab. (1–5)
        </text>
        {/* Distancias */}
        <line
          x1="70"
          y1="116"
          x2="72"
          y2="108"
          stroke="#DC2626"
          strokeWidth="2"
          strokeDasharray="3 2"
        />
        <line
          x1="70"
          y1="116"
          x2="196"
          y2="116"
          stroke="#DC2626"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <text
          x="134"
          y="132"
          textAnchor="middle"
          fontSize="10"
          fill="#DC2626"
          fontWeight="600"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          d(A,C) = 50.000
        </text>
        <text
          x="96"
          y="96"
          textAnchor="middle"
          fontSize="10"
          fill="#DC2626"
          fontWeight="600"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          d(A,B) ≈ 100
        </text>
        {/* Puntos A, B, C */}
        <circle cx="70" cy="116" r="6" fill="#2563EB" />
        <text
          x="58"
          y="132"
          fontSize="11"
          fontWeight="600"
          fill="#2563EB"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          A
        </text>
        <circle cx="72" cy="108" r="6" fill="#D97706" />
        <text
          x="58"
          y="102"
          fontSize="11"
          fontWeight="600"
          fill="#D97706"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          B
        </text>
        <circle cx="196" cy="116" r="6" fill="#059669" />
        <text
          x="207"
          y="120"
          fontSize="11"
          fontWeight="600"
          fill="#059669"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          C
        </text>
      </g>

      {/* Flecha central */}
      <g>
        <line
          x1="258"
          y1="112"
          x2="342"
          y2="112"
          stroke="#2563EB"
          strokeWidth="2.5"
        />
        <polygon points="342,106 355,112 342,118" fill="#2563EB" />
        <rect
          x="266"
          y="80"
          width="74"
          height="22"
          rx="11"
          fill="#DBEAFE"
        />
        <text
          x="303"
          y="95"
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill="#2563EB"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Z-Score
        </text>
        <text
          x="303"
          y="132"
          textAnchor="middle"
          fontSize="10"
          fill="#6B7280"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          μ=0, σ=1
        </text>
      </g>

      {/* Panel derecho: Escalado */}
      <g>
        <text
          x="485"
          y="24"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#111827"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Escalado (equilibrado)
        </text>
        <rect
          x="385"
          y="38"
          width="200"
          height="148"
          rx="10"
          fill="#F7F8FA"
          stroke="#E2E6EC"
        />
        {/* Rejilla */}
        <line x1="435" y1="38" x2="435" y2="186" stroke="#E2E6EC" />
        <line x1="485" y1="38" x2="485" y2="186" stroke="#CBD5E1" strokeDasharray="3 3" />
        <line x1="535" y1="38" x2="535" y2="186" stroke="#E2E6EC" />
        <line x1="385" y1="112" x2="585" y2="112" stroke="#CBD5E1" strokeDasharray="3 3" />
        {/* Ejes */}
        <text
          x="485"
          y="206"
          textAnchor="middle"
          fontSize="11"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          z(Precio)
        </text>
        <text
          x="370"
          y="112"
          textAnchor="middle"
          fontSize="11"
          fill="#4B5563"
          transform="rotate(-90 370 112)"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          z(Hab.)
        </text>
        {/* Distancias equilibradas */}
        <line
          x1="448"
          y1="146"
          x2="449"
          y2="68"
          stroke="#059669"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <line
          x1="448"
          y1="146"
          x2="528"
          y2="146"
          stroke="#059669"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <text
          x="488"
          y="163"
          textAnchor="middle"
          fontSize="10"
          fill="#059669"
          fontWeight="600"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          d = 2,12
        </text>
        <text
          x="418"
          y="108"
          textAnchor="middle"
          fontSize="10"
          fill="#059669"
          fontWeight="600"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          d = 2,12
        </text>
        {/* Puntos A, B, C */}
        <circle cx="448" cy="146" r="6" fill="#2563EB" />
        <text
          x="431"
          y="151"
          fontSize="11"
          fontWeight="600"
          fill="#2563EB"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          A
        </text>
        <circle cx="449" cy="68" r="6" fill="#D97706" />
        <text
          x="460"
          y="72"
          fontSize="11"
          fontWeight="600"
          fill="#D97706"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          B
        </text>
        <circle cx="528" cy="146" r="6" fill="#059669" />
        <text
          x="539"
          y="151"
          fontSize="11"
          fontWeight="600"
          fill="#059669"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          C
        </text>
      </g>
    </svg>
  );
}

function FuncionesPerdidaDiagram() {
  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación visual entre residuos lineales de MAE y residuos cuadráticos de MSE"
    >
      {/* Panel izquierdo: MAE */}
      <g>
        <text
          x="155"
          y="24"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#2563EB"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          MAE — Castigo lineal |e|
        </text>
        <rect
          x="30"
          y="38"
          width="250"
          height="156"
          rx="10"
          fill="#F7F8FA"
          stroke="#E2E6EC"
        />
        {/* Recta predicción */}
        <line
          x1="46"
          y1="158"
          x2="264"
          y2="132"
          stroke="#D97706"
          strokeWidth="2.5"
        />
        {/* Residuos lineales */}
        <line x1="78" y1="154" x2="78" y2="165" stroke="#2563EB" strokeWidth="3" />
        <line x1="128" y1="148" x2="128" y2="136" stroke="#2563EB" strokeWidth="3" />
        <line x1="178" y1="142" x2="178" y2="152" stroke="#2563EB" strokeWidth="3" />
        <line x1="232" y1="136" x2="232" y2="62" stroke="#DC2626" strokeWidth="3.5" />
        {/* Puntos */}
        <circle cx="78" cy="165" r="5" fill="#111827" />
        <circle cx="128" cy="136" r="5" fill="#111827" />
        <circle cx="178" cy="152" r="5" fill="#111827" />
        <circle cx="232" cy="62" r="5.5" fill="#DC2626" />
        <text
          x="212"
          y="96"
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#DC2626"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          e = +14
        </text>
        <text
          x="155"
          y="214"
          textAnchor="middle"
          fontSize="11"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Outlier ≈ 82,4% del total (MAE = 4,25)
        </text>
      </g>

      {/* Panel derecho: MSE */}
      <g>
        <text
          x="485"
          y="24"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#DC2626"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          MSE — Castigo cuadrático e²
        </text>
        <rect
          x="360"
          y="38"
          width="250"
          height="156"
          rx="10"
          fill="#F7F8FA"
          stroke="#E2E6EC"
        />
        {/* Recta predicción */}
        <line
          x1="376"
          y1="158"
          x2="594"
          y2="132"
          stroke="#D97706"
          strokeWidth="2.5"
        />
        {/* Cuadrados pequeños */}
        <rect
          x="408"
          y="154"
          width="11"
          height="11"
          fill="#2563EB"
          fillOpacity="0.22"
          stroke="#2563EB"
        />
        <rect
          x="458"
          y="136"
          width="12"
          height="12"
          fill="#2563EB"
          fillOpacity="0.22"
          stroke="#2563EB"
        />
        <rect
          x="508"
          y="142"
          width="10"
          height="10"
          fill="#2563EB"
          fillOpacity="0.22"
          stroke="#2563EB"
        />
        {/* Cuadrado enorme del outlier */}
        <rect
          x="488"
          y="62"
          width="74"
          height="74"
          fill="#DC2626"
          fillOpacity="0.18"
          stroke="#DC2626"
          strokeWidth="1.75"
        />
        <text
          x="525"
          y="103"
          textAnchor="middle"
          fontSize="12"
          fontWeight="700"
          fill="#DC2626"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          14² = 196
        </text>
        {/* Puntos */}
        <circle cx="408" cy="165" r="5" fill="#111827" />
        <circle cx="458" cy="136" r="5" fill="#111827" />
        <circle cx="508" cy="152" r="5" fill="#111827" />
        <circle cx="562" cy="62" r="5.5" fill="#DC2626" />
        <text
          x="485"
          y="214"
          textAnchor="middle"
          fontSize="11"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Outlier ≈ 98,5% del total (MSE = 49,75)
        </text>
      </g>
    </svg>
  );
}

function DescensoGradienteDiagram() {
  return (
    <svg
      viewBox="0 0 640 220"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Tres trayectorias de descenso de gradiente sobre una parábola según la tasa de aprendizaje"
    >
      {/* Panel 1: alpha pequeña */}
      <g>
        <text
          x="110"
          y="22"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill="#2563EB"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          α pequeña (lenta)
        </text>
        <rect x="20" y="34" width="180" height="150" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <path
          d="M 38 56 Q 110 248 182 56"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="2.5"
        />
        <polyline
          points="46,74 56,92 65,107 74,120"
          fill="none"
          stroke="#2563EB"
          strokeWidth="2"
        />
        <circle cx="46" cy="74" r="4" fill="#2563EB" />
        <circle cx="56" cy="92" r="4" fill="#2563EB" />
        <circle cx="65" cy="107" r="4" fill="#2563EB" />
        <circle cx="74" cy="120" r="4" fill="#2563EB" />
        <circle cx="110" cy="152" r="4" fill="none" stroke="#059669" strokeWidth="2" />
        <text
          x="110"
          y="204"
          textAnchor="middle"
          fontSize="10.5"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Muchos pasos para llegar
        </text>
      </g>

      {/* Panel 2: alpha optima */}
      <g>
        <text
          x="320"
          y="22"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill="#059669"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          α óptima (converge)
        </text>
        <rect x="230" y="34" width="180" height="150" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <path
          d="M 248 56 Q 320 248 392 56"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="2.5"
        />
        <polyline
          points="256,74 282,126 300,145 312,151 320,152"
          fill="none"
          stroke="#059669"
          strokeWidth="2"
        />
        <circle cx="256" cy="74" r="4" fill="#059669" />
        <circle cx="282" cy="126" r="4" fill="#059669" />
        <circle cx="300" cy="145" r="4" fill="#059669" />
        <circle cx="312" cy="151" r="4" fill="#059669" />
        <circle cx="320" cy="152" r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <text
          x="320"
          y="204"
          textAnchor="middle"
          fontSize="10.5"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Desciende directo al valle
        </text>
      </g>

      {/* Panel 3: alpha grande */}
      <g>
        <text
          x="530"
          y="22"
          textAnchor="middle"
          fontSize="12"
          fontWeight="600"
          fill="#DC2626"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          α grande (diverge)
        </text>
        <rect x="440" y="34" width="180" height="150" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <path
          d="M 458 56 Q 530 248 602 56"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="2.5"
        />
        <polyline
          points="482,110 582,92 464,66 599,52"
          fill="none"
          stroke="#DC2626"
          strokeWidth="2"
          strokeDasharray="4 2"
        />
        <circle cx="482" cy="110" r="4" fill="#DC2626" />
        <circle cx="582" cy="92" r="4" fill="#DC2626" />
        <circle cx="464" cy="66" r="4" fill="#DC2626" />
        <circle cx="599" cy="52" r="4" fill="#DC2626" />
        <text
          x="530"
          y="204"
          textAnchor="middle"
          fontSize="10.5"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Rebota cada vez más alto
        </text>
      </g>
    </svg>
  );
}

function BiasVarianceDiagram() {
  return (
    <svg
      viewBox="0 0 640 240"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Curvas de error de entrenamiento y validación frente a la complejidad del modelo mostrando subajuste, zona óptima y sobreajuste"
    >
      <rect x="70" y="30" width="510" height="162" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
      {/* Franja zona óptima */}
      <rect x="275" y="30" width="100" height="162" fill="#059669" fillOpacity="0.1" />
      <line x1="275" y1="30" x2="275" y2="192" stroke="#059669" strokeDasharray="4 4" strokeOpacity="0.55" />
      <line x1="375" y1="30" x2="375" y2="192" stroke="#059669" strokeDasharray="4 4" strokeOpacity="0.55" />

      {/* Etiquetas de zona */}
      <text x="172" y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        Subajuste (alto sesgo)
      </text>
      <text x="325" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-sans)" }}>
        Zona óptima
      </text>
      <text x="478" y="50" textAnchor="middle" fontSize="11" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        Sobreajuste (alta varianza)
      </text>

      {/* Piso ruido irreducible */}
      <line x1="70" y1="158" x2="580" y2="158" stroke="#9CA3AF" strokeDasharray="3 4" />
      <text x="572" y="152" textAnchor="end" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
        ruido irreducible σ²
      </text>

      {/* Curva Entrenamiento (Train) */}
      <path
        d="M 90 66 C 170 112 260 156 560 182"
        fill="none"
        stroke="#2563EB"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Curva Validación */}
      <path
        d="M 90 62 C 180 108 265 138 325 136 C 395 134 480 96 560 44"
        fill="none"
        stroke="#D97706"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Punto mínimo */}
      <circle cx="325" cy="136" r="6" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />

      {/* Leyenda */}
      <g transform="translate(86, 174)">
        <line x1="0" y1="0" x2="18" y2="0" stroke="#2563EB" strokeWidth="3" />
        <text x="24" y="4" fontSize="11" fill="#111827" fontWeight="600" style={{ fontFamily: "var(--font-sans)" }}>
          Error de entrenamiento
        </text>
        <line x1="175" y1="0" x2="193" y2="0" stroke="#D97706" strokeWidth="3" />
        <text x="199" y="4" fontSize="11" fill="#111827" fontWeight="600" style={{ fontFamily: "var(--font-sans)" }}>
          Error de validación
        </text>
      </g>

      {/* Ejes */}
      <text x="325" y="218" textAnchor="middle" fontSize="12" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
        Complejidad del modelo →
      </text>
      <text
        x="38"
        y="112"
        textAnchor="middle"
        fontSize="12"
        fill="#4B5563"
        transform="rotate(-90 38 112)"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        Error
      </text>
    </svg>
  );
}

function MetricasEvaluacionDiagram() {
  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Matriz de confusión 2x2 vinculada al umbral de probabilidad entre dos clases"
    >
      {/* Izquierda: Distribuciones + umbral */}
      <g>
        <text
          x="165"
          y="24"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#111827"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Efecto del umbral τ
        </text>
        <rect x="26" y="38" width="278" height="156" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Curva negativos (azul) */}
        <path
          d="M 38 172 C 68 172 86 68 126 68 C 166 68 184 172 214 172"
          fill="#2563EB"
          fillOpacity="0.16"
          stroke="#2563EB"
          strokeWidth="2.5"
        />
        {/* Curva positivos (ámbar) */}
        <path
          d="M 118 172 C 148 172 166 68 206 68 C 246 68 264 172 292 172"
          fill="#D97706"
          fillOpacity="0.16"
          stroke="#D97706"
          strokeWidth="2.5"
        />
        {/* Umbral τ */}
        <line x1="166" y1="48" x2="166" y2="180" stroke="#111827" strokeWidth="2" strokeDasharray="5 3" />
        <rect x="148" y="42" width="36" height="18" rx="9" fill="#111827" />
        <text
          x="166"
          y="55"
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#FFFFFF"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          τ=0,5
        </text>
        {/* Etiquetas */}
        <text x="108" y="160" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
          VN
        </text>
        <text x="150" y="160" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
          FN
        </text>
        <text x="182" y="160" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
          FP
        </text>
        <text x="224" y="160" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
          VP
        </text>
        <text
          x="165"
          y="214"
          textAnchor="middle"
          fontSize="10.5"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          ← Bajar τ sube Recall · Subir τ sube Precisión →
        </text>
      </g>

      {/* Derecha: Matriz 2x2 */}
      <g>
        <text
          x="475"
          y="24"
          textAnchor="middle"
          fontSize="13"
          fontWeight="600"
          fill="#111827"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          Matriz de confusión (ejemplo)
        </text>
        <text x="424" y="48" textAnchor="middle" fontSize="10" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
          Pred. Positivo
        </text>
        <text x="536" y="48" textAnchor="middle" fontSize="10" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
          Pred. Negativo
        </text>
        <text
          x="356"
          y="96"
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#6B7280"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Real +
        </text>
        <text
          x="356"
          y="164"
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#6B7280"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Real −
        </text>

        {/* VP */}
        <rect x="370" y="58" width="108" height="62" rx="10" fill="#D1FAE5" stroke="#059669" />
        <text x="424" y="84" textAnchor="middle" fontSize="18" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
          VP = 8
        </text>
        <text x="424" y="104" textAnchor="middle" fontSize="10" fill="#065F46" style={{ fontFamily: "var(--font-sans)" }}>
          Acierto positivo
        </text>

        {/* FN */}
        <rect x="484" y="58" width="108" height="62" rx="10" fill="#FEE2E2" stroke="#DC2626" />
        <text x="538" y="84" textAnchor="middle" fontSize="18" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
          FN = 2
        </text>
        <text x="538" y="104" textAnchor="middle" fontSize="10" fill="#991B1B" style={{ fontFamily: "var(--font-sans)" }}>
          Positivo perdido
        </text>

        {/* FP */}
        <rect x="370" y="128" width="108" height="62" rx="10" fill="#FEF3C7" stroke="#D97706" />
        <text x="424" y="154" textAnchor="middle" fontSize="18" fontWeight="700" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
          FP = 4
        </text>
        <text x="424" y="174" textAnchor="middle" fontSize="10" fill="#92400E" style={{ fontFamily: "var(--font-sans)" }}>
          Falsa alarma
        </text>

        {/* VN */}
        <rect x="484" y="128" width="108" height="62" rx="10" fill="#D1FAE5" stroke="#059669" />
        <text x="538" y="154" textAnchor="middle" fontSize="18" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
          VN = 86
        </text>
        <text x="538" y="174" textAnchor="middle" fontSize="10" fill="#065F46" style={{ fontFamily: "var(--font-sans)" }}>
          Acierto negativo
        </text>

        <text
          x="481"
          y="214"
          textAnchor="middle"
          fontSize="10.5"
          fill="#4B5563"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          Precisión 66,7% · Recall 80,0% · F1 72,7%
        </text>
      </g>
    </svg>
  );
}

function RegresionLinealDiagram() {
  // Mapeo: x in [0, 5] -> [80, 560], y in [0, 10.5] -> [190, 28]
  const sx = (x: number) => 80 + (x / 5) * 480;
  const sy = (y: number) => 190 - (y / 10.5) * 162;

  const pts = [
    { x: 1, y: 3, yhat: 3.2 },
    { x: 2, y: 5, yhat: 4.9 },
    { x: 3, y: 7, yhat: 6.6 },
    { x: 4, y: 8, yhat: 8.3 },
  ];

  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Recta de regresión lineal OLS mostrando intercepto b, pendiente w y residuos verticales"
    >
      <rect x="70" y="22" width="510" height="174" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
      {/* Rejilla vertical */}
      {[1, 2, 3, 4].map((xv) => (
        <line key={xv} x1={sx(xv)} y1="22" x2={sx(xv)} y2="196" stroke="#E2E6EC" />
      ))}
      {/* Eje x=0 */}
      <line x1={sx(0)} y1="22" x2={sx(0)} y2="196" stroke="#CBD5E1" strokeWidth="1.5" />

      {/* Triángulo de pendiente entre x=2 y x=3 sobre la recta */}
      <line
        x1={sx(2)}
        y1={sy(4.9)}
        x2={sx(3)}
        y2={sy(4.9)}
        stroke="#2563EB"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <line
        x1={sx(3)}
        y1={sy(4.9)}
        x2={sx(3)}
        y2={sy(6.6)}
        stroke="#2563EB"
        strokeWidth="2"
      />
      <text
        x={sx(2.5)}
        y={sy(4.9) + 15}
        textAnchor="middle"
        fontSize="10.5"
        fontWeight="600"
        fill="#2563EB"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        +1 hora
      </text>
      <text
        x={sx(3) + 8}
        y={(sy(4.9) + sy(6.6)) / 2 + 4}
        fontSize="10.5"
        fontWeight="600"
        fill="#2563EB"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        w = +1,7
      </text>

      {/* Recta OLS y = 1.7x + 1.5 */}
      <line
        x1={sx(0)}
        y1={sy(1.5)}
        x2={sx(5)}
        y2={sy(10)}
        stroke="#D97706"
        strokeWidth="3"
        strokeLinecap="round"
      />

      {/* Residuos verticales */}
      {pts.map((p, i) => (
        <line
          key={i}
          x1={sx(p.x)}
          y1={sy(p.y)}
          x2={sx(p.x)}
          y2={sy(p.yhat)}
          stroke="#DC2626"
          strokeWidth="3"
        />
      ))}

      {/* Intercepto b */}
      <circle cx={sx(0)} cy={sy(1.5)} r="6" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x={sx(0) + 12}
        y={sy(1.5) + 4}
        fontSize="11"
        fontWeight="600"
        fill="#059669"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        b = 1,5
      </text>

      {/* Puntos reales */}
      {pts.map((p, i) => (
        <g key={i}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r="5.5" fill="#111827" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      ))}

      {/* Predicción x=5 */}
      <circle cx={sx(5)} cy={sy(10)} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <text
        x={sx(5) - 10}
        y={sy(10) + 4}
        textAnchor="end"
        fontSize="10.5"
        fontWeight="600"
        fill="#D97706"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        ŷ(5) = 10,0
      </text>

      {/* Etiqueta de ecuación */}
      <rect x="108" y="34" width="144" height="24" rx="12" fill="#FEF3C7" stroke="#D97706" strokeOpacity="0.4" />
      <text
        x="180"
        y="50"
        textAnchor="middle"
        fontSize="11.5"
        fontWeight="600"
        fill="#92400E"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        ŷ = 1,7x + 1,5
      </text>

      {/* Ejes */}
      <text x="325" y="218" textAnchor="middle" fontSize="11.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
        Horas de estudio (x) · barras rojas = residuos (y − ŷ)
      </text>
      <text
        x="42"
        y="110"
        textAnchor="middle"
        fontSize="11.5"
        fill="#4B5563"
        transform="rotate(-90 42 110)"
        style={{ fontFamily: "var(--font-sans)" }}
      >
        Nota (y)
      </text>
    </svg>
  );
}

function RegresionLogisticaDiagram() {
  // z in [-5, 5] -> [80, 560], p in [0, 1] -> [184, 38]
  const sz = (z: number) => 80 + ((z + 5) / 10) * 480;
  const sp = (p: number) => 184 - p * 146;
  const sig = (z: number) => 1 / (1 + Math.exp(-z));

  const pathPoints: string[] = [];
  for (let i = 0; i <= 50; i++) {
    const z = -5 + (i / 50) * 10;
    pathPoints.push(`${sz(z).toFixed(1)},${sp(sig(z)).toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Curva sigmoide mapeando la puntuación lineal z al intervalo de probabilidad entre 0 y 1"
    >
      <rect x="70" y="26" width="500" height="170" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
      {/* Guías horizontales 0, 0.5, 1 */}
      <line x1="70" y1={sp(1)} x2="570" y2={sp(1)} stroke="#CBD5E1" strokeDasharray="3 3" />
      <line x1="70" y1={sp(0.5)} x2="570" y2={sp(0.5)} stroke="#D97706" strokeDasharray="5 4" strokeWidth="1.5" />
      <line x1="70" y1={sp(0)} x2="570" y2={sp(0)} stroke="#CBD5E1" strokeDasharray="3 3" />
      {/* Eje vertical z=0 */}
      <line x1={sz(0)} y1="26" x2={sz(0)} y2="196" stroke="#CBD5E1" strokeDasharray="4 4" />

      {/* Etiquetas eje Y */}
      <text x="60" y={sp(1) + 4} textAnchor="end" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        1,0
      </text>
      <text x="60" y={sp(0.5) + 4} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        0,5
      </text>
      <text x="60" y={sp(0) + 4} textAnchor="end" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        0,0
      </text>

      {/* Curva sigmoide */}
      <polyline
        points={pathPoints.join(" ")}
        fill="none"
        stroke="#2563EB"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Punto A: z = -3 */}
      <circle cx={sz(-3)} cy={sp(sig(-3))} r="6" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sz(-3)} y={sp(sig(-3)) - 12} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        A: 4,7% (z=−3)
      </text>

      {/* Punto B: z = 0 */}
      <circle cx={sz(0)} cy={sp(0.5)} r="6.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sz(0) + 12} y={sp(0.5) + 18} fontSize="10.5" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        B: 50% (frontera)
      </text>

      {/* Punto C: z = +3 */}
      <circle cx={sz(3)} cy={sp(sig(3))} r="6" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sz(3)} y={sp(sig(3)) + 20} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
        C: 95,3% (z=+3)
      </text>

      {/* Etiqueta umbral */}
      <text x="560" y={sp(0.5) - 6} textAnchor="end" fontSize="10" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        umbral τ = 0,5
      </text>

      <text x="320" y="218" textAnchor="middle" fontSize="11.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
        Puntuación lineal z = w·x + b
      </text>
    </svg>
  );
}

function KnnDiagram() {
  // x in [0, 6] -> [120, 520], y in [0, 5] -> [190, 26]
  const sx = (x: number) => 120 + (x / 6) * 400;
  const sy = (y: number) => 190 - (y / 5) * 164;
  // Radio exacto hasta B1=(3,1) desde q=(2,2) usando escala promedio en px
  const rx = Math.hypot(sx(3) - sx(2), sy(1) - sy(2));

  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Punto consulta q rodeado por sus 3 vecinos más cercanos con distancias euclidianas etiquetadas"
    >
      <rect x="100" y="18" width="440" height="182" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
      {/* Rejilla */}
      {[1, 2, 3, 4, 5].map((xv) => (
        <line key={`x-${xv}`} x1={sx(xv)} y1="18" x2={sx(xv)} y2="200" stroke="#E2E6EC" />
      ))}
      {[1, 2, 3, 4].map((yv) => (
        <line key={`y-${yv}`} x1="100" y1={sy(yv)} x2="540" y2={sy(yv)} stroke="#E2E6EC" />
      ))}

      {/* Círculo K=3 */}
      <circle
        cx={sx(2)}
        cy={sy(2)}
        r={rx}
        fill="#2563EB"
        fillOpacity="0.06"
        stroke="#2563EB"
        strokeWidth="1.75"
        strokeDasharray="6 4"
      />

      {/* Líneas de distancia a los 3 vecinos */}
      <line x1={sx(2)} y1={sy(2)} x2={sx(1)} y2={sy(2)} stroke="#2563EB" strokeWidth="2.2" />
      <line x1={sx(2)} y1={sy(2)} x2={sx(2)} y2={sy(3)} stroke="#2563EB" strokeWidth="2.2" />
      <line x1={sx(2)} y1={sy(2)} x2={sx(3)} y2={sy(1)} stroke="#D97706" strokeWidth="2.2" />
      {/* Línea gris hacia B2 fuera del círculo */}
      <line x1={sx(2)} y1={sy(2)} x2={sx(5)} y2={sy(4)} stroke="#9CA3AF" strokeWidth="1.5" strokeDasharray="3 4" />

      {/* Etiquetas distancia */}
      <text x={(sx(1) + sx(2)) / 2} y={sy(2) + 14} textAnchor="middle" fontSize="10" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        1,00
      </text>
      <text x={sx(2) + 18} y={(sy(2) + sy(3)) / 2 + 3} fontSize="10" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        1,00
      </text>
      <text x={(sx(2) + sx(3)) / 2 + 18} y={(sy(2) + sy(1)) / 2 + 2} fontSize="10" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        1,41
      </text>
      <text x={(sx(2) + sx(5)) / 2 + 4} y={(sy(2) + sy(4)) / 2 - 8} fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
        d = 3,61 (fuera)
      </text>

      {/* Vecinos */}
      <circle cx={sx(1)} cy={sy(2)} r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(1) - 12} y={sy(2) + 4} textAnchor="end" fontSize="11" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        A₁
      </text>

      <circle cx={sx(2)} cy={sy(3)} r="7" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(2)} y={sy(3) - 11} textAnchor="middle" fontSize="11" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        A₂
      </text>

      <circle cx={sx(3)} cy={sy(1)} r="7" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(3) + 12} y={sy(1) + 4} fontSize="11" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        B₁
      </text>

      <circle cx={sx(5)} cy={sy(4)} r="7" fill="#D97706" fillOpacity="0.45" stroke="#D97706" strokeWidth="1.5" />
      <text x={sx(5)} y={sy(4) - 11} textAnchor="middle" fontSize="11" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
        B₂
      </text>

      {/* Consulta q */}
      <circle cx={sx(2)} cy={sy(2)} r="8" fill="#059669" stroke="#FFFFFF" strokeWidth="2" />
      <text x={sx(2) - 14} y={sy(2) + 20} textAnchor="end" fontSize="11.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        q (2,2)
      </text>

      <text x="320" y="219" textAnchor="middle" fontSize="11" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        K = 3 vecinos más cercanos: 2 Azul vs 1 Ámbar → q se clasifica como Azul
      </text>
    </svg>
  );
}

function ArbolesDecisionDiagram() {
  return (
    <svg
      viewBox="0 0 640 240"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Partición rectangular de un plano 2D en paralelo a su árbol de decisión de dos niveles"
    >
      {/* Izquierda: Plano 2D partido */}
      <g>
        <text x="145" y="22" textAnchor="middle" fontSize="13" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Particiones en el plano 2D
        </text>
        {/* Región izquierda (x1 <= 35): Ámbar */}
        <rect x="36" y="36" width="90" height="162" rx="8" fill="#FEF3C7" stroke="#D97706" strokeOpacity="0.4" />
        {/* Región derecha arriba (x1 > 35, x2 > 4): Ámbar */}
        <rect x="128" y="36" width="128" height="72" rx="8" fill="#FEF3C7" stroke="#D97706" strokeOpacity="0.4" />
        {/* Región derecha abajo (x1 > 35, x2 <= 4): Azul */}
        <rect x="128" y="110" width="128" height="88" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeOpacity="0.4" />

        {/* Cortes */}
        <line x1="127" y1="36" x2="127" y2="198" stroke="#111827" strokeWidth="2.5" />
        <line x1="127" y1="109" x2="256" y2="109" stroke="#2563EB" strokeWidth="2.2" strokeDasharray="5 3" />

        {/* Puntos */}
        <circle cx="68" cy="84" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="96" cy="148" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="192" cy="70" r="6" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="158" cy="138" r="6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="196" cy="168" r="6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="228" cy="142" r="6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />

        <text x="127" y="216" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>
          x₁ = 35
        </text>
        <text x="262" y="113" fontSize="10" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
          x₂=4
        </text>
      </g>

      {/* Derecha: Árbol de 2 niveles */}
      <g>
        <text x="468" y="22" textAnchor="middle" fontSize="13" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Árbol equivalente (2 niveles)
        </text>

        {/* Conexiones nivel 1 */}
        <line x1="468" y1="74" x2="380" y2="118" stroke="#9CA3AF" strokeWidth="1.8" />
        <line x1="468" y1="74" x2="536" y2="118" stroke="#9CA3AF" strokeWidth="1.8" />
        <text x="408" y="92" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>Sí</text>
        <text x="512" y="92" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>No</text>

        {/* Conexiones nivel 2 */}
        <line x1="536" y1="154" x2="478" y2="188" stroke="#9CA3AF" strokeWidth="1.8" />
        <line x1="536" y1="154" x2="588" y2="188" stroke="#9CA3AF" strokeWidth="1.8" />
        <text x="492" y="170" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>Sí</text>
        <text x="572" y="170" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>No</text>

        {/* Raíz */}
        <rect x="402" y="38" width="132" height="38" rx="10" fill="#FFFFFF" stroke="#111827" strokeWidth="1.5" />
        <text x="468" y="54" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>
          x₁ ≤ 35 ?
        </text>
        <text x="468" y="69" textAnchor="middle" fontSize="9.5" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
          Gini = 0,50 (3A/3B)
        </text>

        {/* Hoja izq */}
        <rect x="330" y="118" width="100" height="38" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
        <text x="380" y="135" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-sans)" }}>
          Ámbar (2)
        </text>
        <text x="380" y="149" textAnchor="middle" fontSize="9.5" fill="#059669" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>
          Gini = 0
        </text>

        {/* Nodo nivel 2 */}
        <rect x="478" y="118" width="116" height="38" rx="10" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" />
        <text x="536" y="134" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
          x₂ ≤ 4 ?
        </text>
        <text x="536" y="149" textAnchor="middle" fontSize="9.5" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
          Gini = 0,375 (3A/1B)
        </text>

        {/* Hoja Azul */}
        <rect x="434" y="186" width="88" height="36" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
        <text x="478" y="202" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-sans)" }}>
          Azul (3)
        </text>
        <text x="478" y="216" textAnchor="middle" fontSize="9.5" fill="#059669" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>
          Gini = 0
        </text>

        {/* Hoja Ámbar */}
        <rect x="542" y="186" width="88" height="36" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
        <text x="586" y="202" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-sans)" }}>
          Ámbar (1)
        </text>
        <text x="586" y="216" textAnchor="middle" fontSize="9.5" fill="#059669" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>
          Gini = 0
        </text>
      </g>
    </svg>
  );
}

function KMeansDiagram() {
  // Mapeo por panel: x in [-0.5, 6] -> offset + (x + 0.5)/6.5 * 220, y in [0, 4] -> 182 - y/4 * 136
  const py = (y: number) => 182 - (y / 4) * 136;
  const pxL = (x: number) => 28 + ((x + 0.5) / 6.5) * 220;
  const pxR = (x: number) => 392 + ((x + 0.5) / 6.5) * 220;

  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Iteración de K-Means mostrando la asignación inicial, desplazamiento de centroides y reducción de inercia"
    >
      {/* Panel izquierdo: Iteración 0 */}
      <g>
        <text x="138" y="22" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Paso 1 · Asignación inicial
        </text>
        <rect x="28" y="38" width="220" height="150" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Frontera Voronoi x = 2 */}
        <rect x="28" y="38" width={pxL(2) - 28} height="150" rx="10" fill="#DBEAFE" fillOpacity="0.45" />
        <rect x={pxL(2)} y="38" width={248 - pxL(2)} height="150" rx="10" fill="#FEF3C7" fillOpacity="0.45" />
        <line x1={pxL(2)} y1="38" x2={pxL(2)} y2="188" stroke="#6B7280" strokeWidth="1.5" strokeDasharray="4 3" />

        {/* Líneas a centroides */}
        <line x1={pxL(1)} y1={py(1)} x2={pxL(0)} y2={py(2)} stroke="#2563EB" strokeOpacity="0.55" strokeWidth="1.5" />
        <line x1={pxL(1)} y1={py(3)} x2={pxL(0)} y2={py(2)} stroke="#2563EB" strokeOpacity="0.55" strokeWidth="1.5" />
        <line x1={pxL(5)} y1={py(1)} x2={pxL(4)} y2={py(2)} stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.5" />
        <line x1={pxL(5)} y1={py(3)} x2={pxL(4)} y2={py(2)} stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.5" />

        {/* Puntos */}
        <circle cx={pxL(1)} cy={py(1)} r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={pxL(1)} cy={py(3)} r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={pxL(5)} cy={py(1)} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={pxL(5)} cy={py(3)} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />

        {/* Centroides iniciales (rombos) */}
        <polygon points={`${pxL(0)},${py(2)-8} ${pxL(0)+8},${py(2)} ${pxL(0)},${py(2)+8} ${pxL(0)-8},${py(2)}`} fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points={`${pxL(4)},${py(2)-8} ${pxL(4)+8},${py(2)} ${pxL(4)},${py(2)+8} ${pxL(4)-8},${py(2)}`} fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />

        <text x={pxL(0)} y={py(2) + 20} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>μ₁(0,2)</text>
        <text x={pxL(4)} y={py(2) + 20} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>μ₂(4,2)</text>

        <text x="138" y="210" textAnchor="middle" fontSize="11" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
          Inercia J₀ = 8 · frontera x = 2
        </text>
      </g>

      {/* Flecha central */}
      <g>
        <line x1="270" y1="113" x2="358" y2="113" stroke="#059669" strokeWidth="2.5" />
        <polygon points="358,107 371,113 358,119" fill="#059669" />
        <rect x="274" y="80" width="90" height="22" rx="11" fill="#D1FAE5" />
        <text x="319" y="95" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>
          Recalcular μ
        </text>
        <text x="319" y="133" textAnchor="middle" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
          promedio por grupo
        </text>
      </g>

      {/* Panel derecho: Convergencia */}
      <g>
        <text x="502" y="22" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Paso 2 · Convergencia
        </text>
        <rect x="392" y="38" width="220" height="150" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Frontera Voronoi x = 3 */}
        <rect x="392" y="38" width={pxR(3) - 392} height="150" rx="10" fill="#DBEAFE" fillOpacity="0.45" />
        <rect x={pxR(3)} y="38" width={612 - pxR(3)} height="150" rx="10" fill="#FEF3C7" fillOpacity="0.45" />
        <line x1={pxR(3)} y1="38" x2={pxR(3)} y2="188" stroke="#059669" strokeWidth="1.75" strokeDasharray="4 3" />

        {/* Líneas a centroides óptimos */}
        <line x1={pxR(1)} y1={py(1)} x2={pxR(1)} y2={py(2)} stroke="#2563EB" strokeOpacity="0.7" strokeWidth="1.75" />
        <line x1={pxR(1)} y1={py(3)} x2={pxR(1)} y2={py(2)} stroke="#2563EB" strokeOpacity="0.7" strokeWidth="1.75" />
        <line x1={pxR(5)} y1={py(1)} x2={pxR(5)} y2={py(2)} stroke="#D97706" strokeOpacity="0.7" strokeWidth="1.75" />
        <line x1={pxR(5)} y1={py(3)} x2={pxR(5)} y2={py(2)} stroke="#D97706" strokeOpacity="0.7" strokeWidth="1.75" />

        {/* Puntos */}
        <circle cx={pxR(1)} cy={py(1)} r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={pxR(1)} cy={py(3)} r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={pxR(5)} cy={py(1)} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx={pxR(5)} cy={py(3)} r="5.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />

        {/* Centroides actualizados */}
        <polygon points={`${pxR(1)},${py(2)-8} ${pxR(1)+8},${py(2)} ${pxR(1)},${py(2)+8} ${pxR(1)-8},${py(2)}`} fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" />
        <polygon points={`${pxR(5)},${py(2)-8} ${pxR(5)+8},${py(2)} ${pxR(5)},${py(2)+8} ${pxR(5)-8},${py(2)}`} fill="#D97706" stroke="#FFFFFF" strokeWidth="2" />

        <text x={pxR(1) + 28} y={py(2) + 4} fontSize="9.5" fontWeight="600" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>μ₁(1,2)</text>
        <text x={pxR(5) - 28} y={py(2) + 4} textAnchor="end" fontSize="9.5" fontWeight="600" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>μ₂(5,2)</text>

        <text x="502" y="210" textAnchor="middle" fontSize="11" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
          Inercia J₁ = 4 · frontera x = 3
        </text>
      </g>
    </svg>
  );
}

function MlpDiagram() {
  return (
    <svg
      viewBox="0 0 640 242"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Arquitectura de perceptrón multicapa 2 a 2 a 1 con activación ReLU que resuelve la compuerta XOR"
    >
      {/* Fondo sutil */}
      <rect x="20" y="18" width="420" height="206" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Encabezados de capa */}
      <text x="82" y="40" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        Entrada
      </text>
      <text x="232" y="40" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        Oculta (ReLU)
      </text>
      <text x="376" y="40" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        Salida
      </text>

      {/* Conexiones entrada -> oculta */}
      <line x1="104" y1="88" x2="206" y2="88" stroke="#2563EB" strokeWidth="2.2" />
      <line x1="104" y1="88" x2="206" y2="162" stroke="#D97706" strokeWidth="2" strokeOpacity="0.8" />
      <line x1="104" y1="162" x2="206" y2="88" stroke="#2563EB" strokeWidth="2" strokeOpacity="0.8" />
      <line x1="104" y1="162" x2="206" y2="162" stroke="#D97706" strokeWidth="2.2" />

      {/* Conexiones oculta -> salida */}
      <line x1="258" y1="88" x2="352" y2="125" stroke="#059669" strokeWidth="2.4" />
      <line x1="258" y1="162" x2="352" y2="125" stroke="#DC2626" strokeWidth="2.4" />

      {/* Pesos */}
      <text x="155" y="80" textAnchor="middle" fontSize="10" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>+1</text>
      <text x="155" y="176" textAnchor="middle" fontSize="10" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>+1</text>
      <text x="305" y="97" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>+1</text>
      <text x="305" y="160" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>−2</text>

      {/* Nodos de entrada */}
      <circle cx="82" cy="88" r="22" fill="#FFFFFF" stroke="#111827" strokeWidth="2" />
      <text x="82" y="92" textAnchor="middle" fontSize="13" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>x₁</text>
      <circle cx="82" cy="162" r="22" fill="#FFFFFF" stroke="#111827" strokeWidth="2" />
      <text x="82" y="166" textAnchor="middle" fontSize="13" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>x₂</text>

      {/* Nodos ocultos */}
      <circle cx="232" cy="88" r="25" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.2" />
      <text x="232" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>h₁</text>
      <text x="232" y="124" textAnchor="middle" fontSize="9.5" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>ReLU(x₁+x₂)</text>

      <circle cx="232" cy="162" r="25" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.2" />
      <text x="232" y="166" textAnchor="middle" fontSize="13" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>h₂</text>
      <text x="232" y="199" textAnchor="middle" fontSize="9.5" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>ReLU(x₁+x₂−1)</text>

      {/* Nodo salida */}
      <circle cx="376" cy="125" r="25" fill="#D1FAE5" stroke="#059669" strokeWidth="2.4" />
      <text x="376" y="129" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>ŷ</text>
      <text x="376" y="166" textAnchor="middle" fontSize="9.5" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>h₁ − 2h₂</text>

      {/* Mini tabla XOR a la derecha */}
      <g transform="translate(460, 18)">
        <rect x="0" y="0" width="162" height="206" rx="12" fill="#FFFFFF" stroke="#E2E6EC" />
        <text x="81" y="26" textAnchor="middle" fontSize="12" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Tabla XOR exacta
        </text>
        <line x1="12" y1="36" x2="150" y2="36" stroke="#E2E6EC" />
        <text x="28" y="56" textAnchor="middle" fontSize="10" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>x₁,x₂</text>
        <text x="68" y="56" textAnchor="middle" fontSize="10" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>h₁</text>
        <text x="102" y="56" textAnchor="middle" fontSize="10" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>h₂</text>
        <text x="136" y="56" textAnchor="middle" fontSize="10" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>ŷ</text>
        {[
          { x: "(0,0)", h1: "0", h2: "0", y: "0" },
          { x: "(1,0)", h1: "1", h2: "0", y: "1" },
          { x: "(0,1)", h1: "1", h2: "0", y: "1" },
          { x: "(1,1)", h1: "2", h2: "1", y: "0" },
        ].map((row, idx) => {
          const yPos = 86 + idx * 30;
          return (
            <g key={row.x}>
              <line x1="12" y1={yPos - 18} x2="150" y2={yPos - 18} stroke="#F1F3F7" />
              <text x="28" y={yPos} textAnchor="middle" fontSize="10.5" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>{row.x}</text>
              <text x="68" y={yPos} textAnchor="middle" fontSize="10.5" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>{row.h1}</text>
              <text x="102" y={yPos} textAnchor="middle" fontSize="10.5" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>{row.h2}</text>
              <text x="136" y={yPos} textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>{row.y}</text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

function RegresionPolinomicaDiagram() {
  // x in [-1.6, 1.6] -> [65, 575], y in [0, 4] -> [190, 26]
  const sx = (x: number) => 65 + ((x + 1.6) / 3.2) * 510;
  const sy = (y: number) => 190 - (y / 4) * 164;

  const deg2Pts: string[] = [];
  const deg9Pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const x = -1.5 + (i / 64) * 3.0;
    deg2Pts.push(`${sx(x).toFixed(1)},${sy(x * x + 1).toFixed(1)}`);
    const wobble = x * x + 1 + 0.42 * Math.sin(x * Math.PI * 2.1) * (0.35 + 0.3 * x * x);
    deg9Pts.push(`${sx(x).toFixed(1)},${sy(Math.max(0.2, Math.min(3.9, wobble))).toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación de regresión polinómica grado 1, grado 2 y grado 9 sobre los mismos datos curvos"
    >
      <rect x="55" y="20" width="530" height="176" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
      <line x1={sx(0)} y1="20" x2={sx(0)} y2="196" stroke="#E2E6EC" strokeDasharray="3 3" />

      {/* Grado 1: recta horizontal (subajuste) */}
      <line
        x1={sx(-1.5)}
        y1={sy(1.67)}
        x2={sx(1.5)}
        y2={sy(1.67)}
        stroke="#DC2626"
        strokeWidth="2.4"
        strokeDasharray="6 4"
      />

      {/* Grado 9: curva oscilante (sobreajuste) */}
      <polyline
        points={deg9Pts.join(" ")}
        fill="none"
        stroke="#D97706"
        strokeWidth="2.2"
        strokeOpacity="0.9"
      />

      {/* Grado 2: parábola óptima */}
      <polyline
        points={deg2Pts.join(" ")}
        fill="none"
        stroke="#059669"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Puntos reales (-1,2), (0,1), (1,2) */}
      {[
        { x: -1, y: 2, label: "(−1, 2)" },
        { x: 0, y: 1, label: "(0, 1)" },
        { x: 1, y: 2, label: "(1, 2)" },
      ].map((p) => (
        <g key={p.label}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r="6.5" fill="#111827" stroke="#FFFFFF" strokeWidth="1.5" />
          <text
            x={sx(p.x)}
            y={sy(p.y) + (p.x === 0 ? 20 : -12)}
            textAnchor="middle"
            fontSize="10"
            fontWeight="600"
            fill="#111827"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {p.label}
          </text>
        </g>
      ))}

      {/* Leyenda */}
      <g transform="translate(104, 214)">
        <line x1="0" y1="0" x2="20" y2="0" stroke="#DC2626" strokeWidth="2.4" strokeDasharray="5 3" />
        <text x="26" y="4" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>d = 1 (subajuste)</text>
        <line x1="150" y1="0" x2="170" y2="0" stroke="#059669" strokeWidth="3" />
        <text x="176" y="4" fontSize="10.5" fill="#111827" fontWeight="600" style={{ fontFamily: "var(--font-sans)" }}>d = 2 (y = x² + 1)</text>
        <line x1="312" y1="0" x2="332" y2="0" stroke="#D97706" strokeWidth="2.2" />
        <text x="338" y="4" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>d = 9 (sobreajuste)</text>
      </g>
    </svg>
  );
}

function RegularizacionDiagram() {
  return (
    <svg
      viewBox="0 0 640 232"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación geométrica en el espacio de pesos entre la restricción circular L2 de Ridge y la restricción en rombo L1 de Lasso"
    >
      {/* Izquierda: Ridge L2 */}
      <g>
        <text x="165" y="22" textAnchor="middle" fontSize="13" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-sans)" }}>
          Ridge (L2) — Círculo suave
        </text>
        <rect x="40" y="34" width="250" height="162" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Ejes */}
        <line x1="60" y1="126" x2="270" y2="126" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="155" y1="46" x2="155" y2="186" stroke="#CBD5E1" strokeWidth="1.2" />
        <text x="268" y="139" textAnchor="end" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>w₁</text>
        <text x="161" y="56" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>w₂</text>

        {/* Región L2 */}
        <circle cx="155" cy="126" r="38" fill="#DBEAFE" fillOpacity="0.65" stroke="#2563EB" strokeWidth="2.2" />

        {/* Elipses MSE */}
        <ellipse cx="222" cy="78" rx="58" ry="26" transform="rotate(-18 222 78)" fill="none" stroke="#DC2626" strokeOpacity="0.4" strokeWidth="1.5" />
        <ellipse cx="222" cy="78" rx="34" ry="15" transform="rotate(-18 222 78)" fill="none" stroke="#DC2626" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle cx="222" cy="78" r="3.5" fill="#DC2626" />
        <text x="226" y="72" fontSize="9.5" fill="#DC2626" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>OLS</text>

        {/* Punto tangencia (w2 != 0) */}
        <circle cx="185" cy="102" r="5.5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="165" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
          Encoge ambos pesos (w₂ ≠ 0)
        </text>
      </g>

      {/* Derecha: Lasso L1 */}
      <g>
        <text x="475" y="22" textAnchor="middle" fontSize="13" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-sans)" }}>
          Lasso (L1) — Rombo con esquinas
        </text>
        <rect x="350" y="34" width="250" height="162" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Ejes */}
        <line x1="370" y1="126" x2="580" y2="126" stroke="#CBD5E1" strokeWidth="1.2" />
        <line x1="465" y1="46" x2="465" y2="186" stroke="#CBD5E1" strokeWidth="1.2" />
        <text x="578" y="139" textAnchor="end" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>w₁</text>
        <text x="471" y="56" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>w₂</text>

        {/* Región L1 */}
        <polygon points="465,86 505,126 465,166 425,126" fill="#FEF3C7" fillOpacity="0.7" stroke="#D97706" strokeWidth="2.2" />

        {/* Elipses MSE */}
        <ellipse cx="536" cy="84" rx="56" ry="26" transform="rotate(32 536 84)" fill="none" stroke="#DC2626" strokeOpacity="0.4" strokeWidth="1.5" />
        <ellipse cx="536" cy="84" rx="33" ry="15" transform="rotate(32 536 84)" fill="none" stroke="#DC2626" strokeOpacity="0.65" strokeWidth="1.5" />
        <circle cx="536" cy="84" r="3.5" fill="#DC2626" />
        <text x="540" y="78" fontSize="9.5" fill="#DC2626" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>OLS</text>

        {/* Punto esquina (w2 = 0 exacto) */}
        <circle cx="505" cy="126" r="6" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="505" y="144" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
          w₂ = 0
        </text>
        <text x="475" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
          Toca la esquina y apaga w₂
        </text>
      </g>
    </svg>
  );
}

function RegresionArbolesDiagram() {
  // x in [25, 115] -> [75, 565], y in [75, 255] -> [188, 28]
  const sx = (x: number) => 75 + ((x - 25) / 90) * 490;
  const sy = (y: number) => 188 - ((y - 75) / 180) * 160;

  return (
    <svg
      viewBox="0 0 640 230"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Árbol de regresión en 1D mostrando el corte en x igual 70 y los dos peldaños horizontales de predicción"
    >
      <rect x="65" y="22" width="510" height="172" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Fondo de hojas */}
      <rect x="65" y="22" width={sx(70) - 65} height="172" rx="10" fill="#DBEAFE" fillOpacity="0.28" />
      <rect x={sx(70)} y="22" width={575 - sx(70)} height="172" rx="10" fill="#FEF3C7" fillOpacity="0.28" />

      {/* Corte vertical x = 70 */}
      <line x1={sx(70)} y1="22" x2={sx(70)} y2="194" stroke="#111827" strokeWidth="2" strokeDasharray="5 4" />
      <rect x={sx(70) - 34} y="30" width="68" height="20" rx="10" fill="#111827" />
      <text x={sx(70)} y="44" textAnchor="middle" fontSize="10" fontWeight="600" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>
        x ≤ 70 m²
      </text>

      {/* Media global raíz */}
      <line x1="65" y1={sy(162.5)} x2="575" y2={sy(162.5)} stroke="#9CA3AF" strokeWidth="1.2" strokeDasharray="3 4" />
      <text x="74" y={sy(162.5) - 6} fontSize="9.5" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>
        raíz ȳ = 162,5
      </text>

      {/* Peldaño izquierdo ŷ = 105 */}
      <line x1="65" y1={sy(105)} x2={sx(70)} y2={sy(105)} stroke="#2563EB" strokeWidth="3.2" />
      <text x={sx(45)} y={sy(105) - 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        Hoja izq: ŷ = 105
      </text>

      {/* Peldaño derecho ŷ = 220 */}
      <line x1={sx(70)} y1={sy(220)} x2="575" y2={sy(220)} stroke="#D97706" strokeWidth="3.2" />
      <text x={sx(95)} y={sy(220) - 14} textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
        Hoja der: ŷ = 220
      </text>

      {/* Escalón conector */}
      <line x1={sx(70)} y1={sy(105)} x2={sx(70)} y2={sy(220)} stroke="#059669" strokeWidth="2.5" />

      {/* Residuos + Puntos */}
      {[
        { x: 40, y: 100, yh: 105, c: "#2563EB" },
        { x: 50, y: 110, yh: 105, c: "#2563EB" },
        { x: 90, y: 210, yh: 220, c: "#D97706" },
        { x: 100, y: 230, yh: 220, c: "#D97706" },
      ].map((p) => (
        <g key={p.x}>
          <line x1={sx(p.x)} y1={sy(p.y)} x2={sx(p.x)} y2={sy(p.yh)} stroke="#DC2626" strokeWidth="2.5" />
          <circle cx={sx(p.x)} cy={sy(p.y)} r="6" fill={p.c} stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={sx(p.x)} y={sy(p.y) + (p.y < p.yh ? 17 : -11)} textAnchor="middle" fontSize="9.5" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>
            ({p.x},{p.y})
          </text>
        </g>
      ))}

      <text x="320" y="216" textAnchor="middle" fontSize="11" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        MSE baja de 3.368,75 (raíz) a 62,5 tras un único corte
      </text>
    </svg>
  );
}

function SvrDiagram() {
  // x in [0, 5] -> [75, 565], y in [0, 9] -> [188, 28]
  const sx = (x: number) => 75 + (x / 5) * 490;
  const sy = (y: number) => 188 - (y / 9) * 160;

  return (
    <svg
      viewBox="0 0 640 232"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Regresión SVR mostrando el tubo de tolerancia épsilon, puntos interiores ignorados y vectores de soporte fuera del tubo"
    >
      <rect x="65" y="22" width="510" height="172" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Tubo de tolerancia ±ε (ε = 1) alrededor de y = x */}
      <polygon
        points={`${sx(0)},${sy(1)} ${sx(5)},${sy(6)} ${sx(5)},${sy(4)} ${sx(0)},${sy(0)}`}
        fill="#2563EB"
        fillOpacity="0.14"
      />
      <line x1={sx(0)} y1={sy(1)} x2={sx(5)} y2={sy(6)} stroke="#2563EB" strokeWidth="1.5" strokeDasharray="5 4" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(5)} y2={sy(4)} stroke="#2563EB" strokeWidth="1.5" strokeDasharray="5 4" />

      {/* Recta central ŷ = x */}
      <line x1={sx(0)} y1={sy(0)} x2={sx(5)} y2={sy(5)} stroke="#2563EB" strokeWidth="2.8" />
      <text x={sx(4.8)} y={sy(6.3)} textAnchor="end" fontSize="10" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        ŷ + ε (margen)
      </text>

      {/* Puntos dentro del tubo (ignorados) */}
      <circle cx={sx(1)} cy={sy(1.4)} r="5.5" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(1)} y={sy(1.4) - 11} textAnchor="middle" fontSize="9.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        P₁ (ξ=0)
      </text>
      <circle cx={sx(2)} cy={sy(1.5)} r="5.5" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(2)} y={sy(1.5) + 17} textAnchor="middle" fontSize="9.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        P₂ (ξ=0)
      </text>

      {/* Vectores de soporte fuera del tubo */}
      <line x1={sx(3)} y1={sy(4)} x2={sx(3)} y2={sy(4.5)} stroke="#D97706" strokeWidth="3" />
      <circle cx={sx(3)} cy={sy(4.5)} r="6.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(3) - 10} y={sy(4.5) - 6} textAnchor="end" fontSize="10" fontWeight="600" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
        P₃ · ξ₃=0,5
      </text>

      <line x1={sx(4)} y1={sy(5)} x2={sx(4)} y2={sy(8)} stroke="#DC2626" strokeWidth="3" />
      <circle cx={sx(4)} cy={sy(8)} r="6.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(4) + 12} y={sy(8) + 4} fontSize="10" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
        P₄ · ξ₄=3,0
      </text>
      <text x={sx(4) + 12} y={sy(6.5)} fontSize="9.5" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>
        vector de soporte
      </text>

      <text x="320" y="216" textAnchor="middle" fontSize="11" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Dentro del tubo ±ε la pérdida es 0 · solo P₃ y P₄ tiran de la curva
      </text>
    </svg>
  );
}

function NaiveBayesDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Flujo de actualización bayesiana multiplicando priors por verosimilitudes hasta obtener la probabilidad posterior"
    >
      {/* Cabeceras de columna */}
      <text x="95" y="24" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        1. Prior P(y)
      </text>
      <text x="275" y="24" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        2. Verosimilitudes ×
      </text>
      <text x="505" y="24" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#6B7280" style={{ fontFamily: "var(--font-sans)" }}>
        3. Posterior P(y|x)
      </text>

      {/* Fila Spam */}
      <g transform="translate(0, 42)">
        <rect x="28" y="0" width="134" height="62" rx="12" fill="#FEE2E2" stroke="#DC2626" strokeOpacity="0.5" />
        <text x="95" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#991B1B" style={{ fontFamily: "var(--font-sans)" }}>Spam</text>
        <text x="95" y="46" textAnchor="middle" fontSize="12" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>0,40</text>

        <line x1="162" y1="31" x2="188" y2="31" stroke="#DC2626" strokeWidth="2" />
        <polygon points="188,26 196,31 188,36" fill="#DC2626" />

        <rect x="198" y="0" width="154" height="62" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <text x="275" y="24" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>«oferta» 0,8 × «premio» 0,5</text>
        <text x="275" y="46" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>= 0,160</text>

        <line x1="352" y1="31" x2="386" y2="31" stroke="#DC2626" strokeWidth="2" />
        <polygon points="386,26 394,31 386,36" fill="#DC2626" />

        <rect x="396" y="8" width="218" height="46" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <rect x="402" y="14" width="202" height="34" rx="7" fill="#059669" />
        <text x="503" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>98,2% Spam</text>
      </g>

      {/* Fila Legítimo */}
      <g transform="translate(0, 126)">
        <rect x="28" y="0" width="134" height="62" rx="12" fill="#DBEAFE" stroke="#2563EB" strokeOpacity="0.5" />
        <text x="95" y="26" textAnchor="middle" fontSize="12" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-sans)" }}>Legítimo</text>
        <text x="95" y="46" textAnchor="middle" fontSize="12" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>0,60</text>

        <line x1="162" y1="31" x2="188" y2="31" stroke="#2563EB" strokeWidth="2" />
        <polygon points="188,26 196,31 188,36" fill="#2563EB" />

        <rect x="198" y="0" width="154" height="62" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <text x="275" y="24" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>«oferta» 0,1 × «premio» 0,05</text>
        <text x="275" y="46" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>= 0,003</text>

        <line x1="352" y1="31" x2="386" y2="31" stroke="#2563EB" strokeWidth="2" />
        <polygon points="386,26 394,31 386,36" fill="#2563EB" />

        <rect x="396" y="8" width="218" height="46" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <rect x="402" y="14" width="8" height="34" rx="4" fill="#2563EB" />
        <text x="422" y="36" fontSize="12" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>1,8% Legítimo</text>
      </g>

      <text x="320" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Normalización: suma = 0,160 + 0,003 = 0,163 → las evidencias se multiplican por independencia
      </text>
    </svg>
  );
}

function SvmDiagram() {
  // x1 in [-0.5, 4.5] -> [80, 560], x2 in [0, 4] -> [188, 28]
  const sx = (x: number) => 80 + ((x + 0.5) / 5) * 480;
  const sy = (y: number) => 188 - (y / 4) * 160;

  return (
    <svg
      viewBox="0 0 640 232"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Hiperplano de margen máximo SVM con los vectores de soporte A1 y B1 sosteniendo la calle"
    >
      <rect x="65" y="20" width="510" height="174" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Zonas */}
      <rect x="65" y="20" width={sx(1) - 65} height="174" rx="10" fill="#FEF3C7" fillOpacity="0.3" />
      <rect x={sx(3)} y="20" width={575 - sx(3)} height="174" rx="10" fill="#DBEAFE" fillOpacity="0.3" />

      {/* Calle de margen [1, 3] */}
      <rect x={sx(1)} y="20" width={sx(3) - sx(1)} height="174" fill="#059669" fillOpacity="0.08" />
      <line x1={sx(1)} y1="20" x2={sx(1)} y2="194" stroke="#D97706" strokeWidth="1.6" strokeDasharray="5 4" />
      <line x1={sx(3)} y1="20" x2={sx(3)} y2="194" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="5 4" />

      {/* Hiperplano x1 = 2 */}
      <line x1={sx(2)} y1="20" x2={sx(2)} y2="194" stroke="#111827" strokeWidth="2.8" />
      <text x={sx(2)} y="38" textAnchor="middle" fontSize="10" fontWeight="700" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>
        x₁ = 2 (frontera)
      </text>

      {/* Flecha ancho de margen */}
      <line x1={sx(1) + 4} y1={sy(3.2)} x2={sx(3) - 4} y2={sy(3.2)} stroke="#059669" strokeWidth="2" />
      <polygon points={`${sx(1)+4},${sy(3.2)-4} ${sx(1)},${sy(3.2)} ${sx(1)+4},${sy(3.2)+4}`} fill="#059669" />
      <polygon points={`${sx(3)-4},${sy(3.2)-4} ${sx(3)},${sy(3.2)} ${sx(3)-4},${sy(3.2)+4}`} fill="#059669" />
      <rect x={sx(2) - 48} y={sy(3.2) - 22} width="96" height="18" rx="9" fill="#D1FAE5" />
      <text x={sx(2)} y={sy(3.2) - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>
        Margen = 2,0
      </text>

      {/* Vectores de soporte B1 y A1 */}
      <circle cx={sx(1)} cy={sy(1)} r="12" fill="none" stroke="#D97706" strokeWidth="2.2" />
      <circle cx={sx(1)} cy={sy(1)} r="6.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(1) - 16} y={sy(1) + 4} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
        B₁ (SV)
      </text>

      <circle cx={sx(3)} cy={sy(1)} r="12" fill="none" stroke="#2563EB" strokeWidth="2.2" />
      <circle cx={sx(3)} cy={sy(1)} r="6.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(3) + 16} y={sy(1) + 4} fontSize="10.5" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>
        A₁ (SV)
      </text>

      {/* Puntos interiores (atenuados) */}
      <circle cx={sx(0)} cy={sy(2)} r="6" fill="#D97706" fillOpacity="0.45" stroke="#D97706" strokeWidth="1.5" />
      <text x={sx(0)} y={sy(2) + 18} textAnchor="middle" fontSize="10" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
        B₂ (interior)
      </text>

      <circle cx={sx(4)} cy={sy(3)} r="6" fill="#2563EB" fillOpacity="0.45" stroke="#2563EB" strokeWidth="1.5" />
      <text x={sx(4)} y={sy(3) + 18} textAnchor="middle" fontSize="10" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>
        A₂ (interior)
      </text>

      <text x="320" y="216" textAnchor="middle" fontSize="11" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Mover A₂ o B₂ lejos no altera la frontera: solo A₁ y B₁ sostienen el margen
      </text>
    </svg>
  );
}

function LdaQdaDiagram() {
  // x in [-5.5, 9.5] -> [55, 585], density in [0, 0.44] -> [188, 28]
  const sx = (x: number) => 55 + ((x + 5.5) / 15) * 530;
  const sy = (p: number) => 188 - (p / 0.44) * 160;
  const pA = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
  const pB = (x: number) => Math.exp(-0.5 * ((x - 4) / 2) ** 2) / (2 * Math.sqrt(2 * Math.PI));

  const curveA: string[] = [];
  const curveB: string[] = [];
  for (let i = 0; i <= 90; i++) {
    const x = -5.5 + (i / 90) * 15;
    curveA.push(`${sx(x).toFixed(1)},${sy(pA(x)).toFixed(1)}`);
    curveB.push(`${sx(x).toFixed(1)},${sy(pB(x)).toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 640 232"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación de fronteras LDA y QDA entre dos distribuciones gaussianas con distinta varianza"
    >
      <rect x="45" y="20" width="550" height="174" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Curvas */}
      <polyline points={curveA.join(" ")} fill="none" stroke="#2563EB" strokeWidth="2.8" />
      <polyline points={curveB.join(" ")} fill="none" stroke="#D97706" strokeWidth="2.8" />

      {/* Frontera LDA en x = 2 */}
      <line x1={sx(2)} y1="26" x2={sx(2)} y2="190" stroke="#6B7280" strokeWidth="2" strokeDasharray="5 4" />
      <text x={sx(2) + 6} y="42" fontSize="10" fontWeight="600" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        LDA: x=2,0
      </text>

      {/* Fronteras QDA en x = 1.66 y x = -4.33 */}
      <line x1={sx(1.66)} y1="62" x2={sx(1.66)} y2="190" stroke="#059669" strokeWidth="2.2" />
      <circle cx={sx(1.66)} cy={sy(pA(1.66))} r="5.5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(1.66) - 6} y="76" textAnchor="end" fontSize="10" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        QDA: 1,66
      </text>

      <line x1={sx(-4.33)} y1="112" x2={sx(-4.33)} y2="190" stroke="#059669" strokeWidth="2" strokeDasharray="3 3" />
      <circle cx={sx(-4.33)} cy={sy(pA(-4.33))} r="5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(-4.33) + 6} y="122" fontSize="9.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        QDA: −4,33
      </text>

      {/* Etiquetas de clase */}
      <text x={sx(0)} y={sy(pA(0)) - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        A: N(0, 1²)
      </text>
      <text x={sx(4)} y={sy(pB(4)) - 8} textAnchor="middle" fontSize="11" fontWeight="700" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        B: N(4, 2²)
      </text>

      <text x="320" y="216" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        QDA envuelve la clase estrecha A entre −4,33 y 1,66 · LDA fija el corte simétrico en 2,0
      </text>
    </svg>
  );
}

function BaggingDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Flujo paralelo de Bagging: un dataset genera cuatro muestras bootstrap, cuatro árboles y un promedio con menor varianza"
    >
      {/* Dataset origen */}
      <rect x="24" y="76" width="110" height="72" rx="12" fill="#F7F8FA" stroke="#111827" strokeWidth="1.8" />
      <text x="79" y="106" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>Dataset</text>
      <text x="79" y="124" textAnchor="middle" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>y = 10</text>
      <text x="79" y="139" textAnchor="middle" fontSize="9" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>σ² = 16</text>

      {/* 4 ramas bootstrap -> árboles -> promedio */}
      {[
        { y: 26, label: "D₁ → Árbol 1", pred: "13", c: "#2563EB" },
        { y: 76, label: "D₂ → Árbol 2", pred: "7", c: "#D97706" },
        { y: 126, label: "D₃ → Árbol 3", pred: "12", c: "#2563EB" },
        { y: 176, label: "D₄ → Árbol 4", pred: "8", c: "#D97706" },
      ].map((row) => (
        <g key={row.label}>
          <path d={`M 134 112 C 175 112 175 ${row.y + 18} 214 ${row.y + 18}`} fill="none" stroke="#CBD5E1" strokeWidth="1.8" />
          <rect x="216" y={row.y} width="166" height="36" rx="10" fill="#FFFFFF" stroke={row.c} strokeWidth="1.6" />
          <text x="278" y={row.y + 22} textAnchor="middle" fontSize="11" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
            {row.label}
          </text>
          <text x="356" y={row.y + 22} textAnchor="middle" fontSize="11.5" fontWeight="700" fill={row.c} style={{ fontFamily: "var(--font-mono)" }}>
            {row.pred}
          </text>
          <path d={`M 382 ${row.y + 18} C 422 ${row.y + 18} 422 112 458 112`} fill="none" stroke="#CBD5E1" strokeWidth="1.8" />
        </g>
      ))}

      {/* Nodo promedio */}
      <rect x="460" y="70" width="156" height="84" rx="14" fill="#D1FAE5" stroke="#059669" strokeWidth="2.2" />
      <text x="538" y="96" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-sans)" }}>Promedio Bagging</text>
      <text x="538" y="122" textAnchor="middle" fontSize="18" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>ŷ = 10,0</text>
      <text x="538" y="142" textAnchor="middle" fontSize="10" fontWeight="600" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>Var = 16 / 4 = 4,0</text>
    </svg>
  );
}

function RandomForestDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparativa de varianza entre Bagging con alta correlación entre árboles y Random Forest con subconjuntos aleatorios de variables"
    >
      {/* Bagging */}
      <g>
        <text x="165" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>
          Bagging puro (todas las features)
        </text>
        <rect x="40" y="38" width="250" height="148" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <text x="165" y="64" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
          Correlación entre árboles ρ = 0,70
        </text>
        {/* Barra piso ρσ² */}
        <rect x="65" y="92" width="194" height="34" rx="7" fill="#FEE2E2" stroke="#DC2626" />
        <rect x="65" y="92" width="188" height="34" rx="7" fill="#DC2626" fillOpacity="0.82" />
        <text x="159" y="114" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>
          piso ρσ² = 7,00
        </text>
        <text x="165" y="156" textAnchor="middle" fontSize="12" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
          Var total (B=20) = 7,15
        </text>
      </g>

      {/* Random Forest */}
      <g>
        <text x="475" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-sans)" }}>
          Random Forest (max_features ≈ √d)
        </text>
        <rect x="350" y="38" width="250" height="148" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <text x="475" y="64" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
          Correlación entre árboles ρ = 0,20
        </text>
        {/* Barra reducida (escala misma: 7.15 -> 194px, 2.40 -> 65px) */}
        <rect x="375" y="92" width="194" height="34" rx="7" fill="#E2E6EC" />
        <rect x="375" y="92" width="54" height="34" rx="7" fill="#059669" />
        <rect x="429" y="92" width="12" height="34" rx="2" fill="#2563EB" />
        <text x="454" y="114" fontSize="11" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>
          2,00 + 0,40
        </text>
        <text x="475" y="156" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
          Var total (B=20) = 2,40
        </text>
      </g>

      <text x="320" y="212" textAnchor="middle" fontSize="11" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Elegir subconjuntos aleatorios por nodo reduce ρ y baja casi 3× la varianza final
      </text>
    </svg>
  );
}

function AdaBoostDiagram() {
  return (
    <svg
      viewBox="0 0 640 220"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Reponderación de ejemplos en AdaBoost entre Ronda 1 y Ronda 2"
    >
      {/* Ronda 1 */}
      <g>
        <text x="150" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Ronda 1 · Pesos iguales
        </text>
        <rect x="36" y="38" width="228" height="142" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <line x1="184" y1="38" x2="184" y2="180" stroke="#111827" strokeWidth="2" strokeDasharray="5 4" />
        {[
          { x: 78, y: 108, ok: true },
          { x: 118, y: 84, ok: true },
          { x: 148, y: 134, ok: true },
          { x: 218, y: 108, ok: false },
        ].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="13" fill={p.ok ? "#DBEAFE" : "#FEE2E2"} stroke={p.ok ? "#2563EB" : "#DC2626"} strokeWidth="2" />
            <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={p.ok ? "#1E40AF" : "#991B1B"} style={{ fontFamily: "var(--font-mono)" }}>
              25%
            </text>
          </g>
        ))}
        <text x="218" y="84" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>
          fallo
        </text>
        <text x="150" y="202" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
          ε₁ = 0,25 → voto α₁ = 0,549
        </text>
      </g>

      {/* Flecha */}
      <g>
        <line x1="280" y1="108" x2="352" y2="108" stroke="#D97706" strokeWidth="2.5" />
        <polygon points="352,102 364,108 352,114" fill="#D97706" />
        <text x="320" y="94" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
          × e^(±α₁)
        </text>
      </g>

      {/* Ronda 2 */}
      <g>
        <text x="490" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Ronda 2 · Pesos actualizados
        </text>
        <rect x="376" y="38" width="228" height="142" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {[
          { x: 418, y: 108, r: 10, t: "17%" },
          { x: 458, y: 84, r: 10, t: "17%" },
          { x: 488, y: 134, r: 10, t: "17%" },
        ].map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={p.r} fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.8" />
            <text x={p.x} y={p.y + 22} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>
              {p.t}
            </text>
          </g>
        ))}
        <circle cx="554" cy="108" r="24" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
        <text x="554" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#991B1B" style={{ fontFamily: "var(--font-mono)" }}>
          50%
        </text>
        <text x="490" y="202" textAnchor="middle" fontSize="10.5" fill="#DC2626" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>
          El error concentra la mitad del peso
        </text>
      </g>
    </svg>
  );
}

function GradientBoostingDiagram() {
  const sy = (v: number) => 168 - (v / 28) * 116;
  const bar = (xBase: number, vals: number[], c: string) =>
    vals.map((v, i) => (
      <g key={i}>
        <rect x={xBase + i * 38} y={sy(v)} width="26" height={168 - sy(v)} rx="5" fill={c} fillOpacity="0.82" />
        <text x={xBase + i * 38 + 13} y={sy(v) - 5} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={c} style={{ fontFamily: "var(--font-mono)" }}>
          {v}
        </text>
      </g>
    ));

  return (
    <svg
      viewBox="0 0 640 222"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Actualización aditiva de Gradient Boosting sumando una fracción del árbol de residuos al modelo base"
    >
      {/* Panel 1: F0 */}
      <g>
        <text x="96" y="24" textAnchor="middle" fontSize="12" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-sans)" }}>Base F₀ = 16</text>
        <rect x="24" y="36" width="144" height="142" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {bar(44, [16, 16, 16], "#2563EB")}
        <text x="96" y="200" textAnchor="middle" fontSize="10.5" fill="#DC2626" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>MSE₀ = 34,67</text>
      </g>

      <text x="190" y="114" textAnchor="middle" fontSize="20" fontWeight="700" fill="#6B7280">+</text>

      {/* Panel 2: 0.5 * h1 */}
      <g>
        <text x="286" y="24" textAnchor="middle" fontSize="12" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-sans)" }}>η·h₁ (η = 0,5)</text>
        <rect x="214" y="36" width="144" height="142" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        <line x1="226" y1="112" x2="346" y2="112" stroke="#9CA3AF" strokeDasharray="3 3" />
        {[
          { x: 234, v: -2 },
          { x: 272, v: -2 },
          { x: 310, v: 4 },
        ].map((b, i) => (
          <g key={i}>
            <rect
              x={b.x}
              y={b.v >= 0 ? 112 - b.v * 10 : 112}
              width="26"
              height={Math.abs(b.v) * 10}
              rx="4"
              fill="#D97706"
              fillOpacity="0.85"
            />
            <text
              x={b.x + 13}
              y={b.v >= 0 ? 112 - b.v * 10 - 5 : 112 + Math.abs(b.v) * 10 + 13}
              textAnchor="middle"
              fontSize="10"
              fontWeight="700"
              fill="#92400E"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {b.v > 0 ? `+${b.v}` : b.v}
            </text>
          </g>
        ))}
        <text x="286" y="200" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>corrige residuos</text>
      </g>

      <text x="380" y="114" textAnchor="middle" fontSize="20" fontWeight="700" fill="#6B7280">=</text>

      {/* Panel 3: F1 */}
      <g>
        <text x="486" y="24" textAnchor="middle" fontSize="12" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-sans)" }}>F₁ actualizado (vs y=[10,14,24])</text>
        <rect x="404" y="36" width="164" height="142" rx="10" fill="#F7F8FA" stroke="#E2E6EC" />
        {bar(434, [14, 14, 20], "#059669")}
        {/* Marcas reales y = [10, 14, 24] */}
        {[10, 14, 24].map((yv, i) => (
          <line key={i} x1={430 + i * 38} y1={sy(yv)} x2={464 + i * 38} y2={sy(yv)} stroke="#111827" strokeWidth="2.2" />
        ))}
        <text x="486" y="200" textAnchor="middle" fontSize="10.5" fill="#059669" fontWeight="700" style={{ fontFamily: "var(--font-mono)" }}>MSE₁ = 10,67 (−69,2%)</text>
      </g>
    </svg>
  );
}

function XgboostStackingDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Izquierda: criterio de poda regularizada por gamma en XGBoost. Derecha: arquitectura de Stacking con meta-modelo."
    >
      {/* Izquierda: XGBoost poda */}
      <g>
        <text x="155" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          XGBoost · Poda por γ
        </text>
        <rect x="24" y="38" width="262" height="156" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <rect x="78" y="54" width="154" height="36" rx="9" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.6" />
        <text x="155" y="76" textAnchor="middle" fontSize="11" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
          Mejora bruta = 5,33
        </text>

        <rect x="44" y="114" width="106" height="58" rx="9" fill="#D1FAE5" stroke="#059669" strokeWidth="1.6" />
        <text x="97" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>γ = 2</text>
        <text x="97" y="156" textAnchor="middle" fontSize="10" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>+3,33 ✓ divide</text>

        <rect x="160" y="114" width="106" height="58" rx="9" fill="#FEE2E2" stroke="#DC2626" strokeWidth="1.6" />
        <text x="213" y="136" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#991B1B" style={{ fontFamily: "var(--font-mono)" }}>γ = 6</text>
        <text x="213" y="156" textAnchor="middle" fontSize="10" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>−0,67 ✕ poda</text>

        <line x1="126" y1="90" x2="97" y2="114" stroke="#059669" strokeWidth="1.6" />
        <line x1="184" y1="90" x2="213" y2="114" stroke="#DC2626" strokeWidth="1.6" />
      </g>

      {/* Derecha: Stacking */}
      <g>
        <text x="468" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Stacking · Comité diverso
        </text>
        <rect x="316" y="38" width="300" height="156" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

        {[
          { y: 54, label: "Logística", c: "#2563EB" },
          { y: 98, label: "Random Forest", c: "#D97706" },
          { y: 142, label: "Boosting / SVM", c: "#2563EB" },
        ].map((m) => (
          <g key={m.label}>
            <rect x="334" y={m.y} width="114" height="34" rx="9" fill="#FFFFFF" stroke={m.c} strokeWidth="1.6" />
            <text x="391" y={m.y + 21} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
              {m.label}
            </text>
            <line x1="448" y1={m.y + 17} x2="494" y2="115" stroke="#9CA3AF" strokeWidth="1.6" />
          </g>
        ))}

        <rect x="496" y="84" width="104" height="62" rx="11" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
        <text x="548" y="110" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-sans)" }}>Meta-modelo</text>
        <text x="548" y="128" textAnchor="middle" fontSize="9.5" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>out-of-fold</text>
      </g>

      <text x="320" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Regularización + histogramas aceleran boosting · Stacking combina familias distintas
      </text>
    </svg>
  );
}

function DbscanDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Clasificación de puntos en DBSCAN: tres puntos núcleo con radios épsilon, un punto borde y un punto ruido aislado"
    >
      <rect x="65" y="18" width="510" height="176" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Radios ε alrededor de los 3 núcleos */}
      <circle cx="190" cy="126" r="64" fill="#2563EB" fillOpacity="0.08" stroke="#2563EB" strokeOpacity="0.45" strokeDasharray="5 4" />
      <circle cx="246" cy="126" r="64" fill="#2563EB" fillOpacity="0.08" stroke="#2563EB" strokeOpacity="0.45" strokeDasharray="5 4" />
      <circle cx="190" cy="72" r="64" fill="#2563EB" fillOpacity="0.08" stroke="#2563EB" strokeOpacity="0.45" strokeDasharray="5 4" />

      {/* Conexión a punto borde */}
      <line x1="246" y1="126" x2="302" y2="126" stroke="#D97706" strokeWidth="2" strokeDasharray="4 3" />

      {/* Puntos núcleo */}
      <circle cx="190" cy="126" r="7.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="176" y="144" textAnchor="end" fontSize="10" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>P₁ núcleo</text>

      <circle cx="246" cy="126" r="7.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="246" y="146" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>P₂ núcleo</text>

      <circle cx="190" cy="72" r="7.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="190" y="57" textAnchor="middle" fontSize="10" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>P₃ núcleo</text>

      {/* Punto borde */}
      <circle cx="302" cy="126" r="7.5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="316" y="130" fontSize="10.5" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>P₄ borde</text>

      {/* Punto ruido */}
      <circle cx="486" cy="76" r="46" fill="none" stroke="#DC2626" strokeOpacity="0.45" strokeDasharray="4 4" />
      <circle cx="486" cy="76" r="7.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x="486" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>P₅ ruido (−1)</text>

      <text x="320" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        ε = 1,5 · minPts = 3 → P₁,P₂,P₃ forman el núcleo, P₄ se adhiere y P₅ queda como outlier
      </text>
    </svg>
  );
}

function ClusteringJerarquicoDiagram() {
  // alturas: h=0 -> y=176, h=8 -> y=34
  const sy = (h: number) => 176 - (h / 8) * 142;

  return (
    <svg
      viewBox="0 0 640 228"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Dendrograma jerárquico mostrando fusiones a distintas alturas y una línea horizontal de corte en h igual 3.5"
    >
      <rect x="75" y="20" width="510" height="176" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Eje vertical alturas */}
      <line x1="115" y1={sy(0)} x2="115" y2={sy(8)} stroke="#CBD5E1" strokeWidth="1.5" />
      {[0, 1, 3, 4, 8].map((h) => (
        <g key={h}>
          <line x1="109" y1={sy(h)} x2="115" y2={sy(h)} stroke="#9CA3AF" strokeWidth="1.2" />
          <text x="102" y={sy(h) + 4} textAnchor="end" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
            h={h}
          </text>
        </g>
      ))}

      {/* Línea de corte h = 3.5 */}
      <line x1="118" y1={sy(3.5)} x2="562" y2={sy(3.5)} stroke="#059669" strokeWidth="2" strokeDasharray="6 4" />
      <text x="556" y={sy(3.5) - 6} textAnchor="end" fontSize="10" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        corte h=3,5 → 2 grupos
      </text>

      {/* Fusión {A, B} en h=1 */}
      <polyline
        points={`190,${sy(0)} 190,${sy(1)} 265,${sy(1)} 265,${sy(0)}`}
        fill="none"
        stroke="#2563EB"
        strokeWidth="2.8"
      />
      {/* Fusión {C, D} en h=3 */}
      <polyline
        points={`405,${sy(0)} 405,${sy(3)} 495,${sy(3)} 495,${sy(0)}`}
        fill="none"
        stroke="#D97706"
        strokeWidth="2.8"
      />
      {/* Fusión Single en h=4 */}
      <polyline
        points={`227.5,${sy(1)} 227.5,${sy(4)} 450,${sy(4)} 450,${sy(3)}`}
        fill="none"
        stroke="#6B7280"
        strokeWidth="2.2"
      />
      <text x="338" y={sy(4) - 6} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Single (h=4)
      </text>
      {/* Fusión Complete en h=8 (punteada) */}
      <polyline
        points={`227.5,${sy(4)} 227.5,${sy(8)} 450,${sy(8)} 450,${sy(4)}`}
        fill="none"
        stroke="#DC2626"
        strokeWidth="1.8"
        strokeDasharray="5 4"
      />
      <text x="338" y={sy(8) + 14} textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>
        Complete (h=8)
      </text>

      {/* Etiquetas hojas */}
      {[
        { x: 190, label: "A (1)", c: "#2563EB" },
        { x: 265, label: "B (2)", c: "#2563EB" },
        { x: 405, label: "C (6)", c: "#D97706" },
        { x: 495, label: "D (9)", c: "#D97706" },
      ].map((leaf) => (
        <text key={leaf.label} x={leaf.x} y={sy(0) + 15} textAnchor="middle" fontSize="10.5" fontWeight="700" fill={leaf.c} style={{ fontFamily: "var(--font-mono)" }}>
          {leaf.label}
        </text>
      ))}

      <text x="320" y="216" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
        Cambiar la altura del corte cambia K al instante sin re-entrenar
      </text>
    </svg>
  );
}

function GmmDiagram() {
  const sx = (x: number) => 70 + ((x + 3) / 8) * 500;
  const sy = (p: number) => 184 - (p / 0.44) * 150;
  const g = (x: number, mu: number) => Math.exp(-0.5 * (x - mu) ** 2) / Math.sqrt(2 * Math.PI);

  const c1: string[] = [];
  const c2: string[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = -3 + (i / 80) * 8;
    c1.push(`${sx(x).toFixed(1)},${sy(g(x, 0)).toFixed(1)}`);
    c2.push(`${sx(x).toFixed(1)},${sy(g(x, 2)).toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Dos distribuciones gaussianas solapadas en GMM ilustrando la pertenencia blanda en x igual 0 y x igual 1"
    >
      <rect x="55" y="20" width="530" height="174" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      <polyline points={c1.join(" ")} fill="none" stroke="#2563EB" strokeWidth="2.8" />
      <polyline points={c2.join(" ")} fill="none" stroke="#D97706" strokeWidth="2.8" />

      {/* x = 0: 88.1% / 11.9% */}
      <line x1={sx(0)} y1={sy(g(0, 0))} x2={sx(0)} y2="184" stroke="#2563EB" strokeWidth="1.6" strokeDasharray="4 3" />
      <circle cx={sx(0)} cy={sy(g(0, 0))} r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(0)} y={sy(g(0, 0)) - 9} textAnchor="middle" fontSize="10" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        x=0: 88% / 12%
      </text>

      {/* x = 1: 50% / 50% */}
      <line x1={sx(1)} y1={sy(g(1, 0))} x2={sx(1)} y2="184" stroke="#059669" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx={sx(1)} cy={sy(g(1, 0))} r="6" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
      <text x={sx(1)} y={sy(g(1, 0)) - 10} textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        x=1: 50% / 50%
      </text>

      <text x={sx(2) + 26} y={sy(g(2, 2)) - 4} fontSize="10.5" fontWeight="700" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        μ₂ = 2
      </text>
      <text x={sx(0) - 28} y={sy(g(0, 0)) + 26} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>
        μ₁ = 0
      </text>

      <text x="320" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Paso E asigna probabilidades blandas γ · Paso M recalcula μ, Σ y π ponderando por γ
      </text>
    </svg>
  );
}

function PcaDiagram() {
  const sx = (x: number) => 320 + x * 64;
  const sy = (y: number) => 112 - y * 34;

  const pts = [
    { x: -2, y: -1 },
    { x: -1, y: -2 },
    { x: 1, y: 2 },
    { x: 2, y: 1 },
  ];

  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Plano PCA 2D mostrando el primer componente principal PC1 con 90 por ciento de varianza, PC2 y proyecciones ortogonales"
    >
      <rect x="105" y="18" width="430" height="180" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
      <line x1="120" y1={sy(0)} x2="520" y2={sy(0)} stroke="#E2E6EC" />
      <line x1={sx(0)} y1="26" x2={sx(0)} y2="190" stroke="#E2E6EC" />

      {/* Eje PC1 (diagonal x = y) */}
      <line x1={sx(-2.5)} y1={sy(-2.5)} x2={sx(2.5)} y2={sy(2.5)} stroke="#059669" strokeWidth="3" />
      <text x={sx(2.15)} y={sy(2.35)} fontSize="11" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        PC1 (90% var.)
      </text>

      {/* Eje PC2 (diagonal x = -y) */}
      <line x1={sx(-1.4)} y1={sy(1.4)} x2={sx(1.4)} y2={sy(-1.4)} stroke="#D97706" strokeWidth="2" strokeDasharray="5 4" />
      <text x={sx(-1.45)} y={sy(1.55)} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>
        PC2 (10%)
      </text>

      {/* Proyecciones ortogonales sobre PC1 */}
      {pts.map((p, i) => {
        const proj = (p.x + p.y) / 2;
        return (
          <g key={i}>
            <line x1={sx(p.x)} y1={sy(p.y)} x2={sx(proj)} y2={sy(proj)} stroke="#DC2626" strokeWidth="1.6" strokeDasharray="3 3" />
            <circle cx={sx(proj)} cy={sy(proj)} r="4" fill="#059669" />
            <circle cx={sx(p.x)} cy={sy(p.y)} r="6" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
          </g>
        );
      })}

      <text x="320" y="216" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Proyectar perpendicularmente sobre PC1 reduce 2D → 1D conservando 90% de la varianza
      </text>
    </svg>
  );
}

function TsneUmapDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Izquierda: afinidad local gaussiana en t-SNE. Derecha: comparación de cortes en Isolation Forest para aislar un outlier."
    >
      {/* Izquierda: Vecindad t-SNE */}
      <g>
        <text x="155" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          t-SNE / UMAP · Vecindad local
        </text>
        <rect x="24" y="38" width="262" height="154" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <line x1="78" y1="114" x2="128" y2="114" stroke="#059669" strokeWidth="3" />
        <line x1="78" y1="114" x2="246" y2="114" stroke="#CBD5E1" strokeWidth="1.6" strokeDasharray="4 4" />
        <circle cx="78" cy="114" r="8" fill="#111827" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="128" cy="114" r="8" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <circle cx="246" cy="114" r="7" fill="#9CA3AF" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="78" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>A</text>
        <text x="128" y="138" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>B (d=1)</text>
        <text x="246" y="138" textAnchor="middle" fontSize="10.5" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>C (d=4)</text>
        <text x="103" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>99,9%</text>
        <text x="195" y="98" textAnchor="middle" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>0,1%</text>
        <text x="155" y="176" textAnchor="middle" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
          Prioriza conservar vecinos cercanos
        </text>
      </g>

      {/* Derecha: Isolation Forest */}
      <g>
        <text x="468" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Isolation Forest · Profundidad
        </text>
        <rect x="318" y="38" width="298" height="154" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

        {/* Outlier: 2 cortes */}
        <text x="342" y="84" fontSize="10.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>Outlier (s ≈ 0,81)</text>
        <rect x="342" y="94" width="60" height="24" rx="6" fill="#DC2626" />
        <text x="412" y="110" fontSize="10.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>h ≈ 2 cortes</text>

        {/* Normal: 9 cortes */}
        <text x="342" y="140" fontSize="10.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-sans)" }}>Normal (s ≈ 0,42)</text>
        <rect x="342" y="150" width="208" height="24" rx="6" fill="#2563EB" fillOpacity="0.82" />
        <text x="560" y="166" fontSize="10.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>h ≈ 9</text>
      </g>

      <text x="320" y="214" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Los outliers se aíslan mucho más rápido que los puntos en zonas densas
      </text>
    </svg>
  );
}

function PerceptronDiagram() {
  return (
    <svg
      viewBox="0 0 640 222"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación entre la compuerta AND separable por una recta y la compuerta XOR imposible para un único perceptrón"
    >
      {/* Izquierda: AND */}
      <g>
        <text x="165" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-sans)" }}>
          AND — Separable con una recta
        </text>
        <rect x="45" y="38" width="240" height="150" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Recta x1 + x2 = 1.5 */}
        <line x1="168" y1="44" x2="278" y2="128" stroke="#059669" strokeWidth="2.8" />
        <text x="200" y="58" fontSize="9.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>x₁+x₂=1,5</text>

        <circle cx="96" cy="150" r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="96" y="172" textAnchor="middle" fontSize="10" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>(0,0)→0</text>
        <circle cx="228" cy="150" r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="228" y="172" textAnchor="middle" fontSize="10" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>(1,0)→0</text>
        <circle cx="96" cy="76" r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="96" y="98" textAnchor="middle" fontSize="10" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>(0,1)→0</text>
        <circle cx="228" cy="76" r="9" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="228" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>(1,1)→1</text>
      </g>

      {/* Derecha: XOR */}
      <g>
        <text x="475" y="24" textAnchor="middle" fontSize="13" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>
          XOR — Muro histórico lineal
        </text>
        <rect x="355" y="38" width="240" height="150" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <line x1="376" y1="128" x2="574" y2="96" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="6 4" />
        <text x="475" y="122" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>ninguna recta separa ambas</text>

        <circle cx="406" cy="150" r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="406" y="172" textAnchor="middle" fontSize="10" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>(0,0)→0</text>
        <circle cx="538" cy="150" r="9" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="538" y="172" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>(1,0)→1</text>
        <circle cx="406" cy="76" r="9" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="406" y="98" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>(0,1)→1</text>
        <circle cx="538" cy="76" r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="538" y="98" textAnchor="middle" fontSize="10" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>(1,1)→0</text>
      </g>

      <text x="320" y="210" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
        Resolver XOR exige apilar capas ocultas con activaciones no lineales (MLP)
      </text>
    </svg>
  );
}

function FuncionesActivacionDiagram() {
  const sx = (z: number) => 170 + (z / 4.5) * 120;
  const sy = (v: number) => 152 - v * 28;
  const sigPts: string[] = [];
  const reluPts: string[] = [];
  const geluPts: string[] = [];
  const erf = (x: number) => {
    const s = x >= 0 ? 1 : -1;
    const ax = Math.abs(x);
    const t = 1 / (1 + 0.3275911 * ax);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) * Math.exp(-ax * ax));
  };
  for (let i = 0; i <= 60; i++) {
    const z = -4 + (i / 60) * 8;
    sigPts.push(`${sx(z).toFixed(1)},${sy(1 / (1 + Math.exp(-z))).toFixed(1)}`);
    reluPts.push(`${sx(z).toFixed(1)},${sy(Math.max(0, z)).toFixed(1)}`);
    const gelu = 0.5 * z * (1 + erf(z / Math.SQRT2));
    geluPts.push(`${sx(z).toFixed(1)},${sy(gelu).toFixed(1)}`);
  }

  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Curvas de activación Sigmoid, ReLU y GELU junto al contraste de supervivencia del gradiente en 8 capas"
    >
      {/* Izquierda: curvas */}
      <g>
        <text x="170" y="22" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Sigmoid vs ReLU vs GELU
        </text>
        <rect x="34" y="34" width="272" height="156" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <line x1="48" y1={sy(0)} x2="294" y2={sy(0)} stroke="#CBD5E1" />
        <line x1={sx(0)} y1="42" x2={sx(0)} y2="182" stroke="#CBD5E1" />
        <polyline points={sigPts.join(" ")} fill="none" stroke="#DC2626" strokeWidth="2.4" />
        <polyline points={reluPts.join(" ")} fill="none" stroke="#2563EB" strokeWidth="2.6" />
        <polyline points={geluPts.join(" ")} fill="none" stroke="#059669" strokeWidth="2.2" strokeDasharray="5 3" />
        <text x="282" y="138" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>Sigmoid</text>
        <text x="266" y="56" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>ReLU</text>
        <text x="286" y="80" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>GELU</text>
      </g>

      {/* Derecha: gradiente en 8 capas */}
      <g>
        <text x="475" y="22" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Gradiente tras 8 capas
        </text>
        <rect x="340" y="34" width="272" height="156" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

        <text x="364" y="76" fontSize="11" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-sans)" }}>ReLU (z &gt; 0): 1⁸ = 1,0</text>
        <rect x="364" y="86" width="222" height="24" rx="6" fill="#2563EB" />
        <text x="475" y="102" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>100% del gradiente vivo</text>

        <text x="364" y="140" fontSize="11" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>Sigmoid (máx): 0,25⁸</text>
        <rect x="364" y="150" width="222" height="24" rx="6" fill="#E2E6EC" />
        <rect x="364" y="150" width="6" height="24" rx="3" fill="#DC2626" />
        <text x="380" y="166" fontSize="10.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>0,000015 (desvanecido)</text>
      </g>

      <text x="320" y="212" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        ReLU y GELU evitan la saturación que frena el entrenamiento en redes profundas
      </text>
    </svg>
  );
}

function BackpropagationDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Grafo computacional de backpropagation mostrando la pasada hacia adelante en azul y los gradientes hacia atrás en rojo"
    >
      <rect x="24" y="20" width="592" height="174" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Etiquetas pasada */}
      <text x="320" y="42" textAnchor="middle" fontSize="11" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-sans)" }}>
        → Forward pass (cálculo de salida y pérdida)
      </text>
      <text x="320" y="180" textAnchor="middle" fontSize="11" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>
        ← Backward pass (regla de la cadena)
      </text>

      {/* Flechas Forward */}
      <line x1="108" y1="96" x2="188" y2="96" stroke="#2563EB" strokeWidth="2.4" />
      <polygon points="188,91 197,96 188,101" fill="#2563EB" />
      <line x1="274" y1="96" x2="354" y2="96" stroke="#2563EB" strokeWidth="2.4" />
      <polygon points="354,91 363,96 354,101" fill="#2563EB" />
      <line x1="440" y1="96" x2="510" y2="96" stroke="#2563EB" strokeWidth="2.4" />
      <polygon points="510,91 519,96 510,101" fill="#2563EB" />

      {/* Flechas Backward */}
      <line x1="519" y1="120" x2="449" y2="120" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="5 3" />
      <polygon points="449,115 440,120 449,125" fill="#DC2626" />
      <line x1="363" y1="120" x2="283" y2="120" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="5 3" />
      <polygon points="283,115 274,120 283,125" fill="#DC2626" />
      <line x1="197" y1="120" x2="117" y2="120" stroke="#DC2626" strokeWidth="2.2" strokeDasharray="5 3" />
      <polygon points="117,115 108,120 117,125" fill="#DC2626" />

      {/* Etiquetas pesos y gradientes */}
      <text x="150" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>× w₁=1,5</text>
      <text x="318" y="84" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>× w₂=2,0</text>
      <text x="480" y="84" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>½(ŷ−10)²</text>

      <text x="150" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>∂L/∂w₁=−16</text>
      <text x="318" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>∂L/∂w₂=−12</text>
      <text x="480" y="142" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>∂L/∂ŷ=−4</text>

      {/* Nodos */}
      {[
        { x: 74, t: "x = 2", bg: "#FFFFFF", st: "#111827", fg: "#111827" },
        { x: 236, t: "h = 3", bg: "#DBEAFE", st: "#2563EB", fg: "#1E40AF" },
        { x: 402, t: "ŷ = 6", bg: "#FEF3C7", st: "#D97706", fg: "#92400E" },
        { x: 556, t: "L = 8", bg: "#FEE2E2", st: "#DC2626", fg: "#991B1B" },
      ].map((n) => (
        <g key={n.t}>
          <rect x={n.x - 36} y="82" width="72" height="52" rx="12" fill={n.bg} stroke={n.st} strokeWidth="2" />
          <text x={n.x} y="113" textAnchor="middle" fontSize="12.5" fontWeight="700" fill={n.fg} style={{ fontFamily: "var(--font-mono)" }}>
            {n.t}
          </text>
        </g>
      ))}

      <text x="320" y="213" textAnchor="middle" fontSize="10.5" fill="#059669" fontWeight="600" style={{ fontFamily: "var(--font-mono)" }}>
        Tras 1 paso (η=0,02): w₁=1,82, w₂=2,24 → ŷ=8,15 y L baja de 8,0 a 1,70
      </text>
    </svg>
  );
}

function CnnDiagram() {
  const cell = (x: number, y: number, val: string, bg: string, fg: string) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width="38" height="38" rx="6" fill={bg} stroke="#CBD5E1" />
      <text x={x + 19} y={y + 24} textAnchor="middle" fontSize="13" fontWeight="700" fill={fg} style={{ fontFamily: "var(--font-mono)" }}>
        {val}
      </text>
    </g>
  );

  return (
    <svg
      viewBox="0 0 640 220"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Convolución de un parche con borde vertical por un filtro Sobel 3x3 dando +4, seguido de Max Pooling 2x2"
    >
      {/* Parche I */}
      <text x="86" y="26" textAnchor="middle" fontSize="12" fontWeight="600" fill="#2563EB" style={{ fontFamily: "var(--font-sans)" }}>Parche 3×3 (borde)</text>
      {[0, 0, 1, 0, 0, 1, 0, 0, 1].map((v, i) =>
        cell(26 + (i % 3) * 42, 42 + Math.floor(i / 3) * 42, String(v), v ? "#DBEAFE" : "#F7F8FA", v ? "#1E40AF" : "#6B7280"),
      )}

      <text x="172" y="109" textAnchor="middle" fontSize="20" fontWeight="700" fill="#6B7280">∗</text>

      {/* Kernel Sobel */}
      <text x="256" y="26" textAnchor="middle" fontSize="12" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-sans)" }}>Filtro Sobel K</text>
      {["−1", "0", "+1", "−2", "0", "+2", "−1", "0", "+1"].map((v, i) =>
        cell(196 + (i % 3) * 42, 42 + Math.floor(i / 3) * 42, v, v.startsWith("+") ? "#FEF3C7" : v.startsWith("−") ? "#FEE2E2" : "#F7F8FA", v.startsWith("+") ? "#92400E" : v.startsWith("−") ? "#991B1B" : "#6B7280"),
      )}

      <text x="342" y="109" textAnchor="middle" fontSize="20" fontWeight="700" fill="#6B7280">=</text>

      {/* Activación */}
      <rect x="364" y="66" width="84" height="72" rx="12" fill="#D1FAE5" stroke="#059669" strokeWidth="2.2" />
      <text x="406" y="102" textAnchor="middle" fontSize="22" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>+4</text>
      <text x="406" y="122" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#065F46" style={{ fontFamily: "var(--font-sans)" }}>borde activo</text>
      <text x="406" y="160" textAnchor="middle" fontSize="9.5" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>plano → 0</text>

      {/* Flecha a MaxPool */}
      <line x1="454" y1="102" x2="486" y2="102" stroke="#6B7280" strokeWidth="2" />
      <polygon points="486,97 495,102 486,107" fill="#6B7280" />

      {/* Max Pooling */}
      <text x="556" y="26" textAnchor="middle" fontSize="12" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>MaxPool 2×2</text>
      {[4, 1, 0, 2].map((v, i) =>
        cell(502 + (i % 2) * 42, 42 + Math.floor(i / 2) * 42, String(v), v === 4 ? "#FEF3C7" : "#F7F8FA", v === 4 ? "#92400E" : "#6B7280"),
      )}
      <text x="544" y="150" textAnchor="middle" fontSize="12" fontWeight="700" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>↓ máx = 4</text>

      <text x="320" y="202" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>
        Un mismo filtro 3×3 se desliza por toda la imagen compartiendo sus pesos
      </text>
    </svg>
  );
}

function RnnLstmDiagram() {
  return (
    <svg
      viewBox="0 0 640 222"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparación de memoria tras 10 pasos entre RNN simple y las compuertas selectivas de LSTM"
    >
      {/* RNN */}
      <g>
        <text x="155" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#DC2626" style={{ fontFamily: "var(--font-sans)" }}>
          RNN simple · Amnesia (w_h = 0,6)
        </text>
        <rect x="26" y="38" width="258" height="148" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        {[1.0, 0.6, 0.36, 0.22, 0.13, 0.08, 0.05, 0.03, 0.017, 0.006].map((v, i) => (
          <rect
            key={i}
            x={46 + i * 22}
            y={156 - v * 92}
            width="15"
            height={Math.max(3, v * 92)}
            rx="3"
            fill="#DC2626"
            fillOpacity={0.35 + v * 0.65}
          />
        ))}
        <text x="53" y="56" fontSize="9.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>t=0: 100%</text>
        <text x="268" y="146" textAnchor="end" fontSize="9.5" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>t=10: 0,6%</text>
      </g>

      {/* LSTM */}
      <g>
        <text x="468" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-sans)" }}>
          LSTM · Autopista aditiva c_t
        </text>
        <rect x="318" y="38" width="298" height="148" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

        {/* Palabra neutra */}
        <text x="342" y="72" fontSize="10.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-sans)" }}>Neutra (f=0,95, i=0,05)</text>
        <rect x="342" y="82" width="222" height="24" rx="6" fill="#E2E6EC" />
        <rect x="342" y="82" width="200" height="24" rx="6" fill="#059669" />
        <text x="442" y="98" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>c_t = +0,90 (conserva)</text>

        {/* Giro «pero» */}
        <text x="342" y="136" fontSize="10.5" fontWeight="700" fill="#D97706" style={{ fontFamily: "var(--font-sans)" }}>«pero» (f=0,10, i=0,90)</text>
        <rect x="342" y="146" width="222" height="24" rx="6" fill="#E2E6EC" />
        <rect x="342" y="146" width="178" height="24" rx="6" fill="#D97706" />
        <text x="431" y="162" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>c_t = −0,80 (actualiza)</text>
      </g>

      <text x="320" y="210" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Las compuertas permiten recordar a largo plazo y olvidar selectivamente en giros
      </text>
    </svg>
  );
}

function EmbeddingsDiagram() {
  // x in [-0.9, 1.2] -> [95, 545], y in [0, 1.0] -> [176, 36]
  const sx = (x: number) => 95 + ((x + 0.9) / 2.1) * 450;
  const sy = (y: number) => 176 - y * 140;

  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Espacio de embeddings 2D mostrando la analogía paralela rey menos hombre más mujer igual reina y el ángulo hacia mesa"
    >
      <rect x="75" y="18" width="490" height="176" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
      <line x1={sx(0)} y1="26" x2={sx(0)} y2="186" stroke="#CBD5E1" strokeDasharray="3 3" />
      <line x1="88" y1={sy(0)} x2="552" y2={sy(0)} stroke="#CBD5E1" />

      {/* Traslaciones paralelas hombre -> rey y mujer -> reina */}
      <line x1={sx(0.1)} y1={sy(0.8)} x2={sx(0.9) - 8} y2={sy(0.8)} stroke="#2563EB" strokeWidth="2.5" />
      <polygon points={`${sx(0.9)-8},${sy(0.8)-4} ${sx(0.9)},${sy(0.8)} ${sx(0.9)-8},${sy(0.8)+4}`} fill="#2563EB" />
      <line x1={sx(0.1)} y1={sy(0.2)} x2={sx(0.9) - 8} y2={sy(0.2)} stroke="#059669" strokeWidth="2.5" />
      <polygon points={`${sx(0.9)-8},${sy(0.2)-4} ${sx(0.9)},${sy(0.2)} ${sx(0.9)-8},${sy(0.2)+4}`} fill="#059669" />

      {/* Rayos desde el origen hacia rey, reina y mesa */}
      <line x1={sx(0)} y1={sy(0)} x2={sx(0.9)} y2={sy(0.8)} stroke="#2563EB" strokeOpacity="0.35" strokeDasharray="4 3" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(0.9)} y2={sy(0.2)} stroke="#059669" strokeOpacity="0.35" strokeDasharray="4 3" />
      <line x1={sx(0)} y1={sy(0)} x2={sx(-0.6)} y2={sy(0.2)} stroke="#DC2626" strokeOpacity="0.45" strokeDasharray="4 3" />

      {/* Puntos */}
      {[
        { x: 0.1, y: 0.8, l: "hombre", c: "#4B5563", dy: -12 },
        { x: 0.9, y: 0.8, l: "rey", c: "#2563EB", dy: -12 },
        { x: 0.1, y: 0.2, l: "mujer", c: "#4B5563", dy: 19 },
        { x: 0.9, y: 0.2, l: "reina", c: "#059669", dy: 19 },
        { x: -0.6, y: 0.2, l: "mesa", c: "#DC2626", dy: -12 },
      ].map((p) => (
        <g key={p.l}>
          <circle cx={sx(p.x)} cy={sy(p.y)} r="7" fill={p.c} stroke="#FFFFFF" strokeWidth="1.5" />
          <text x={sx(p.x)} y={sy(p.y) + p.dy} textAnchor="middle" fontSize="11" fontWeight="700" fill={p.c} style={{ fontFamily: "var(--font-mono)" }}>
            {p.l}
          </text>
        </g>
      ))}

      <text x={sx(0.5)} y={sy(0.8) - 10} textAnchor="middle" fontSize="9.5" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>+realeza</text>
      <text x={sx(0.5)} y={sy(0.2) + 16} textAnchor="middle" fontSize="9.5" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>+realeza</text>
      <text x="320" y="213" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        cos(rey, reina) ≈ +0,87 · cos(rey, mesa) ≈ −0,50
      </text>
    </svg>
  );
}

function AttentionDiagram() {
  return (
    <svg
      viewBox="0 0 640 226"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Arcos de Self-Attention desde la palabra cansado hacia animal con 88 por ciento y calle con 12 por ciento"
    >
      <rect x="28" y="18" width="584" height="174" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Arcos desde 'cansado' (x=496) hacia 'animal' (x=136) y 'calle' (x=316) */}
      <path d="M 496 122 C 440 28 192 28 136 122" fill="none" stroke="#059669" strokeWidth="6.5" strokeLinecap="round" strokeOpacity="0.88" />
      <path d="M 496 122 C 452 72 360 72 316 122" fill="none" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.8" />

      {/* Etiquetas de peso */}
      <rect x="262" y="34" width="110" height="22" rx="11" fill="#D1FAE5" stroke="#059669" strokeOpacity="0.5" />
      <text x="317" y="49" textAnchor="middle" fontSize="11" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-mono)" }}>
        88,1% (s=2,0)
      </text>

      <rect x="366" y="76" width="98" height="20" rx="10" fill="#FEF3C7" stroke="#D97706" strokeOpacity="0.5" />
      <text x="415" y="90" textAnchor="middle" fontSize="10" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>
        11,9% (s=0,0)
      </text>

      {/* Tokens */}
      {[
        { x: 136, t: "animal", role: "Key k₁ · Value v₁", bg: "#D1FAE5", st: "#059669", fg: "#065F46" },
        { x: 316, t: "calle", role: "Key k₂ · Value v₂", bg: "#FEF3C7", st: "#D97706", fg: "#92400E" },
        { x: 496, t: "cansado", role: "Query q (busca)", bg: "#DBEAFE", st: "#2563EB", fg: "#1E40AF" },
      ].map((tok) => (
        <g key={tok.t}>
          <rect x={tok.x - 58} y="122" width="116" height="40" rx="10" fill={tok.bg} stroke={tok.st} strokeWidth="2" />
          <text x={tok.x} y="147" textAnchor="middle" fontSize="13.5" fontWeight="700" fill={tok.fg} style={{ fontFamily: "var(--font-sans)" }}>
            «{tok.t}»
          </text>
          <text x={tok.x} y="178" textAnchor="middle" fontSize="9.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
            {tok.role}
          </text>
        </g>
      ))}

      <text x="320" y="213" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Softmax(q·Kᵀ / √d_k) → 0,881·v(animal) + 0,119·v(calle)
      </text>
    </svg>
  );
}

function BanditsDiagram() {
  // Escala horizontal: valor in [0, 2.3] -> width max 360px
  const bw = (v: number) => (v / 2.3) * 360;

  return (
    <svg
      viewBox="0 0 640 218"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Comparativa UCB1 entre Brazo A con bajo bono de incertidumbre y Brazo B con alto bono por pocas tiradas"
    >
      <rect x="28" y="18" width="584" height="168" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* Brazo A */}
      <text x="54" y="64" fontSize="12.5" fontWeight="700" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>Brazo A</text>
      <text x="54" y="80" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>N = 18 tiradas</text>
      <rect x="158" y="48" width={bw(0.50)} height="32" rx="6" fill="#2563EB" />
      <rect x={158 + bw(0.50) + 2} y="48" width={bw(0.57)} height="32" rx="6" fill="#93C5FD" />
      <text x={158 + bw(0.50) / 2} y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>0,50</text>
      <text x={158 + bw(0.50) + 2 + bw(0.57) / 2} y="68" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>+0,57</text>
      <text x={158 + bw(1.07) + 12} y="68" fontSize="11.5" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>= 1,07</text>

      {/* Brazo B */}
      <text x="54" y="128" fontSize="12.5" fontWeight="700" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>Brazo B</text>
      <text x="54" y="144" fontSize="10" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>N = 2 tiradas</text>
      <rect x="158" y="112" width={bw(0.40)} height="32" rx="6" fill="#2563EB" />
      <rect x={158 + bw(0.40) + 2} y="112" width={bw(1.71)} height="32" rx="6" fill="#D97706" />
      <text x={158 + bw(0.40) / 2} y="132" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>0,40</text>
      <text x={158 + bw(0.40) + 2 + bw(1.71) / 2} y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="#FFFFFF" style={{ fontFamily: "var(--font-mono)" }}>bono +1,71</text>
      <text x={158 + bw(2.11) + 12} y="132" fontSize="12" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>= 2,11 ✓</text>

      {/* Leyenda */}
      <g transform="translate(158, 166)">
        <rect x="0" y="-8" width="12" height="10" rx="2" fill="#2563EB" />
        <text x="18" y="1" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>Explotación Q(a)</text>
        <rect x="130" y="-8" width="12" height="10" rx="2" fill="#D97706" />
        <text x="148" y="1" fontSize="10" fill="#4B5563" style={{ fontFamily: "var(--font-sans)" }}>Exploración c·√(ln t / N)</text>
      </g>

      <text x="320" y="206" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        UCB1 elige B por su alta incertidumbre; al probarlo más veces su bono bajará solo
      </text>
    </svg>
  );
}

function QLearningDiagram() {
  return (
    <svg
      viewBox="0 0 640 218"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Propagación hacia atrás de la recompensa en Q-Learning comparando gamma 0.9 frente a gamma 0.2"
    >
      <rect x="28" y="18" width="584" height="168" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />

      {/* 3 casillas Gridworld */}
      <rect x="64" y="54" width="136" height="84" rx="12" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.2" />
      <text x="132" y="80" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#111827" style={{ fontFamily: "var(--font-mono)" }}>Estado s</text>
      <text x="132" y="102" textAnchor="middle" fontSize="11" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>γ=0,9 → +4,0</text>
      <text x="132" y="122" textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#D97706" style={{ fontFamily: "var(--font-mono)" }}>γ=0,2 → +0,5</text>

      {/* Flecha s -> s' */}
      <line x1="204" y1="96" x2="256" y2="96" stroke="#111827" strokeWidth="2.2" />
      <polygon points="256,91 265,96 256,101" fill="#111827" />
      <text x="234" y="84" textAnchor="middle" fontSize="10" fontWeight="700" fill="#DC2626" style={{ fontFamily: "var(--font-mono)" }}>r = −1</text>

      <rect x="268" y="54" width="128" height="84" rx="12" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
      <text x="332" y="86" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1E40AF" style={{ fontFamily: "var(--font-mono)" }}>Estado s′</text>
      <text x="332" y="110" textAnchor="middle" fontSize="12" fontWeight="700" fill="#2563EB" style={{ fontFamily: "var(--font-mono)" }}>máx Q = +10</text>

      {/* Flecha s' -> Meta */}
      <line x1="400" y1="96" x2="452" y2="96" stroke="#059669" strokeWidth="2.2" />
      <polygon points="452,91 461,96 452,101" fill="#059669" />

      <rect x="464" y="54" width="112" height="84" rx="12" fill="#D1FAE5" stroke="#059669" strokeWidth="2.2" />
      <text x="520" y="92" textAnchor="middle" fontSize="13" fontWeight="700" fill="#065F46" style={{ fontFamily: "var(--font-sans)" }}>Meta</text>
      <text x="520" y="114" textAnchor="middle" fontSize="12" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>+10</text>

      {/* Flecha Bellman hacia atrás */}
      <path d="M 332 146 Q 232 174 132 146" fill="none" stroke="#059669" strokeWidth="2" strokeDasharray="5 3" />
      <text x="232" y="172" textAnchor="middle" fontSize="10" fontWeight="600" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>
        Bellman propaga el valor futuro hacia atrás
      </text>

      <text x="320" y="206" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        α = 0,5 · γ alto (previsor) lleva la meta lejos; γ bajo (miope) la atenúa rápido
      </text>
    </svg>
  );
}

function SeriesTemporalesDiagram() {
  const sx = (i: number) => 62 + (i / 5) * 212;
  const syRaw = (v: number) => 166 - ((v - 96) / 30) * 114;
  const syDiff = (v: number) => 166 - ((v - 2) / 5) * 114;

  const rawPts = [100, 104, 109, 113, 118].map((v, i) => `${sx(i).toFixed(1)},${syRaw(v).toFixed(1)}`);

  return (
    <svg
      viewBox="0 0 640 222"
      className="h-auto w-full min-w-[460px]"
      role="img"
      aria-label="Serie temporal creciente con pronóstico junto a su versión diferenciada d igual 1 estacionaria"
    >
      {/* Izquierda: Serie original */}
      <g>
        <text x="166" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Original (no estacionaria)
        </text>
        <rect x="34" y="38" width="264" height="146" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        <polyline points={rawPts.join(" ")} fill="none" stroke="#2563EB" strokeWidth="2.8" />
        <line x1={sx(4)} y1={syRaw(118)} x2={sx(5)} y2={syRaw(122.7)} stroke="#059669" strokeWidth="2.6" strokeDasharray="5 3" />
        {[100, 104, 109, 113, 118].map((v, i) => (
          <circle key={i} cx={sx(i)} cy={syRaw(v)} r="4.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.2" />
        ))}
        <circle cx={sx(5)} cy={syRaw(122.7)} r="5.5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x={sx(5) - 4} y={syRaw(122.7) - 10} textAnchor="end" fontSize="10" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>ŷ₆=122,7</text>
        <text x="166" y="175" textAnchor="middle" fontSize="9.5" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>tendencia creciente constante</text>
      </g>

      {/* Flecha */}
      <g>
        <line x1="306" y1="112" x2="334" y2="112" stroke="#D97706" strokeWidth="2.4" />
        <polygon points="334,107 342,112 334,117" fill="#D97706" />
        <text x="324" y="99" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>d = 1</text>
      </g>

      {/* Derecha: Diferenciada Δy */}
      <g>
        <text x="478" y="24" textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#111827" style={{ fontFamily: "var(--font-sans)" }}>
          Diferenciada Δy (estacionaria)
        </text>
        <rect x="346" y="38" width="264" height="146" rx="12" fill="#F7F8FA" stroke="#E2E6EC" />
        {/* Media 4.5 */}
        <line x1="364" y1={syDiff(4.5)} x2="594" y2={syDiff(4.5)} stroke="#9CA3AF" strokeDasharray="4 4" />
        <text x="368" y={syDiff(4.5) - 6} fontSize="9" fill="#6B7280" style={{ fontFamily: "var(--font-mono)" }}>media 4,5</text>

        <polyline
          points={[4, 5, 4, 5].map((v, i) => `${(392 + i * 54).toFixed(1)},${syDiff(v).toFixed(1)}`).join(" ")}
          fill="none"
          stroke="#D97706"
          strokeWidth="2.8"
        />
        {[4, 5, 4, 5].map((v, i) => (
          <g key={i}>
            <circle cx={392 + i * 54} cy={syDiff(v)} r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.2" />
            <text x={392 + i * 54} y={syDiff(v) + (v === 5 ? -10 : 16)} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#92400E" style={{ fontFamily: "var(--font-mono)" }}>+{v}</text>
          </g>
        ))}
        <circle cx="578" cy={syDiff(4.7)} r="5.5" fill="#059669" stroke="#FFFFFF" strokeWidth="1.5" />
        <text x="578" y={syDiff(4.7) + 18} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#059669" style={{ fontFamily: "var(--font-mono)" }}>+4,7</text>
      </g>

      <text x="320" y="208" textAnchor="middle" fontSize="10.5" fill="#4B5563" style={{ fontFamily: "var(--font-mono)" }}>
        Validar siempre en orden cronológico · suavizar cambios Δy con α = 0,5
      </text>
    </svg>
  );
}

const DIAGRAM_RENDERERS: Partial<Record<GuideDiagramId, () => ReactNode>> = {
  "espacio-features": EspacioFeaturesDiagram,
  "funciones-perdida": FuncionesPerdidaDiagram,
  "descenso-gradiente": DescensoGradienteDiagram,
  "bias-variance": BiasVarianceDiagram,
  "metricas-evaluacion": MetricasEvaluacionDiagram,
  "regresion-lineal": RegresionLinealDiagram,
  "regresion-polinomica": RegresionPolinomicaDiagram,
  "regularizacion-ridge-lasso": RegularizacionDiagram,
  "regresion-arboles": RegresionArbolesDiagram,
  svr: SvrDiagram,
  "regresion-logistica": RegresionLogisticaDiagram,
  knn: KnnDiagram,
  "naive-bayes": NaiveBayesDiagram,
  svm: SvmDiagram,
  "arboles-decision": ArbolesDecisionDiagram,
  "lda-qda": LdaQdaDiagram,
  bagging: BaggingDiagram,
  "random-forest": RandomForestDiagram,
  adaboost: AdaBoostDiagram,
  "gradient-boosting": GradientBoostingDiagram,
  "xgboost-stacking": XgboostStackingDiagram,
  kmeans: KMeansDiagram,
  dbscan: DbscanDiagram,
  "clustering-jerarquico": ClusteringJerarquicoDiagram,
  gmm: GmmDiagram,
  pca: PcaDiagram,
  "tsne-umap": TsneUmapDiagram,
  perceptron: PerceptronDiagram,
  "funciones-activacion": FuncionesActivacionDiagram,
  mlp: MlpDiagram,
  backpropagation: BackpropagationDiagram,
  cnn: CnnDiagram,
  "rnn-lstm": RnnLstmDiagram,
  embeddings: EmbeddingsDiagram,
  "attention-transformers": AttentionDiagram,
  bandits: BanditsDiagram,
  "q-learning": QLearningDiagram,
  "series-temporales": SeriesTemporalesDiagram,
};

export function hasGuideDiagram(diagramId: GuideDiagramId): boolean {
  return Boolean(DIAGRAM_RENDERERS[diagramId]);
}

interface GuideDiagramProps {
  diagramId: GuideDiagramId;
  caption?: string;
}

export function GuideDiagram({ diagramId, caption }: GuideDiagramProps) {
  const renderDiagram = DIAGRAM_RENDERERS[diagramId];
  if (!renderDiagram) return null;

  return (
    <figure className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="w-full overflow-x-auto">{renderDiagram()}</div>
      {caption && (
        <figcaption className="mt-3 text-xs leading-relaxed text-ink-secondary">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
