/**
 * Auto-layout utility for architecture graphs (Milestone 8).
 *
 * Uses a simple layered/DAG layout algorithm without external dependencies.
 * Assigns node positions from a graph definition (nodes + edges without x/y).
 * Produces zero overlapping nodes for typical architecture templates.
 */

interface LayoutNode {
  id: string;
  width?: number;
  height?: number;
}

interface LayoutEdge {
  from: string;
  to: string;
}

interface PositionedNode {
  id: string;
  x: number;
  y: number;
}

const DEFAULT_NODE_WIDTH = 180;
const DEFAULT_NODE_HEIGHT = 80;
const HORIZONTAL_SPACING = 60;
const VERTICAL_SPACING = 100;

/**
 * Assign layers to nodes using longest-path from sources (nodes with no incoming edges).
 */
function assignLayers(nodes: LayoutNode[], edges: LayoutEdge[]): Map<string, number> {
  const incoming = new Map<string, Set<string>>();
  const outgoing = new Map<string, Set<string>>();

  for (const n of nodes) {
    incoming.set(n.id, new Set());
    outgoing.set(n.id, new Set());
  }
  for (const e of edges) {
    incoming.get(e.to)?.add(e.from);
    outgoing.get(e.from)?.add(e.to);
  }

  // Find sources (no incoming edges)
  const sources = nodes.filter((n) => (incoming.get(n.id)?.size ?? 0) === 0);
  if (sources.length === 0 && nodes.length > 0) {
    // If no natural sources (cycle), pick the first node
    sources.push(nodes[0]);
  }

  // BFS to assign layers via longest path
  const layers = new Map<string, number>();
  const queue: { id: string; layer: number }[] = sources.map((s) => ({ id: s.id, layer: 0 }));

  while (queue.length > 0) {
    const { id, layer } = queue.shift()!;
    const currentLayer = layers.get(id) ?? -1;
    if (layer > currentLayer) {
      layers.set(id, layer);
    }
    for (const next of outgoing.get(id) ?? []) {
      const nextLayer = layers.get(next) ?? -1;
      if (layer + 1 > nextLayer) {
        queue.push({ id: next, layer: layer + 1 });
      }
    }
  }

  // Assign any unvisited nodes to layer 0
  for (const n of nodes) {
    if (!layers.has(n.id)) {
      layers.set(n.id, 0);
    }
  }

  return layers;
}

/**
 * Run a simple layered layout on the given graph.
 * Returns positioned nodes with x, y coordinates.
 */
export function autoLayout(
  nodes: LayoutNode[],
  edges: LayoutEdge[],
  options?: {
    nodeWidth?: number;
    nodeHeight?: number;
    horizontalSpacing?: number;
    verticalSpacing?: number;
    direction?: 'TB' | 'LR';
  }
): PositionedNode[] {
  const nodeWidth = options?.nodeWidth ?? DEFAULT_NODE_WIDTH;
  const nodeHeight = options?.nodeHeight ?? DEFAULT_NODE_HEIGHT;
  const hSpacing = options?.horizontalSpacing ?? HORIZONTAL_SPACING;
  const vSpacing = options?.verticalSpacing ?? VERTICAL_SPACING;
  const direction = options?.direction ?? 'TB';

  if (nodes.length === 0) return [];

  const layers = assignLayers(nodes, edges);

  // Group nodes by layer
  const layerGroups = new Map<number, string[]>();
  for (const [nodeId, layer] of layers) {
    if (!layerGroups.has(layer)) layerGroups.set(layer, []);
    layerGroups.get(layer)!.push(nodeId);
  }

  // Sort layers
  const sortedLayers = [...layerGroups.keys()].sort((a, b) => a - b);

  // Find max layer width for centering
  const maxNodesInLayer = Math.max(...sortedLayers.map((l) => layerGroups.get(l)!.length));

  // Position nodes
  const positions: PositionedNode[] = [];
  const startX = 100;
  const startY = 80;

  for (const layerIdx of sortedLayers) {
    const layerNodes = layerGroups.get(layerIdx)!;
    const layerWidth = layerNodes.length * nodeWidth + (layerNodes.length - 1) * hSpacing;
    const maxWidth = maxNodesInLayer * nodeWidth + (maxNodesInLayer - 1) * hSpacing;
    const offsetX = (maxWidth - layerWidth) / 2;

    for (let i = 0; i < layerNodes.length; i++) {
      if (direction === 'TB') {
        positions.push({
          id: layerNodes[i],
          x: startX + offsetX + i * (nodeWidth + hSpacing),
          y: startY + layerIdx * (nodeHeight + vSpacing),
        });
      } else {
        positions.push({
          id: layerNodes[i],
          x: startX + layerIdx * (nodeWidth + hSpacing),
          y: startY + offsetX + i * (nodeHeight + vSpacing),
        });
      }
    }
  }

  return positions;
}

/**
 * Apply auto-layout positions to a graph and return the positioned nodes.
 * This separates the graph model from layout data per Milestone 7.
 */
export function layoutGraph<T extends { id: string }>(
  nodes: T[],
  edges: { from: string; to: string }[],
  options?: Parameters<typeof autoLayout>[2]
): (T & { position: { x: number; y: number } })[] {
  const positions = autoLayout(
    nodes.map((n) => ({ id: n.id })),
    edges,
    options
  );

  const posMap = new Map(positions.map((p) => [p.id, { x: p.x, y: p.y }]));

  return nodes.map((n) => ({
    ...n,
    position: posMap.get(n.id) || { x: 100, y: 100 },
  }));
}
