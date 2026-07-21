import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Find project root (contains data/ directory)
let dataDir = __dirname;
while (!fs.existsSync(path.join(dataDir, 'data'))) {
  const parent = path.dirname(dataDir);
  if (parent === dataDir) { dataDir = ''; break; }
  dataDir = parent;
}
if (!dataDir) dataDir = path.join(__dirname, '../../');

const CACHE_FILE = path.join(dataDir, 'data', 'azure-prices.json');
const API_URL = 'https://prices.azure.com/api/retail/prices';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface AzurePriceItem {
  currencyCode: string;
  tierMinimumUnits: number;
  retailPrice: number;
  unitPrice: number;
  armRegionName: string;
  location: string;
  effectiveStartDate: string;
  meterId: string;
  meterName: string;
  productId: string;
  skuId: string;
  productName: string;
  skuName: string;
  serviceName: string;
  serviceId: string;
  serviceFamily: string;
  unitOfMeasure: string;
  type: string;
  isPrimaryMeterRegion: boolean;
  armSkuName: string;
  reservationTerm?: string;
}

interface AzurePriceCache {
  fetchedAt: string;
  prices: AzurePriceItem[];
}

// Map our categories to Azure service names for filtering
const SERVICE_FILTERS: Record<string, string[]> = {
  compute: ['Virtual Machines'],
  database: ['Azure Database for MySQL', 'Azure Database for PostgreSQL', 'Azure SQL Database', 'SQL Database'],
  storage: ['Storage', 'Azure Blob Storage', 'Managed Disks'],
  serverless: ['Azure Functions', 'Functions'],
  cdn: ['Azure CDN', 'CDN'],
  load_balancer: ['Load Balancer'],
};

// Tier heuristics: pick representative SKUs by price range within each category
// small = cheapest tier, medium = mid-tier, large = high-tier
// We use retailPrice per hour for Consumption/Pay-as-you-go items
const SKU_FILTERS: Record<string, (RegExp | string)[]> = {
  compute: [
    /B1s/i,  // small
    /B2s/i,  // medium
    /D4s/i,  // large (or B4ms)
  ],
  database: [
    /Basic/i,     // small
    /Standard/i,  // medium
    /Premium/i,   // large
  ],
  storage: [
    /LRS/i,       // small
    /GRS/i,       // medium
    /ZRS/i,       // large
  ],
  serverless: [
    /Consumption/i, // small/medium/large all use consumption
    /Premium/i,
  ],
  cdn: [
    /Standard/i,
    /Premium/i,
  ],
  load_balancer: [
    /Basic/i,
    /Standard/i,
  ],
};

function buildFilterUrl(): string {
  // Azure Retail Prices API supports OData $filter. Encode spaces to %20.
  const filter = encodeURIComponent(
    `serviceFamily eq 'Compute' or serviceFamily eq 'Databases' or serviceFamily eq 'Storage' or serviceFamily eq 'Networking' or serviceName eq 'Azure Functions' or serviceName eq 'Azure CDN' or serviceName eq 'Load Balancer'`
  );
  return `${API_URL}?$filter=${filter}&$top=10000`;
}

export async function fetchAzurePrices(): Promise<AzurePriceItem[]> {
  console.log('[azurePricing] Fetching Azure retail prices...');
  const allItems: AzurePriceItem[] = [];
  let nextPage: string | undefined = buildFilterUrl();
  let page = 0;

  while (nextPage && page < 10) {
    page++;
    try {
      const res = await fetch(nextPage);
      if (!res.ok) {
        console.error(`[azurePricing] Fetch failed: ${res.status} ${res.statusText}`);
        break;
      }
      const data = await res.json() as { Items: AzurePriceItem[]; NextPageLink?: string; Count?: number };
      if (data.Items) {
        // Filter for consumption type only and primary meter regions
        const filtered = data.Items.filter(item =>
          item.type === 'Consumption' &&
          item.isPrimaryMeterRegion !== false &&
          item.unitOfMeasure === '1 Hour'
        );
        allItems.push(...filtered);
        console.log(`[azurePricing] Page ${page}: fetched ${data.Items.length}, kept ${filtered.length}, total ${allItems.length}`);
      }
      nextPage = data.NextPageLink || undefined;
    } catch (err: any) {
      console.error(`[azurePricing] Fetch error on page ${page}:`, err.message);
      break;
    }
  }

  // Save cache
  const cache: AzurePriceCache = {
    fetchedAt: new Date().toISOString(),
    prices: allItems,
  };
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
    console.log(`[azurePricing] Cached ${allItems.length} prices to ${CACHE_FILE}`);
  } catch (err: any) {
    console.error(`[azurePricing] Failed to write cache:`, err.message);
  }

  return allItems;
}

function loadCache(): AzurePriceCache | null {
  try {
    if (!fs.existsSync(CACHE_FILE)) return null;
    const raw = fs.readFileSync(CACHE_FILE, 'utf8');
    return JSON.parse(raw) as AzurePriceCache;
  } catch {
    return null;
  }
}

function isCacheStale(cache: AzurePriceCache): boolean {
  const age = Date.now() - new Date(cache.fetchedAt).getTime();
  return age > CACHE_TTL_MS;
}

function pickPrice(items: AzurePriceItem[], tier: string): number | null {
  // Sort by unitPrice ascending
  const sorted = [...items].sort((a, b) => a.unitPrice - b.unitPrice);
  if (sorted.length === 0) return null;

  // Pick by index: small=0%, medium=33%, large=66% (or last)
  const idx = tier === 'small' ? 0 : tier === 'medium' ? Math.floor(sorted.length * 0.33) : Math.floor(sorted.length * 0.66);
  const item = sorted[Math.min(idx, sorted.length - 1)];
  return item.unitPrice * 730; // hourly to monthly
}

export async function getAzurePrice(
  category: string,
  tier: string,
  region: string = 'eastus'
): Promise<number | null> {
  // Try cache first
  const cache = loadCache();
  if (cache && !isCacheStale(cache)) {
    console.log(`[azurePricing] Using cache from ${cache.fetchedAt}`);
  }

  const items = cache?.prices || [];

  // Filter by category and region
  const serviceNames = SERVICE_FILTERS[category] || [];
  const categoryItems = items.filter(item => {
    const matchesService = serviceNames.some(s =>
      item.serviceName === s || item.serviceFamily === s || item.productName?.includes(s)
    );
    const matchesRegion = !region || item.armRegionName === region || item.location === region;
    return matchesService && matchesRegion;
  });

  if (categoryItems.length === 0) {
    console.log(`[azurePricing] No cached prices for ${category}/${region}, will try fetch`);
    // If no cache or no matching items, try fetching fresh
    const fresh = await fetchAzurePrices();
    const freshItems = fresh.filter(item => {
      const matchesService = serviceNames.some(s =>
        item.serviceName === s || item.serviceFamily === s || item.productName?.includes(s)
      );
      const matchesRegion = !region || item.armRegionName === region || item.location === region;
      return matchesService && matchesRegion;
    });
    return pickPrice(freshItems, tier);
  }

  return pickPrice(categoryItems, tier);
}

export function getAzurePriceSync(category: string, tier: string, region: string = 'eastus'): number | null {
  // Synchronous version that only uses cache (no fetch)
  const cache = loadCache();
  if (!cache) return null;
  const serviceNames = SERVICE_FILTERS[category] || [];
  const items = cache.prices.filter(item => {
    const matchesService = serviceNames.some(s =>
      item.serviceName === s || item.serviceFamily === s || item.productName?.includes(s)
    );
    const matchesRegion = !region || item.armRegionName === region || item.location === region;
    return matchesService && matchesRegion;
  });
  return pickPrice(items, tier);
}

// Initialize: try to load cache on startup, schedule refresh if stale
export async function initAzurePricing(): Promise<void> {
  const cache = loadCache();
  if (!cache) {
    console.log('[azurePricing] No cache found, fetching fresh prices...');
    await fetchAzurePrices();
  } else if (isCacheStale(cache)) {
    console.log('[azurePricing] Cache is stale, refreshing in background...');
    // Refresh in background, don't block
    fetchAzurePrices().catch(() => {});
  } else {
    console.log(`[azurePricing] Cache valid: ${cache.prices.length} items from ${cache.fetchedAt}`);
  }
}
