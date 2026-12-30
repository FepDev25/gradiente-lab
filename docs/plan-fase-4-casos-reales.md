# Plan — Fase 4: Sección de Casos Reales (`/casos`)

> **Estado:** Planificado (sesión independiente)  
> **Dependencias previas:** Ninguna bloqueante (reutiliza los motores puros de `src/lib/ml/`, `ConceptTerm` y `MathFormula`).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Crear una nueva sección principal en la barra de navegación: **`Casos reales` (`/casos`)**.  
Mientras los laboratorios (`/tema/*`) aíslan el mecanismo matemático de cada algoritmo sobre datasets sintéticos 2D, **`/casos`** cierra el ciclo pedagógico aplicando esos mismos algoritmos a **problemas concretos del mundo real, profesional y cotidiano**, desde los datos crudos hasta una predicción explicada en vivo.

---

## 2. Navegación y Rutas

- **`src/components/layout/Navbar.tsx`**: añadir 4.º enlace:
  - `{ href: "/casos", label: "Casos reales", icon: Briefcase }` (o `Compass` / `Layers`).
  - Estado activo cuando `path === "/casos" || path.startsWith("/casos/")`.
  - Verificar que en desktop `1024px–1280px` no choque con el logo ni con el botón `"Buscar concepto"`.
- **`src/app/casos/page.tsx`**: catálogo editorial con:
  - Encabezado en `Newsreader` + breve introducción.
  - Filtros por **industria/ámbito** (`Todas`, `Vivienda`, `Finanzas`, `Salud`, `Comercio`, `Energía`, `Contenido`, `Marketing`) y **algoritmo / módulo**.
  - Tarjetas limpias (bordes `1px solid var(--border-subtle)`, sin `border-l-4`) mostrando: industria, pregunta de negocio, algoritmo principal, dificultad y CTA `"Explorar caso →"`.
- **`src/app/casos/[slug]/page.tsx`**:
  - Generado estáticamente (`generateStaticParams` compatible con SSG).
  - Metadatos dinámicos (`generateMetadata`) y registro en `src/app/sitemap.ts`.

---

## 3. Anatomía de 5 Pasos de Cada Caso Real (`/casos/[slug]`)

Todos los casos comparten un esqueleto editorial consistente (`CaseStudyLayout.tsx`):

1. **El escenario y los datos reales (o realistas):**
   - Contexto profesional/cotidiano y qué decisión se quiere tomar.
   - Tabla compacta con una muestra real de 5–8 filas (valores legibles en `font-mono-tabular`, unidades reales: m², €, horas, km, etc.).
   - Explicación de qué es cada *feature* y cuál es el *target* (enlazando a `<ConceptTerm id="dato-feature">`).
2. **Preparación visual de los datos:**
   - Qué limpieza, escalado o tratamiento necesita el problema (ej.: por qué escalar ingreso vs edad, o por qué el 2% de fraude invalida el *accuracy*).
   - Gráfico editorial SVG/Recharts o canvas interactivo mostrando el problema antes/después.
3. **El modelo en acción y métricas de negocio:**
   - Cómo resuelve el algoritmo este problema específico (curva de entrenamiento, frontera, pesos o importancia de variables).
   - Traducción de errores a **impacto real** (ej.: coste en dinero de un falso negativo vs una falsa alarma).
4. **Simulador de predicción en vivo (diferenciador clave):**
   - Formulario/sliders con **variables cotidianas** (sin `x₁, x₂` abstractos).
   - Ejecuta el motor real en TypeScript desde `src/lib/ml/` (no respuestas hardcoded).
   - Muestra predicción + confianza/rango + explicación legible del **por qué** salió ese resultado (ej.: *"El metraje suma +$48,000 y la antigüedad resta -$9,500"*).
   - Incluye 2–3 **perfiles predefinidos en 1 clic** (ej.: *"Estudio céntrico"*, *"Casa familiar"*, *"Ático nuevo"*).
5. **Límites en producción y conexión con la plataforma:**
   - Qué podría salir mal en la vida real (sesgos en datos históricos, *data drift*, privacidad, falta de causalidad).
   - Enlaces directos al **laboratorio interactivo** (`/tema/...`) y a los **conceptos del léxico** usados (reforzado en Fase 5).

---

## 4. Catálogo Inicial: 8 Casos Emblemáticos (1 por Módulo)

| # | Slug | Título del caso | Ámbito | Algoritmo / Motor `src/lib/ml/` | Simulador en vivo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `tasacion-viviendas` | **Tasación de viviendas** | Vivienda | Regresión Lineal + Regularización (`regression`) | Metros², habitaciones, distancia al centro, antigüedad → precio estimado + desglose por variable |
| 2 | `deteccion-fraude` | **Detección de fraude en tarjetas** | Finanzas | Regresión Logística / Métricas (`metricas-evaluacion`, `optimization`) | Monto, hora, distancia inusual + slider de umbral → alerta y coste esperado FP/FN |
| 3 | `triaje-medico` | **Apoyo al diagnóstico / triaje clínico** | Salud | Árbol de Decisión (`trees`) | Edad, presión, biomarcador → ruta exacta seguida en el árbol (explicabilidad) |
| 4 | `riesgo-abandono-churn` | **Predicción de abandono de clientes (Churn)** | Comercio | Random Forest / Gradient Boosting (`ensembles`) | Meses como cliente, tickets de soporte, uso mensual → probabilidad de baja + factores |
| 5 | `segmentacion-clientes` | **Segmentación de compradores sin etiquetas** | Comercio | K-Means + PCA (`kmeans`, `unsupervised`) | Frecuencia de compra, gasto medio → asignación de segmento y perfil del cluster |
| 6 | `recomendacion-contenido` | **Recomendador por similitud de gustos** | Contenido | Embeddings + Similitud Coseno (`deep` / álgebra vectorial) | Sliders de géneros favoritos → ranking de títulos recomendados con ángulo y coseno |
| 7 | `demanda-energetica` | **Pronóstico de demanda energética diaria** | Energía | Series Temporales / Suavizado (`timeseries`) | Horizonte, estacionalidad, temperatura → pronóstico con banda de incertidumbre |
| 8 | `campanas-ab-bandits` | **Optimización de campañas con exploración** | Marketing | Multi-Armed Bandits (`rl`) | Simular clics entre variantes A/B/C viendo cómo ε-greedy/UCB reparte presupuesto |

*Nota de implementación:* si algún motor en `src/lib/ml/` es exclusivamente 2D, añadir adaptadores pequeños y puros dentro de `src/lib/cases/` para calcular predicciones multidimensionales reales en cliente sin alterar los motores existentes de los laboratorios.

---

## 5. Arquitectura de Archivos

```text
src/
├── app/
│   ├── casos/
│   │   ├── page.tsx                  # Catálogo con filtros por ámbito y algoritmo
│   │   └── [slug]/page.tsx           # Vista de detalle del caso (SSG)
│   └── sitemap.ts                    # Añadir /casos y cada /casos/[slug]
├── components/
│   ├── layout/Navbar.tsx             # Añadir enlace "Casos reales"
│   └── cases/
│       ├── CaseStudyLayout.tsx       # Plantilla de 5 pasos reutilizable
│       ├── CaseDatasetPreview.tsx    # Tabla de muestra estilizada (tabular-nums)
│       ├── CaseSimulatorRenderer.tsx # Switch que renderiza el simulador de cada caso
│       └── simulators/               # 1 simulador compacto e interactivo por caso
└── data/
    └── cases/
        ├── types.ts                  # CaseStudyDefinition, IndustryId, SampleRow
        └── index.ts                  # Catálogo de los 8 casos + datasets sintéticos realistas con semilla fija
```

---

## 6. Criterios de Aceptación y Verificación

- [ ] `Navbar` muestra **Casos reales** alineado y responsivo desde `360px` hasta `1440px`.
- [ ] Los 8 casos usan datasets **reproducibles** (semilla fija, sin números aleatorios que causen errores de hidratación en SSG).
- [ ] Cada simulador corre 100% en cliente, usa unidades del mundo real y explica *por qué* dio su predicción.
- [ ] `src/app/sitemap.ts` incluye `/casos` y los 8 slugs.
- [ ] Todos los casos enlazan a conceptos del Léxico (`<ConceptTerm>`) y al laboratorio correspondiente (`/tema/[slug]`).
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 7. Commits Atómicos Sugeridos

1. `feat(cases): crea estructura /casos, Navbar, CaseStudyLayout y sitemap`
2. `feat(cases): añade casos 1–4 (Viviendas, Fraude, Triaje médico, Churn)`
3. `feat(cases): añade casos 5–8 (Segmentación, Recomendador, Energía, Bandits)`
