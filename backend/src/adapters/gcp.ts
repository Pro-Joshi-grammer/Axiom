import { normalizeGcpPrice, type NormalizedPriceItem } from './normalizer.js';
import { setProviderCache } from './cache.js';

// Baseline GCP pricing data
const GCP_BASELINE_PRICES = [
  { id: 'gcp-compute-small', name: 'e2-small', category: 'compute', price: 0.0178 },
  { id: 'gcp-compute-medium', name: 'e2-medium', category: 'compute', price: 0.0335 },
  { id: 'gcp-compute-large', name: 'n2-standard-2', category: 'compute', price: 0.097 },
  { id: 'gcp-db-small', name: 'db-f1-micro', category: 'database', price: 0.0105 },
  { id: 'gcp-db-medium', name: 'db-g1-small', category: 'database', price: 0.07 },
  { id: 'gcp-gcs-standard', name: 'Cloud Storage Standard', category: 'storage', price: 0.02 },
];

export async function loadGcpPrices(): Promise<NormalizedPriceItem[]> {
  const normalized: NormalizedPriceItem[] = [];
  for (const item of GCP_BASELINE_PRICES) {
    const norm = normalizeGcpPrice(item, item.category as any);
    if (norm) normalized.push(norm);
  }
  setProviderCache('gcp', normalized);
  return normalized;
}
