import { create } from 'zustand';
import { applyNodeChanges, applyEdgeChanges, addEdge } from '@xyflow/react';
import type { Connection, Node, Edge, XYPosition } from '@xyflow/react';
import type { GraphNode, GraphEdge, Category, Provider, Tier } from './api';
import { autoLayout } from './utils/autoLayout';

export type RFNodeData = {
  label: string;
  category: Category;
  provider: Provider;
  tier: Tier;
  region?: string;
  monthlyCost?: number;
  serviceName?: string;
  config?: Record<string, any>;
  notes?: string;
};

export type CustomNode = Node<RFNodeData>;
export type CustomEdge = Edge;

interface GraphState {
  nodes: CustomNode[];
  edges: CustomEdge[];
  history: { nodes: CustomNode[]; edges: CustomEdge[] }[];
  historyIndex: number;
  selectedNodeId: string | null;
  contextMenuNodeId: string | null;
  contextMenuPosition: XYPosition | null;

  onNodesChange: (changes: any) => void;
  onEdgesChange: (changes: any) => void;
  onConnect: (conn: Connection) => void;
  addNode: (node: CustomNode) => void;
  removeNode: (id: string) => void;
  updateNodeData: (id: string, data: Partial<RFNodeData>) => void;
  updateMultipleNodesData: (updates: { id: string; data: Partial<RFNodeData> }[]) => void;
  setSelectedNodeId: (id: string | null) => void;
  setContextMenu: (nodeId: string | null, position: XYPosition | null) => void;
  undo: () => void;
  redo: () => void;
  loadFromGraph: (graph: { nodes: GraphNode[]; edges: GraphEdge[] }) => void;
  toGraph: () => { nodes: GraphNode[]; edges: GraphEdge[] };
  clearCanvas: () => void;
}

let nextId = 1;
export function genId() {
  return `node-${nextId++}`;
}

// ponytail: deep clone so history snapshots are independent
function cloneState(nodes: CustomNode[], edges: CustomEdge[]) {
  return JSON.parse(JSON.stringify({ nodes, edges }));
}

function pushHistory(
  history: { nodes: CustomNode[]; edges: CustomEdge[] }[],
  index: number,
  nodes: CustomNode[],
  edges: CustomEdge[]
): { history: typeof history; index: number } {
  // Truncate any redo states when user makes a new change
  const newHistory = history.slice(0, index + 1);
  newHistory.push(cloneState(nodes, edges));
  // Cap at 50 entries
  if (newHistory.length > 50) {
    newHistory.shift();
  }
  return { history: newHistory, index: newHistory.length - 1 };
}

const CATEGORY_BASE_MONTHLY: Record<string, number> = {
  compute: 30.0,
  database: 45.0,
  storage: 15.0,
  serverless: 10.0,
  cdn: 20.0,
  load_balancer: 22.0,
  security: 15.0,
  monitoring: 5.0,
  networking: 12.0,
};

const TIER_MULTIPLIER: Record<string, number> = {
  small: 0.5,
  medium: 1.0,
  large: 3.5,
};

export function calculateNodePriceOptimistic(nodeData: RFNodeData): number {
  const category = nodeData.category || 'compute';
  const tier = nodeData.tier || 'medium';
  let baseMonthly = CATEGORY_BASE_MONTHLY[category] || 25.0;
  let monthlyCost = baseMonthly * (TIER_MULTIPLIER[tier] || 1.0);
  
  if (nodeData.config) {
    if (nodeData.config.multiAz || nodeData.config.multiAZ) {
      monthlyCost *= 1.8;
    }
    if (nodeData.config.ram) {
      monthlyCost += parseFloat(nodeData.config.ram) * 4.0;
    }
    if (nodeData.config.storage) {
      monthlyCost += parseFloat(nodeData.config.storage) * 0.1;
    }
  }
  return monthlyCost;
}

export const useGraphStore = create<GraphState>((set, get) => ({
  nodes: [],
  edges: [],
  history: [cloneState([], [])], // initial empty state at index 0
  historyIndex: 0,
  selectedNodeId: null,
  contextMenuNodeId: null,
  contextMenuPosition: null,

  onNodesChange: (changes) => {
    const state = get();
    const newNodes = applyNodeChanges(changes, state.nodes) as CustomNode[];
    // ponytail: skip history for selection-only changes (they fire constantly)
    const hasRealChange = changes.some((c: any) =>
      c.type === 'position' || c.type === 'dimensions' || c.type === 'remove'
    );
    if (hasRealChange) {
      const { history, index } = pushHistory(state.history, state.historyIndex, newNodes, state.edges);
      set({ nodes: newNodes, history, historyIndex: index });
    } else {
      set({ nodes: newNodes });
    }
  },

  onEdgesChange: (changes) => {
    const state = get();
    const newEdges = applyEdgeChanges(changes, state.edges) as CustomEdge[];
    const hasRealChange = changes.some((c: any) => c.type === 'remove');
    if (hasRealChange) {
      const { history, index } = pushHistory(state.history, state.historyIndex, state.nodes, newEdges);
      set({ edges: newEdges, history, historyIndex: index });
    } else {
      set({ edges: newEdges });
    }
  },

  onConnect: (conn) => {
    const state = get();
    const newEdges = addEdge(conn, state.edges) as CustomEdge[];
    const { history, index } = pushHistory(state.history, state.historyIndex, state.nodes, newEdges);
    set({ edges: newEdges, history, historyIndex: index });
  },

  addNode: (node) => {
    const state = get();
    // Compute optimistic cost on creation
    const newNodes = [...state.nodes, {
      ...node,
      data: {
        ...node.data,
        monthlyCost: calculateNodePriceOptimistic(node.data)
      }
    }];
    const { history, index } = pushHistory(state.history, state.historyIndex, newNodes, state.edges);
    set({ nodes: newNodes, history, historyIndex: index });
  },

  removeNode: (id) => {
    const state = get();
    const newNodes = state.nodes.filter((n) => n.id !== id);
    const newEdges = state.edges.filter((e) => e.source !== id && e.target !== id);
    const { history, index } = pushHistory(state.history, state.historyIndex, newNodes, newEdges);
    set({
      nodes: newNodes,
      edges: newEdges,
      history,
      historyIndex: index,
      selectedNodeId: state.selectedNodeId === id ? null : state.selectedNodeId,
      contextMenuNodeId: state.contextMenuNodeId === id ? null : state.contextMenuNodeId,
    });
  },

  updateNodeData: (id, data) => {
    const state = get();
    const node = state.nodes.find((n) => n.id === id);
    if (!node) return;
    const newData = { ...node.data, ...data };
    
    // Check if property affects pricing, and calculate optimistically
    const hasChanged = Object.keys(data).some((k) => (node.data as any)[k] !== (data as any)[k]);
    if (!hasChanged) return;
    
    const priceFields = ['provider', 'category', 'tier', 'region', 'serviceName', 'config'];
    const hasPriceFieldChanged = Object.keys(data).some((k) => priceFields.includes(k));
    if (hasPriceFieldChanged) {
      newData.monthlyCost = calculateNodePriceOptimistic(newData);
    }

    const newNodes = state.nodes.map((n) =>
      n.id === id ? { ...n, data: newData } : n
    );
    const { history, index } = pushHistory(state.history, state.historyIndex, newNodes, state.edges);
    set({ nodes: newNodes, history, historyIndex: index });
  },

  updateMultipleNodesData: (updates) => {
    const state = get();
    let changed = false;
    const newNodes = state.nodes.map((n) => {
      const upd = updates.find((u) => u.id === n.id);
      if (!upd) return n;
      changed = true;
      return { ...n, data: { ...n.data, ...upd.data } };
    });
    if (!changed) return;
    set({ nodes: newNodes });
  },

  setSelectedNodeId: (id) => set({ selectedNodeId: id }),

  setContextMenu: (nodeId, position) => set({ contextMenuNodeId: nodeId, contextMenuPosition: position }),

  undo: () => {
    const state = get();
    if (state.historyIndex > 0) {
      const idx = state.historyIndex - 1;
      const snapshot = state.history[idx];
      set({
        nodes: JSON.parse(JSON.stringify(snapshot.nodes)),
        edges: JSON.parse(JSON.stringify(snapshot.edges)),
        historyIndex: idx,
      });
    }
  },

  redo: () => {
    const state = get();
    if (state.historyIndex < state.history.length - 1) {
      const idx = state.historyIndex + 1;
      const snapshot = state.history[idx];
      set({
        nodes: JSON.parse(JSON.stringify(snapshot.nodes)),
        edges: JSON.parse(JSON.stringify(snapshot.edges)),
        historyIndex: idx,
      });
    }
  },

  loadFromGraph: (graph) => {
    const state = get();
    // Milestone 8: Use auto-layout for positioning instead of grid
    const positions = autoLayout(
      graph.nodes.map((n) => ({ id: n.id })),
      graph.edges,
      { nodeWidth: 200, nodeHeight: 80, horizontalSpacing: 60, verticalSpacing: 100 }
    );
    const posMap = new Map<string, { x: number; y: number }>(positions.map((p) => [p.id, { x: p.x, y: p.y }]));

    const nodes: CustomNode[] = graph.nodes.map((n) => {
      const pos = posMap.get(n.id) || { x: 100, y: 100 };
      return {
        id: n.id,
        type: 'custom',
        position: { x: pos.x, y: pos.y },
        data: {
          label: n.label,
          category: n.category,
          provider: n.provider,
          tier: n.tier,
          region: n.region,
          serviceName: n.serviceName,
          config: n.config,
        },
      };
    });
    const edges: CustomEdge[] = graph.edges.map((e, i) => ({
      id: `edge-${i}`,
      source: e.from,
      target: e.to,
      animated: true,
    }));
    const { history, index } = pushHistory(state.history, state.historyIndex, nodes, edges);
    set({ nodes, edges, history, historyIndex: index });
  },

  toGraph: () => {
    const state = get();
    return {
      nodes: state.nodes.map((n) => ({
        id: n.id,
        category: n.data.category,
        provider: n.data.provider,
        tier: n.data.tier,
        label: n.data.label,
        region: n.data.region,
        serviceName: n.data.serviceName,
        config: n.data.config,
      })),
      edges: state.edges.map((e) => ({ from: e.source, to: e.target })),
    };
  },

  clearCanvas: () => {
    const state = get();
    const { history, index } = pushHistory(state.history, state.historyIndex, [], []);
    set({ nodes: [], edges: [], history, historyIndex: index, selectedNodeId: null, contextMenuNodeId: null });
  },
}));
