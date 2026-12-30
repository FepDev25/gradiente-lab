import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ProgressStoreState {
  completedSlugs: string[];
  activePathId: string | null;
  toggleCompleted: (slug: string) => void;
  setActivePathId: (pathId: string | null) => void;
  resetProgress: () => void;
}

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set) => ({
      completedSlugs: [],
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
      setActivePathId: (pathId) => set({ activePathId: pathId }),
      resetProgress: () => set({ completedSlugs: [], activePathId: null }),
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
