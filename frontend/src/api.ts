// ponytail: single base URL. In dev Vite proxies /api. In prod backend serves same origin.
const BASE = '';

async function fetchJson<T>(path: string, opts?: RequestInit): Promise<T> {
  const url = `${BASE}${path}`;
  console.log(`[api] ${opts?.method || 'GET'} ${url}`, opts?.body ? JSON.parse(opts.body as string) : '');
  try {
    const res = await fetch(url, opts);
    console.log(`[api] Response ${res.status} ${res.statusText} for ${url}`);
    if (!res.ok) {
      const body = await res.text();
      console.error(`[api] Error body: ${body.slice(0, 200)}`);
      // Never expose raw backend JSON or status codes to the user
      if (res.status === 429) {
        throw new Error('Rate limit reached. Please wait a moment and try again.');
      } else if (res.status >= 500) {
        throw new Error('Something went wrong on the server. Please try again.');
      } else if (res.status === 400) {
        // Try to extract a readable error message from the body
        try {
          const parsed = JSON.parse(body);
          const msg = parsed.error || parsed.message || '';
          if (msg.includes('off-topic')) {
            throw new Error('Please ask about cloud architecture, pricing, or infrastructure design.');
          }
          throw new Error(msg || 'Invalid request. Please try again.');
        } catch (parseErr: any) {
          if (parseErr.message && !parseErr.message.includes('JSON')) throw parseErr;
          throw new Error('Invalid request. Please try again.');
        }
      } else {
        throw new Error('Something went wrong. Please try again.');
      }
    }
    const data = await res.json() as T;
    console.log(`[api] Success for ${url}`);
    return data;
  } catch (err: any) {
    console.error(`[api] Fetch failed for ${url}: ${err.message || err}`);
    throw err;
  }
}

export type Category = 'compute' | 'database' | 'storage' | 'serverless' | 'cdn' | 'load_balancer' | 'security' | 'monitoring' | 'networking';
export type Provider = 'aws' | 'azure' | 'gcp';
export type Tier = 'small' | 'medium' | 'large';

export type GraphNode = {
  id: string;
  category: Category;
  provider: Provider;
  tier: Tier;
  label: string;
  region?: string;
  serviceName?: string;
  config?: Record<string, any>;
};

export type GraphEdge = { from: string; to: string };
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[] };

export type Finding = {
  severity: 'low' | 'medium' | 'high';
  nodeId: string;
  issue: string;
  suggestion: string;
};

export type InstructResponse = {
  graph?: Graph;
  explanation: string;
  findings?: Finding[];
};

export type ReviewResponse = {
  overallScore: number;
  scores: { label: string; score: number }[];
  findings: { severity: string; nodeId: string; issue: string; suggestion: string }[];
  evolution: { users: string; recommendation: string; confidence: string }[];
  recommendations: string[];
  assumptions: string;
};

export type PriceBreakdown = {
  nodeId: string;
  label: string;
  category: Category;
  provider: Provider;
  tier: Tier;
  region?: string;
  monthlyCost: number;
};

export type CatalogItem = {
  id: string;
  category: string;
  region: string;
  label: string;
  monthlyPrice: number;
};

export type CatalogResponse = {
  aws: { fetchedAt: string | null; options: CatalogItem[] };
  azure: { fetchedAt: string | null; options: CatalogItem[] };
};

let catalogCache: CatalogResponse | null = null;

export type PriceResponse = {
  breakdown: PriceBreakdown[];
  totalCost: number;
  comparison: {
    provider: Provider;
    breakdown: { nodeId: string; label: string; category: string; cost: number }[];
    totalCost: number;
  }[];
  meta: Record<string, unknown>;
};

// Service catalog types
export type ServiceInfo = {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: string;
  hasPricing: boolean;
};

export type ServiceCatalog = {
  aws: Record<string, ServiceInfo[]>;
  azure: Record<string, ServiceInfo[]>;
  gcp: Record<string, ServiceInfo[]>;
  meta: {
    awsFetchedAt: string | null;
    azureFetchedAt: string | null;
    gcpFetchedAt: string | null;
  };
};

let serviceCatalogCache: ServiceCatalog | null = null;

export const api = {
  health: () => fetchJson<{ status: string; time: string }>('/health'),

  getPricing: () => fetchJson<Record<string, unknown>>('/api/pricing'),

  getCatalog: () => {
    if (catalogCache) return Promise.resolve(catalogCache);
    return fetchJson<CatalogResponse>('/api/catalog').then((data) => {
      catalogCache = data;
      return data;
    });
  },

  getServiceCatalog: () => {
    if (serviceCatalogCache) return Promise.resolve(serviceCatalogCache);
    return fetchJson<ServiceCatalog>('/api/service-catalog').then((data) => {
      serviceCatalogCache = data;
      return data;
    });
  },

  priceGraph: (graph: Graph) =>
    fetchJson<PriceResponse>('/api/price', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(graph),
    }),

  instruct: (graph: Graph | undefined, instruction: string, sessionId?: string) =>
    fetchJson<InstructResponse>('/api/instruct', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(sessionId ? { 'X-Session-Id': sessionId } : {}),
      },
      body: JSON.stringify({ graph, instruction }),
    }),

  reviewGraph: (graph: Graph, sessionId?: string) =>
    fetchJson<ReviewResponse>('/api/review', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(sessionId ? { 'X-Session-Id': sessionId } : {}),
      },
      body: JSON.stringify({ graph }),
    }),

  explainNode: (category: Category, provider: Provider, tier: Tier, label?: string) =>
    fetchJson<{ explanation: string }>('/api/explain-node', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, provider, tier, label }),
    }),
};
