import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeAzurePrice, type NormalizedPriceItem } from './normalizer.js';
import { setProviderCache } from './cache.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dynamically locate the 'data' directory containing azure-prices.json
let currentDir = __dirname;
let DATA_DIR = path.join(currentDir, 'data');
while (!fs.existsSync(path.join(currentDir, 'data', 'azure-prices.json'))) {
  const parent = path.dirname(currentDir);
  if (parent === currentDir) {
    // Fallback if not found
    DATA_DIR = path.resolve(__dirname, '../../../data');
    break;
  }
  currentDir = parent;
  DATA_DIR = path.join(currentDir, 'data');
}

export async function loadAzurePrices(): Promise<NormalizedPriceItem[]> {
  try {
    const file = path.join(DATA_DIR, 'azure-prices.json');
    if (!fs.existsSync(file)) return [];
    const content = JSON.parse(fs.readFileSync(file, 'utf8'));

    const normalized: NormalizedPriceItem[] = [];
    for (const item of content.prices || []) {
      const name=(item.serviceName||'').toLowerCase(); const category=name.includes('storage')?'storage':name.includes('database')||name.includes('sql')?'database':name.includes('function')?'serverless':name.includes('cdn')?'cdn':name.includes('load balancer')?'load_balancer':'compute'; const norm = normalizeAzurePrice(item, category as any);
      if (norm) normalized.push(norm);
    }

    setProviderCache('azure', normalized);
    return normalized;
  } catch (err) {
    console.error('[Azure Adapter] Error loading prices:', err);
    return [];
  }
}
