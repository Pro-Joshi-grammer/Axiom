import { create } from 'zustand';

export type ActivePanel = 'ai' | 'inspector' | null;

interface WorkspaceLayoutState {
  activePanel: ActivePanel;
  selectedNodeId: string | null;
  leftNavExpandedCategory: string | null;
  isLocked: boolean;

  // Milestone 2 — Panel state machine actions
  selectNode: (nodeId: string) => void;
  deselectNode: () => void;
  openAiAssistant: () => void;
  closeAiAssistant: () => void;
  setLeftNavCategory: (category: string | null) => void;
  toggleLock: () => void;
}

// Restore panel state from session (but not inspector pointing at a stale node)
function restorePanel(): ActivePanel {
  try {
    const stored = sessionStorage.getItem('workspace_activePanel');
    if (stored === 'ai') return 'ai';
    // Don't restore 'inspector' — we can't guarantee the selectedNodeId still exists
  } catch { /* sessionStorage may be unavailable */ }
  return null;
}

function persistPanel(panel: ActivePanel) {
  try {
    if (panel) {
      sessionStorage.setItem('workspace_activePanel', panel);
    } else {
      sessionStorage.removeItem('workspace_activePanel');
    }
  } catch { /* noop */ }
}

export const useWorkspaceLayout = create<WorkspaceLayoutState>((set) => ({
  activePanel: restorePanel(),
  selectedNodeId: null,
  leftNavExpandedCategory: null,
  isLocked: false,

  // Selecting a node always opens the inspector, regardless of prior state
  selectNode: (nodeId: string) => {
    set({ selectedNodeId: nodeId, activePanel: 'inspector' });
    persistPanel('inspector');
  },

  // Deselecting closes everything — canvas background click or Escape
  deselectNode: () => {
    set({ selectedNodeId: null, activePanel: null });
    persistPanel(null);
  },

  // Opening AI: if a node is selected, deselect it first, then open AI
  openAiAssistant: () => {
    set({ selectedNodeId: null, activePanel: 'ai' });
    persistPanel('ai');
  },

  // Closing AI returns to no panel
  closeAiAssistant: () => {
    set({ activePanel: null });
    persistPanel(null);
  },

  setLeftNavCategory: (category: string | null) => {
    set({ leftNavExpandedCategory: category });
  },

  toggleLock: () => {
    set((state) => ({ isLocked: !state.isLocked }));
  },
}));
