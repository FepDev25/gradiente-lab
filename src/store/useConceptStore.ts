import { create } from "zustand";

interface ConceptStoreState {
  activeConceptId: string | null;
  openConcept: (id: string) => void;
  closeConcept: () => void;
}

export const useConceptStore = create<ConceptStoreState>((set) => ({
  activeConceptId: null,
  openConcept: (id) => set({ activeConceptId: id }),
  closeConcept: () => set({ activeConceptId: null }),
}));
