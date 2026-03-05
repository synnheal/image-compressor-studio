import { create } from "zustand";

type CompareMode = "slider" | "side-by-side";

interface UIState {
  compareMode: CompareMode;
  activeImageId: string | null;
  showExportDialog: boolean;

  setCompareMode: (mode: CompareMode) => void;
  setActiveImageId: (id: string | null) => void;
  setShowExportDialog: (show: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  compareMode: "slider",
  activeImageId: null,
  showExportDialog: false,

  setCompareMode: (compareMode) => set({ compareMode }),
  setActiveImageId: (activeImageId) => set({ activeImageId }),
  setShowExportDialog: (showExportDialog) => set({ showExportDialog }),
}));
