import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface LastVisitedItem {
  type: "lab" | "case";
  slug: string;
  title: string;
  timestamp: number;
}

interface ProgressStoreState {
  completedSlugs: string[];
  completedCases: string[];
  completedCaseChallenges: Record<string, string[]>;
  exploredConcepts: string[];
  lastVisited: LastVisitedItem | null;
  activePathId: string | null;
  toggleCompleted: (slug: string) => void;
  toggleCompletedCase: (slug: string) => void;
  markCaseChallengeCompleted: (caseSlug: string, challengeId: string) => void;
  markConceptExplored: (conceptId: string) => void;
  recordLastVisited: (item: Omit<LastVisitedItem, "timestamp">) => void;
  importProgress: (raw: unknown) => { ok: boolean; error?: string };
  resetPathProgress: (topicSlugs: string[]) => void;
  setActivePathId: (pathId: string | null) => void;
  resetProgress: () => void;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(value.filter((item): item is string => typeof item === "string"))
  );
}

function asChallengeRecord(value: unknown): Record<string, string[]> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, string[]> = {};
  for (const [key, arr] of Object.entries(value as Record<string, unknown>)) {
    const clean = asStringArray(arr);
    if (clean.length > 0) result[key] = clean;
  }
  return result;
}

function asLastVisited(value: unknown): LastVisitedItem | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const obj = value as Record<string, unknown>;
  if (
    (obj.type !== "lab" && obj.type !== "case") ||
    typeof obj.slug !== "string" ||
    typeof obj.title !== "string"
  ) {
    return null;
  }
  return {
    type: obj.type,
    slug: obj.slug,
    title: obj.title,
    timestamp: typeof obj.timestamp === "number" ? obj.timestamp : Date.now(),
  };
}

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set) => ({
      completedSlugs: [],
      completedCases: [],
      completedCaseChallenges: {},
      exploredConcepts: [],
      lastVisited: null,
      activePathId: null,
      toggleCompleted: (slug) =>
        set((state) => {
          const exists = state.completedSlugs.includes(slug);
          return {
            completedSlugs: exists
              ? state.completedSlugs.filter((item) => item !== slug)
              : [...state.completedSlugs, slug],
          };
        }),
      toggleCompletedCase: (slug) =>
        set((state) => {
          const exists = state.completedCases.includes(slug);
          return {
            completedCases: exists
              ? state.completedCases.filter((item) => item !== slug)
              : [...state.completedCases, slug],
          };
        }),
      markCaseChallengeCompleted: (caseSlug, challengeId) =>
        set((state) => {
          const current = state.completedCaseChallenges[caseSlug] ?? [];
          if (current.includes(challengeId)) return state;
          return {
            completedCaseChallenges: {
              ...state.completedCaseChallenges,
              [caseSlug]: [...current, challengeId],
            },
          };
        }),
      markConceptExplored: (conceptId) =>
        set((state) => {
          if (state.exploredConcepts.includes(conceptId)) return state;
          return {
            exploredConcepts: [...state.exploredConcepts, conceptId],
          };
        }),
      recordLastVisited: (item) =>
        set((state) => {
          const now = Date.now();
          if (
            state.lastVisited &&
            state.lastVisited.type === item.type &&
            state.lastVisited.slug === item.slug &&
            now - state.lastVisited.timestamp < 60_000
          ) {
            return state;
          }
          return {
            lastVisited: { ...item, timestamp: now },
          };
        }),
      importProgress: (raw) => {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
          return { ok: false, error: "El archivo JSON no contiene un objeto válido." };
        }
        const obj = raw as Record<string, unknown>;
        const stateObj =
          obj.state && typeof obj.state === "object" && !Array.isArray(obj.state)
            ? (obj.state as Record<string, unknown>)
            : obj;

        set({
          completedSlugs: asStringArray(stateObj.completedSlugs),
          completedCases: asStringArray(stateObj.completedCases),
          completedCaseChallenges: asChallengeRecord(
            stateObj.completedCaseChallenges
          ),
          exploredConcepts: asStringArray(stateObj.exploredConcepts),
          lastVisited: asLastVisited(stateObj.lastVisited),
          activePathId:
            typeof stateObj.activePathId === "string"
              ? stateObj.activePathId
              : null,
        });
        return { ok: true };
      },
      resetPathProgress: (topicSlugs) =>
        set((state) => {
          const toRemove = new Set(topicSlugs);
          return {
            completedSlugs: state.completedSlugs.filter((s) => !toRemove.has(s)),
          };
        }),
      setActivePathId: (pathId) => set({ activePathId: pathId }),
      resetProgress: () =>
        set({
          completedSlugs: [],
          completedCases: [],
          completedCaseChallenges: {},
          exploredConcepts: [],
          lastVisited: null,
          activePathId: null,
        }),
    }),
    {
      name: "gradiente-lab-progress-v1",
    }
  )
);

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function useHasHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot
  );
}
