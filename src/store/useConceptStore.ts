import { create } from "zustand";

interface ConceptStoreState {
  activeConceptId: string | null;
  history: string[];
  openConcept: (id: string) => void;
  navigateToConcept: (id: string) => void;
  goBack: () => void;
  closeConcept: () => void;
}

export const useConceptStore = create<ConceptStoreState>((set) => ({
  activeConceptId: null,
  history: [],
  openConcept: (id) => set({ activeConceptId: id, history: [] }),
  navigateToConcept: (id) =>
    set((state) => {
      if (!state.activeConceptId || state.activeConceptId === id) {
        return { activeConceptId: id };
      }
      return {
        activeConceptId: id,
        history: [...state.history, state.activeConceptId],
      };
    }),
  goBack: () =>
    set((state) => {
      if (state.history.length === 0) return state;
      const nextHistory = state.history.slice(0, -1);
      const prevId = state.history[state.history.length - 1];
      return { activeConceptId: prevId, history: nextHistory };
    }),
  closeConcept: () => set({ activeConceptId: null, history: [] }),
}));
