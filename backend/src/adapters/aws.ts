import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizeAwsPrice, type NormalizedPriceItem } from './normalizer.js';
import { setProviderCache } from './cache.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dynamically locate the 'data' directory containing aws-prices.json
let currentDir = __dirname;
let DATA_DIR = path.join(currentDir, 'data');
while (!fs.existsSync(path.join(currentDir, 'data', 'aws-prices.json'))) {
  const parent = path.dirname(currentDir);
  if (parent === currentDir) {
    // Fallback if not found
    DATA_DIR = path.resolve(__dirname, '../../../data');
    break;
  }
  currentDir = parent;
  DATA_DIR = path.join(currentDir, 'data');
}

export async function loadAwsPrices(): Promise<NormalizedPriceItem[]> {
  try {
    const file = path.join(DATA_DIR, 'aws-prices.json');
    if (!fs.existsSync(file)) return [];
    const content = JSON.parse(fs.readFileSync(file, 'utf8'));

    const normalized: NormalizedPriceItem[] = [];
    for (const item of content.prices || []) {
      const itemCat = item.category || 'compute';
      const norm = normalizeAwsPrice(item.raw, itemCat, item.region || 'us-east-1');
      if (norm) normalized.push(norm);
    }

    setProviderCache('aws', normalized);
    return normalized;
  } catch (err) {
    console.error('[AWS Adapter] Error loading prices:', err);
    return [];
  }
}
