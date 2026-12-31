# Plan — Fase 8: Expansión de Casos Reales (de 14 a 20 casos)

> **Estado:** Planificado (post-despliegue, sesión independiente)  
> **Dependencias previas:** Ninguna bloqueante (reutiliza `CaseStudyLayout.tsx`, `src/lib/ml/`, `src/data/cases/`, ejercicios interactivos y `ConceptTerm`).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Ampliar la sección **`Casos reales` (`/casos`)** de **14 a 20 casos** sumando **6 problemas estratégicos** que cubren algoritmos e industrias aún sin caso propio (regularización con multicolinealidad, clasificación multiclase con KNN/LDA-QDA, clustering probabilístico GMM, compresión con PCA, secuencias con RNN/LSTM y riesgo de impago con boosting regularizado).

Todos los nuevos casos mantienen la **anatomía de 5 pasos** definida en Fase 4: escenario y tabla de muestra, preparación visual de los datos, modelo y métricas de negocio, simulador interactivo 100% en cliente con unidades reales, y límites en producción con enlaces al laboratorio y al Léxico Visual.

---

## 2. Catálogo de los 6 Nuevos Casos

| # | Slug | Título del caso | Ámbito | Algoritmo / Laboratorio enlazado | Simulador en vivo |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 15 | `elasticidad-precios-regularizacion` | **Elasticidad de precios con variables correlacionadas** | Comercio / Pricing | Ridge, Lasso y ElasticNet (`/tema/regularizacion-ridge-lasso`) | Sliders de precio, descuento, campaña y temporada → compara coeficientes OLS inestables frente a Ridge/Lasso y estima demanda e ingreso esperado |
| 16 | `clasificacion-calidad-cultivos` | **Clasificación multiclase de calidad agrícola** | Agroindustria | KNN y LDA / QDA (`/tema/knn`, `/tema/lda-qda`) | Sliders de acidez, humedad y densidad → asigna categoría A/B/C, muestra vecinos más cercanos y compara frontera lineal vs. cuadrática |
| 17 | `perfiles-urbanos-gmm` | **Zonificación urbana con pertenencia probabilística** | Urbanismo / Demografía | GMM con EM (`/tema/gmm`) | Sliders de densidad, renta media y acceso a transporte → devuelve probabilidades blandas de pertenencia a cada perfil urbano (no solo etiqueta dura) |
| 18 | `exploracion-carteras-pca` | **Compresión de factores en carteras de inversión** | Finanzas | PCA (`/tema/pca`) | Sliders de exposición a 6 indicadores macro → proyecta el portafolio en 2 componentes principales, muestra varianza explicada y qué variables pesan más |
| 19 | `mantenimiento-predictivo-secuencias` | **Mantenimiento predictivo sobre telemetría secuencial** | Industria | RNN y LSTM (`/tema/rnn-lstm`) | Selector de patrón de ventana temporal (estable, vibración gradual, pico térmico) + ajuste de sensibilidad → probabilidad de fallo y qué pasos recuerda la compuerta |
| 20 | `riesgo-impago-boosting` | **Riesgo de impago tabular con clases desbalanceadas** | Finanzas | XGBoost / Gradient Boosting (`/tema/xgboost-stacking`, `/tema/gradient-boosting`) | Perfil crediticio (endeudamiento, antigüedad, historial, ingresos) + umbral de decisión → compara árbol único vs. boosting regularizado y coste esperado |

### Cobertura lograda al llegar a 20 casos
- **Módulos representados con al menos 2 casos prácticos:** Fundamentos/Métricas, Regresión, Clasificación, Ensembles, No Supervisado, Deep Learning y Refuerzo/Series.
- **Nuevas industrias en los filtros de `/casos`:** evaluar si añadir `Agroindustria` y `Urbanismo` o agruparlas de forma limpia en el filtro por ámbito sin saturar la barra superior.

---

## 3. Ejercicios Interactivos y Referencias

- Añadir **1–2 ejercicios prácticos por cada caso nuevo** en `src/data/cases/exercises.ts` (ej.: interpretar qué coeficiente encoge Lasso, detectar cuándo una pertenencia 52%/48% en GMM exige revisión humana, elegir umbral óptimo según el coste de un impago vs. rechazar un buen pagador).
- Verificar que todas las fórmulas, supuestos y métricas citadas en los 6 casos se vinculen a las fuentes auditadas de `src/data/references.ts` (especialmente *ISLP*, *ESL*, *UDL* y `chen-guestrin-2016`).

---

## 4. Arquitectura de Archivos

```text
src/
├── app/
│   └── sitemap.ts                        # Registrar automáticamente los 6 nuevos slugs
├── data/
│   └── cases/
│       ├── types.ts                      # Añadir nuevos ámbitos si aplica (IndustryId)
│       ├── phase8.ts                     # (o extensión limpia de extended.ts) Definición de los casos 15–20
│       ├── index.ts                      # Incluir los 6 casos en CASE_STUDIES
│       └── exercises.ts                  # Ejercicios guiados para los casos 15–20
└── components/
    └── cases/
        ├── CaseSimulatorRenderer.tsx     # Registrar los 6 nuevos simuladores
        └── simulators/
            ├── PriceElasticitySimulator.tsx
            ├── CropQualitySimulator.tsx
            ├── UrbanGmmSimulator.tsx
            ├── PortfolioPcaSimulator.tsx
            ├── PredictiveMaintenanceSimulator.tsx
            └── DefaultRiskBoostingSimulator.tsx
```

*Nota:* si `extended.ts` ya es extenso, preferir `src/data/cases/phase8.ts` y mantener cada simulador como componente pequeño, puro y reproducible (semilla fija).

---

## 5. Criterios de Aceptación y Verificación

- [ ] `/casos` muestra **20 casos** con filtros responsivos y conteos actualizados.
- [ ] Los 6 casos usan datasets **reproducibles** (semilla fija, sin discrepancias de hidratación en SSG).
- [ ] Cada simulador calcula predicciones reales en cliente usando funciones puras de `src/lib/ml/` (o adaptadores puros en `src/lib/cases/`), con 2–3 perfiles predefinidos en 1 clic.
- [ ] Cada caso incluye explicación legible del resultado (no solo un número), sección de límites/sesgos y enlaces a `<ConceptTerm>` y a su laboratorio `/tema/[slug]`.
- [ ] Actualizar contador en `src/app/layout.tsx` (metadata OpenGraph si menciona `"14 casos reales"`) y verificar `src/app/sitemap.ts`.
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 6. Commits Atómicos Sugeridos

1. `feat(cases): añade casos 15–17 (Elasticidad de precios, Calidad agrícola, Zonificación GMM)`
2. `feat(cases): añade casos 18–20 (Carteras PCA, Mantenimiento RNN/LSTM, Riesgo impago Boosting)`
3. `feat(cases): añade ejercicios interactivos, referencias y actualiza metadata a 20 casos`
