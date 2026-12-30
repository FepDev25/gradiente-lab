export type SurfaceId = "bowl" | "double-valley" | "rosenbrock" | "saddle";
export type OptimizerId = "sgd" | "momentum" | "rmsprop" | "adam";

export interface SurfaceDef {
  id: SurfaceId;
  label: string;
  description: string;
  defaultStart: { x: number; y: number };
  globalMin: { x: number; y: number };
  maxContour: number;
  fn: (x: number, y: number) => number;
  grad: (x: number, y: number) => { gx: number; gy: number };
}

export interface OptimizerMeta {
  id: OptimizerId;
  label: string;
  color: string;
  shortDesc: string;
}

export interface OptimizerState {
  id: OptimizerId;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mx: number;
  my: number;
  sx: number;
  sy: number;
  step: number;
  path: Array<{ x: number; y: number }>;
  losses: number[];
  diverged: boolean;
}

export const DOMAIN_LIMIT = 2.2;

export const OPTIMIZER_LIST: OptimizerMeta[] = [
  {
    id: "sgd",
    label: "SGD",
    color: "#2563EB",
    shortDesc: "Paso directo contra el gradiente actual.",
  },
  {
    id: "momentum",
    label: "Momentum",
    color: "#D97706",
    shortDesc: "Acumula inercia para cruzar mesetas y frenar zig-zag.",
  },
  {
    id: "rmsprop",
    label: "RMSProp",
    color: "#059669",
    shortDesc: "Divide cada eje por la magnitud reciente de su gradiente.",
  },
  {
    id: "adam",
    label: "Adam",
    color: "#111827",
    shortDesc: "Combina momento e inv. de varianza con corrección de sesgo.",
  },
];

export const SURFACES: Record<SurfaceId, SurfaceDef> = {
  bowl: {
    id: "bowl",
    label: "Valle elíptico",
    description: "Mal condicionado: pronunciado en Y y suave en X.",
    defaultStart: { x: -1.85, y: 1.25 },
    globalMin: { x: 0, y: 0 },
    maxContour: 6.5,
    fn: (x, y) => 0.16 * x * x + 1.85 * y * y,
    grad: (x, y) => ({ gx: 0.32 * x, gy: 3.7 * y }),
  },
  "double-valley": {
    id: "double-valley",
    label: "Doble valle",
    description: "Un mínimo local poco profundo y un mínimo global más hondo.",
    defaultStart: { x: -1.8, y: 0.85 },
    globalMin: { x: 1.05, y: 0 },
    maxContour: 5.5,
    fn: (x, y) =>
      0.28 * (x * x - 1.25) ** 2 - 0.36 * x + 0.85 * y * y + 0.72,
    grad: (x, y) => ({
      gx: 1.12 * x * (x * x - 1.25) - 0.36,
      gy: 1.7 * y,
    }),
  },
  rosenbrock: {
    id: "rosenbrock",
    label: "Rosenbrock",
    description: "Valle curvo estrecho que termina en (1, 1).",
    defaultStart: { x: -1.5, y: 1.65 },
    globalMin: { x: 1, y: 1 },
    maxContour: 9.0,
    fn: (x, y) => 0.12 * (1 - x) ** 2 + 0.85 * (y - x * x) ** 2,
    grad: (x, y) => ({
      gx: -0.24 * (1 - x) - 3.4 * x * (y - x * x),
      gy: 1.7 * (y - x * x),
    }),
  },
  saddle: {
    id: "saddle",
    label: "Punto de silla",
    description: "Baja en Y pero sube en X alrededor del origen.",
    defaultStart: { x: -1.45, y: 0.18 },
    globalMin: { x: 0, y: 1.44 },
    maxContour: 4.5,
    fn: (x, y) => 0.55 * x * x - 0.52 * y * y + 0.12 * (x ** 4 + y ** 4) + 1.05,
    grad: (x, y) => ({
      gx: 1.1 * x + 0.48 * x ** 3,
      gy: -1.04 * y + 0.48 * y ** 3,
    }),
  },
};

export const SURFACE_LIST: SurfaceDef[] = [
  SURFACES.bowl,
  SURFACES["double-valley"],
  SURFACES.rosenbrock,
  SURFACES.saddle,
];

export function initOptimizerState(
  id: OptimizerId,
  startX: number,
  startY: number,
  surface: SurfaceDef
): OptimizerState {
  const initialLoss = surface.fn(startX, startY);
  return {
    id,
    x: startX,
    y: startY,
    vx: 0,
    vy: 0,
    mx: 0,
    my: 0,
    sx: 0,
    sy: 0,
    step: 0,
    path: [{ x: startX, y: startY }],
    losses: [initialLoss],
    diverged: false,
  };
}

export function stepOptimizer(
  state: OptimizerState,
  surface: SurfaceDef,
  lr: number,
  momentum: number
): OptimizerState {
  if (state.diverged) return state;

  const { gx, gy } = surface.grad(state.x, state.y);
  const t = state.step + 1;
  let nx = state.x;
  let ny = state.y;
  let vx = state.vx;
  let vy = state.vy;
  let mx = state.mx;
  let my = state.my;
  let sx = state.sx;
  let sy = state.sy;

  const eps = 1e-8;
  const beta2 = 0.99;

  if (state.id === "sgd") {
    nx = state.x - lr * gx;
    ny = state.y - lr * gy;
  } else if (state.id === "momentum") {
    vx = momentum * vx - lr * gx;
    vy = momentum * vy - lr * gy;
    nx = state.x + vx;
    ny = state.y + vy;
  } else if (state.id === "rmsprop") {
    const decay = 0.9;
    sx = decay * sx + (1 - decay) * gx * gx;
    sy = decay * sy + (1 - decay) * gy * gy;
    nx = state.x - (lr * gx) / (Math.sqrt(sx) + eps);
    ny = state.y - (lr * gy) / (Math.sqrt(sy) + eps);
  } else {
    // Adam
    const b1 = Math.max(0.5, Math.min(0.95, momentum));
    mx = b1 * mx + (1 - b1) * gx;
    my = b1 * my + (1 - b1) * gy;
    sx = beta2 * sx + (1 - beta2) * gx * gx;
    sy = beta2 * sy + (1 - beta2) * gy * gy;
    const mxHat = mx / (1 - b1 ** t);
    const myHat = my / (1 - b1 ** t);
    const sxHat = sx / (1 - beta2 ** t);
    const syHat = sy / (1 - beta2 ** t);
    nx = state.x - (lr * mxHat) / (Math.sqrt(sxHat) + eps);
    ny = state.y - (lr * myHat) / (Math.sqrt(syHat) + eps);
  }

  const diverged =
    !Number.isFinite(nx) ||
    !Number.isFinite(ny) ||
    Math.abs(nx) > 12 ||
    Math.abs(ny) > 12;

  const clampedX = Math.max(-DOMAIN_LIMIT * 1.15, Math.min(DOMAIN_LIMIT * 1.15, nx));
  const clampedY = Math.max(-DOMAIN_LIMIT * 1.15, Math.min(DOMAIN_LIMIT * 1.15, ny));
  const nextLoss = diverged ? state.losses[state.losses.length - 1] : surface.fn(nx, ny);

  return {
    id: state.id,
    x: clampedX,
    y: clampedY,
    vx,
    vy,
    mx,
    my,
    sx,
    sy,
    step: t,
    path: diverged ? state.path : [...state.path, { x: clampedX, y: clampedY }],
    losses: diverged ? state.losses : [...state.losses, nextLoss],
    diverged,
  };
}
