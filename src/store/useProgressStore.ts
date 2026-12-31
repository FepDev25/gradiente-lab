import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProgressStoreState {
  completedSlugs: string[];
  completedCases: string[];
  completedCaseChallenges: Record<string, string[]>;
  activePathId: string | null;
  toggleCompleted: (slug: string) => void;
  toggleCompletedCase: (slug: string) => void;
  markCaseChallengeCompleted: (caseSlug: string, challengeId: string) => void;
  setActivePathId: (pathId: string | null) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set) => ({
      completedSlugs: [],
      completedCases: [],
      completedCaseChallenges: {},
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
      setActivePathId: (pathId) => set({ activePathId: pathId }),
      resetProgress: () =>
        set({
          completedSlugs: [],
          completedCases: [],
          completedCaseChallenges: {},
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
