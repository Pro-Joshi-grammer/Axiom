import { REGIONS } from '../registry/regions.js';

export const categories = [
  'compute',
  'database',
  'storage',
  'serverless',
  'cdn',
  'load_balancer',
  'security',
  'monitoring',
  'networking',
  'containers',
  'messaging',
  'analytics',
  'ai',
  'developer_tools',
  'identity'
] as const;

export const providers = ['aws', 'azure', 'gcp'] as const;
export const tiers = ['small', 'medium', 'large'] as const;

export type Node = {
  id: string;
  category: typeof categories[number];
  provider: typeof providers[number];
  tier: typeof tiers[number];
  region?: string;
  label: string;
};

export type Graph = {
  nodes: Node[];
  edges: { from: string; to: string }[];
};

export function validateGraph(g: any) {
  if (!g || !Array.isArray(g.nodes) || !Array.isArray(g.edges)) {
    return { valid: false, error: 'Graph needs nodes and edges' };
  }
  const ids = new Set<string>();
  for (const n of g.nodes) {
    if (!n?.id || ids.has(n.id) || !categories.includes(n.category) || !providers.includes(n.provider) || (n.tier && !tiers.includes(n.tier)) || !n.label) {
      return { valid: false, error: 'Invalid node structure' };
    }
    // Validate region dynamically using registry
    if (n.region) {
      const regionValid = REGIONS.some((r) => r.provider === n.provider && r.id === n.region);
      if (!regionValid) {
        return { valid: false, error: `Invalid ${n.provider.toUpperCase()} region: ${n.region}` };
      }
    }
    ids.add(n.id);
  }
  for (const e of g.edges) {
    if (!ids.has(e.from) || !ids.has(e.to)) {
      return { valid: false, error: 'Invalid edge connection' };
    }
  }
  return { valid: true } as const;
}