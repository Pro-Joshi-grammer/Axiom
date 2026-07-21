import type { ProviderType } from '../registry/schema.js';
import type { NormalizedPriceItem } from './normalizer.js';

interface ProviderCacheStore {
  fetchedAt: string | null;
  items: NormalizedPriceItem[];
}

const CACHE: Record<ProviderType, ProviderCacheStore> = {
  aws: { fetchedAt: null, items: [] },
  azure: { fetchedAt: null, items: [] },
  gcp: { fetchedAt: null, items: [] },
};

export function setProviderCache(provider: ProviderType, items: NormalizedPriceItem[]) {
  CACHE[provider] = {
    fetchedAt: new Date().toISOString(),
    items,
  };
}

export function getProviderCache(provider: ProviderType): ProviderCacheStore {
  return CACHE[provider];
}

export function getAllCachedPrices(): NormalizedPriceItem[] {
  return [...CACHE.aws.items, ...CACHE.azure.items, ...CACHE.gcp.items];
}

export function getCacheStats() {
  return {
    awsCount: CACHE.aws.items.length,
    awsFetchedAt: CACHE.aws.fetchedAt,
    azureCount: CACHE.azure.items.length,
    azureFetchedAt: CACHE.azure.fetchedAt,
    gcpCount: CACHE.gcp.items.length,
    gcpFetchedAt: CACHE.gcp.fetchedAt,
  };
}
