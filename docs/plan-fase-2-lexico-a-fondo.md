# Plan — Fase 2: Léxico Visual "A fondo"

> **Estado:** Planificado (sesión independiente)  
> **Dependencias previas:** Fase 1 completada (layout sin espacios en blanco y 10 micro-widgets activos en `src/app/conceptos/page.tsx`).  
> **Sistema visual:** Dirección A (*Laboratorio Editorial Científico* — `AGENTS.md`).

---

## 1. Objetivo

Convertir los **24 conceptos** del Léxico Visual en un recurso comprensible para **personas que parten de cero**, sin sacrificar la consulta rápida de 5 segundos cuando un usuario abre `ConceptDrawer` en medio de un laboratorio.

---

## 2. Principios de Diseño y UX

1. **Dos velocidades de lectura dentro de `ConceptDrawer`:**
   - **Resumen rápido (vista por defecto):** `oneLiner`, `intuition`, micro-widget (si existe) y fórmula principal. Pensado para despejar una duda en 5 segundos sin perder el hilo del laboratorio.
   - **A fondo (desde cero):** explicación narrativa progresiva, **cálculo numérico paso a paso vinculado por color a la fórmula** (propuesta adicional aprobada #3), errores típicos de principiante y una frase clave para fijar la idea.
2. **Sin desmontar ni reiniciar el laboratorio:** todo ocurre dentro del slide-over `ConceptDrawer` gestionado por `useConceptStore` (`src/store/useConceptStore.ts`). Cierre garantizado con `Esc` y foco accesible.
3. **Código de color semántico consistente:** los términos numéricos del ejemplo resuelto usan exactamente los mismos colores que la fórmula KaTeX y los gráficos:
   - `--data-a` (`#2563EB`): Clase A / vector **a** / entrada principal / señal.
   - `--data-b` (`#D97706`): Clase B / vector **b** / umbral / destacado.
   - `--data-ok` (`#059669`): resultado / ángulo / convergencia / acierto.
   - `--data-err` (`#DC2626`): error / penalización / pérdida.
4. **Rigor editorial:** español técnico claro, directo y sin relleno promocional. Nada de `border-l-4` en tarjetas ni sombras exageradas.

---

## 3. Cambios de Datos (`src/data/concepts.ts`)

Ampliar la interfaz `ConceptDefinition` con campos opcionales para permitir migración incremental limpia sin romper TypeScript:

```ts
export interface WorkedExampleStep {
  label: string;        // Ej.: "1. Producto punto"
  latex?: string;       // Ej.: "{\\color{#2563EB}3}\\cdot{\\color{#D97706}4} + {\\color{#2563EB}4}\\cdot{\\color{#D97706}3} = 24"
  explanation: string;  // Frase corta en español llano
}

export interface WorkedExample {
  title: string;        // Ej.: "Comparar dos documentos o dos puntos 2D"
  setup: string;        // Datos iniciales concretos (3–5 números)
  steps: WorkedExampleStep[];
  result: string;       // Interpretación práctica del resultado final
}

export interface ConceptDefinition {
  // ...campos existentes sin cambios...
  deepDive?: string[];          // 2–4 párrafos cortos explicando el "por qué"
  workedExample?: WorkedExample; // Cálculo numérico vinculado por color
  commonMistakes?: string[];    // 2–3 confusiones frecuentes de principiantes
  visualTakeaway?: string;      // 1 frase memorable para retener el concepto
  prerequisites?: string[];     // IDs de otros conceptos del léxico (navegación cruzada)
}
```

### Organización recomendada de archivos
Si `src/data/concepts.ts` crece demasiado al redactar los 24 contenidos profundos, dividir de forma limpia en:
- `src/data/concepts.ts` — tipos, `CONCEPT_FAMILIES`, definición base y helpers (`getConceptById`, `getFamilyById`).
- `src/data/concepts-deep-dive.ts` — mapa tipado `Record<string, Partial<ConceptDefinition>>` con `deepDive`, `workedExample`, `commonMistakes`, `visualTakeaway` y `prerequisites`, fusionado en `getConceptById` o al exportar `CONCEPTS`.

---

## 4. Cambios de Interfaz (`src/components/concepts/ConceptDrawer.tsx`)

1. **Selector segmentado en la cabecera del contenido del drawer:**
   - Pestañas `Resumen` | `A fondo` (estilo pill sobrio sobre `bg-subtle`, siguiendo la regla de radios anidados de `AGENTS.md`).
   - Reiniciar la pestaña a `Resumen` cada vez que cambia `activeConceptId`.
   - Soportar navegación por teclado (`ArrowLeft`/`ArrowRight` o botones estándar con `aria-selected` y `role="tablist"`).
2. **Contenido de la pestaña `A fondo`:**
   - **¿Por qué existe este concepto?** (`deepDive` en párrafos de lectura cómoda `leading-relaxed text-pretty`).
   - **Cálculo con números reales** (`workedExample`):
     - Caja `rounded-xl border border-line bg-canvas p-4 space-y-3`.
     - Cada paso muestra `label`, fórmula `MathFormula` coloreada con `display` (si aplica) y explicación en lenguaje llano.
     - Recuadro final resaltado con `border-data-ok/30 bg-data-ok/8` para la interpretación del resultado.
   - **Errores frecuentes** (`commonMistakes`): lista clara con borde `border-data-err/25 bg-data-err/5` explicando *qué NO creer*.
   - **Para recordarlo en una frase** (`visualTakeaway`): bloque editorial en `font-editorial` sutil.
   - **Conceptos previos relacionados** (`prerequisites`): botones/chips que llaman a `openConcept(id)` para saltar sin salir del drawer (opcional: pila simple "← Volver" si se navega de un concepto a otro).
3. **Acceso directo desde `/conceptos`:**
   - En `ConceptCard` (`src/app/conceptos/page.tsx`), cambiar la etiqueta `"Ver explicación completa"` únicamente si se desea indicar que ya incluye guía profunda, o mantenerla igual y añadir un badge discreto si aporta valor.
4. **Enlace hacia el tema/caso:** mantener la sección `"¿Dónde aparece?"` en el pie de ambas pestañas para conectar con laboratorios (y en Fase 5 con casos reales).

---

## 5. Alcance de Contenido — Los 24 Conceptos por Familia

Redacción en 5 tandas lógicas (una familia por commit o bloque revisable):

| Tanda | Familia | Conceptos incluidos | Prioridad de ejemplo numérico coloreado |
| :--- | :--- | :--- | :--- |
| 1 | **Datos y Geometría** (7) | `dato-feature`, `vector-espacio`, `distancia-euclidiana`, `distancia-manhattan`, `similitud-coseno`, `normalizacion`, `outlier` | Distancias L1 vs L2 con `[1,1]` y `[4,5]`; coseno con `[3,4]` y `[4,3]`; Z-score con edades `[20, 30, 40]`. |
| 2 | **Cálculo y Optimización** (5) | `derivada-pendiente`, `gradiente`, `learning-rate`, `funcion-perdida`, `minimo-local-global` | Un paso de descenso $\theta_{t+1} = \theta_t - \alpha \nabla L$; cálculo manual de MSE vs MAE con 1 outlier. |
| 3 | **Mecánica de Aprendizaje** (6) | `parametro-hiperparametro`, `train-val-test`, `overfitting-underfitting`, `sesgo-varianza`, `frontera-decision`, `regularizacion` | Penalización L1 vs L2 comparando pesos `[0.5, 0.5]` vs `[1.0, 0.0]`. |
| 4 | **Probabilidad y Estadística** (3) | `distribucion-normal`, `varianza-desviacion`, `entropia-gini` | Varianza/desviación de 4 datos; Gini y Entropía de un nodo con 3 azules y 1 ámbar. |
| 5 | **Métricas de Evaluación** (3) | `matriz-confusion`, `precision-recall-f1`, `roc-auc` | Caso desbalanceado (990 sanos / 10 enfermos) mostrando por qué 99% de *accuracy* puede engañar. |

---

## 6. Criterios de Aceptación y Verificación

- [ ] Los 24 conceptos cuentan con `deepDive`, `workedExample`, `commonMistakes` y `visualTakeaway`.
- [ ] Todos los cálculos numéricos del `workedExample` fueron verificados manualmente (exactitud aritmética).
- [ ] Los colores en KaTeX (`\color{#2563EB}`, `\color{#D97706}`, `\color{#059669}`, `\color{#DC2626}`) coinciden con los gráficos y micro-widgets.
- [ ] Abrir `ConceptDrawer` desde un laboratorio (`/tema/knn`) y cambiar entre `Resumen` y `A fondo` **no** reinicia los datos ni hiperparámetros del laboratorio.
- [ ] Navegación entre `prerequisites` dentro del drawer funciona y mantiene cierre limpio con `Esc`.
- [ ] En móvil (`360px`) las fórmulas KaTeX tienen `overflow-x-auto` sin provocar scroll horizontal en el drawer.
- [ ] Verificación técnica:
  ```bash
  npx tsc --noEmit && npm run lint && npm run build
  ```

---

## 7. Commits Atómicos Sugeridos

1. `feat(concepts): añade esquema y pestaña A fondo en ConceptDrawer`
2. `feat(concepts): redacta guías A fondo de Datos y Geometría y Optimización`
3. `feat(concepts): redacta guías A fondo de Aprendizaje, Probabilidad y Métricas`
