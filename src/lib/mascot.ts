export type OctopusPose =
  | "front"
  | "side"
  | "pointing"
  | "thinking"
  | "eureka"
  | "celebrate"
  | "search";

export type OctopusProp =
  | "none"
  | "hill"
  | "pencil"
  | "tree"
  | "classifier"
  | "forest"
  | "magnifier"
  | "neurons"
  | "layers"
  | "trophy"
  | "referee";

const TOPIC_PROP_OVERRIDES: Record<string, OctopusProp> = {
  "arboles-decision": "tree",
  "regresion-arboles": "tree",
};

const MODULE_PROP_MAP: Record<string, OctopusProp> = {
  fundamentos: "hill",
  regresion: "pencil",
  clasificacion: "classifier",
  ensembles: "forest",
  "no-supervisado": "magnifier",
  "redes-neuronales": "neurons",
  "deep-learning": "layers",
  "refuerzo-series": "trophy",
};

export function getMascotPropForTopic(
  slug: string,
  moduleId: string
): OctopusProp {
  return TOPIC_PROP_OVERRIDES[slug] ?? MODULE_PROP_MAP[moduleId] ?? "none";
}

export const MASCOT_PROP_LABELS: Record<OctopusProp, string> = {
  none: "Sin objeto",
  hill: "Fundamentos · Colina de gradiente",
  pencil: "Regresión · Lápiz y curva",
  tree: "Árboles de Decisión · Árbol literal",
  classifier: "Clasificación · Banderín separador",
  forest: "Ensembles · Bosquecito",
  magnifier: "No Supervisado · Lupa y grupos",
  neurons: "Redes Neuronales · Bombillas y sinapsis",
  layers: "Deep Learning · Capas apiladas",
  trophy: "Refuerzo y Series · Ola y trofeo",
  referee: "Modo Versus · Banderín de árbitro",
};
