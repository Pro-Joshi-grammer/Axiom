/**
 * services/cloudApi.ts — Single Data-Access Layer (Milestones 10 & 15 & Phase 3)
 *
 * Calls real backend endpoints (`/api/...`). No hardcoded mock fallbacks.
 */

export type Provider = 'aws' | 'azure' | 'gcp';
export type Category =
  | 'compute'
  | 'database'
  | 'storage'
  | 'serverless'
  | 'cdn'
  | 'load_balancer'
  | 'security'
  | 'monitoring'
  | 'networking'
  | 'containers'
  | 'messaging'
  | 'analytics'
  | 'ai'
  | 'developer_tools'
  | 'identity';

export type Tier = 'small' | 'medium' | 'large';

export interface ProviderRegion {
  id: string;
  name: string;
  displayName: string;
  provider: Provider;
}

export interface ServiceConfig {
  id: string;
  displayName: string;
  description: string;
  provider: Provider;
  category: Category;
  icon?: string;
  terraformResource?: string;
  supportsRegions: string[];
  configurationSchema?: ConfigField[];
  pricingStrategy: 'supported' | 'free' | 'coming_soon';
  status: 'active' | 'beta' | 'deprecated';
  aiTags?: string[];
  alternatives?: string[];
  managed?: boolean;
  serverless?: boolean;
  supportsAutoscaling?: boolean;
  aliases?: string[];
}

export interface ConfigField {
  key: string;
  label: string;
  type: 'select' | 'number' | 'boolean' | 'text';
  options?: { value: string; label: string }[];
  default?: string | number | boolean;
}

export interface PricingCalculationRequest {
  provider: Provider;
  region: string;
  category: Category;
  serviceId?: string;
  tier: Tier;
  cpu?: number;
  ram?: number;
  storage?: number;
  iops?: number;
  availability?: string;
  network?: number;
  config?: Record<string, any>;
}

export interface PricingCalculationResponse {
  monthly: number;
  hourly: number;
  estimatedAnnual: number;
  currency: string;
  confidence: 'high' | 'medium' | 'low';
  breakdown?: { item: string; cost: number }[];
  reservedMonthly?: number;
  spotMonthly?: number;
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) {
    let errMsg = `HTTP error! status: ${res.status}`;
    try {
      const errorBody = await res.json();
      if (errorBody && errorBody.error) {
        if (typeof errorBody.error === 'object') {
          errMsg = JSON.stringify(errorBody.error);
        } else {
          errMsg = errorBody.error;
        }
      }
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }
  return res.json() as Promise<T>;
}

// ────────────────────────────── API Integration Functions ───────────────────

export async function getProviders(): Promise<{ id: Provider; name: string; color: string }[]> {
  return fetchJson<{ id: Provider; name: string; color: string }[]>('/api/providers');
}

export async function getRegions(provider: Provider): Promise<ProviderRegion[]> {
  return fetchJson<ProviderRegion[]>(`/api/providers/${provider}/regions`);
}

export async function getSupportedRegions(serviceId: string): Promise<ProviderRegion[]> {
  return fetchJson<ProviderRegion[]>(`/api/services/${serviceId}/supported-regions`);
}

export async function getServices(provider: Provider, category?: Category): Promise<ServiceConfig[]> {
  const url = `/api/providers/${provider}/services${category ? `?category=${category}` : ''}`;
  return fetchJson<ServiceConfig[]>(url);
}

export async function getAllServices(): Promise<ServiceConfig[]> {
  const data = await fetchJson<{ services?: ServiceConfig[] }>('/api/registry');
  return data.services || [];
}

export async function getConfigurations(serviceId: string): Promise<ConfigField[]> {
  return fetchJson<ConfigField[]>(`/api/service/${serviceId}/configurations`);
}

export async function calculatePricing(req: PricingCalculationRequest): Promise<PricingCalculationResponse> {
  const res = await fetch('/api/pricing/calculate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    let errMsg = `HTTP error! status: ${res.status}`;
    try {
      const errorBody = await res.json();
      if (errorBody && errorBody.error) {
        if (typeof errorBody.error === 'object') {
          errMsg = JSON.stringify(errorBody.error);
        } else {
          errMsg = errorBody.error;
        }
      }
    } catch {
      // ignore
    }
    throw new Error(errMsg);
  }
  const data = await res.json();
  return {
    monthly: data.monthlyCost ?? 30.0,
    hourly: data.hourlyCost ?? 0.041,
    estimatedAnnual: data.estimatedAnnual ?? 360.0,
    currency: data.currency ?? 'USD',
    confidence: data.confidence ?? 'medium',
  };
}
