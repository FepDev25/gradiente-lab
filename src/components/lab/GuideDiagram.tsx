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

const DIAGRAM_RENDERERS: Partial<Record<GuideDiagramId, () => ReactNode>> = {
  "espacio-features": EspacioFeaturesDiagram,
  "funciones-perdida": FuncionesPerdidaDiagram,
  "descenso-gradiente": DescensoGradienteDiagram,
  "bias-variance": BiasVarianceDiagram,
  "metricas-evaluacion": MetricasEvaluacionDiagram,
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
