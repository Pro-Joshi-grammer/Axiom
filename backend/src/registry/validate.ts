import { AWS_SERVICES } from './seed-aws.js';
import { AZURE_SERVICES } from './seed-azure.js';
import { GCP_SERVICES } from './seed-gcp.js';
import { REGIONS } from './regions.js';

const allServices = [...AWS_SERVICES, ...AZURE_SERVICES, ...GCP_SERVICES];
const regionIds = new Set(REGIONS.map((r) => r.id));

let errors = 0;
for (const s of allServices) {
  for (const reg of s.supportsRegions) {
    if (!regionIds.has(reg)) {
      console.error(`[Validation Error] Service "${s.id}" references undefined region "${reg}"`);
      errors++;
    }
  }
}

if (errors > 0) {
  console.log(`Validation failed with ${errors} errors.`);
  process.exit(1);
} else {
  console.log('Validation successful! All referenced regions exist in regions.ts.');
  process.exit(0);
}
