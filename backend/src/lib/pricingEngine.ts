import { getRegistryServiceById } from '../registry/index.js';
import type { ProviderType, CategoryTaxonomy } from '../registry/schema.js';
import { getProviderCache } from '../adapters/cache.js';

export interface PricingCalculationInput {
  provider: ProviderType;
  region?: string;
  category: CategoryTaxonomy;
  serviceId?: string;
  tier?: 'small' | 'medium' | 'large';
  cpu?: number;
  ram?: number;
  storage?: number;
  iops?: number;
  availability?: 'single-az' | 'multi-az';
  config?: Record<string, any>;
}

export interface PricingCalculationResult {
  monthlyCost: number;
  hourlyCost: number;
  estimatedAnnual: number;
  currency: string;
  confidence: 'high' | 'medium' | 'low';
  breakdown: { item: string; cost: number }[];
  pricingStatus?: 'SUPPORTED' | 'FREE' | 'COMING_SOON' | 'NOT_APPLICABLE';
  pricingMessage?: string;
}

const TIER_MULTIPLIER: Record<string, number> = {
  small: 0.5,
  medium: 1.0,
  large: 3.5,
};

export function getDefaultInstanceType(provider: ProviderType, category: CategoryTaxonomy, tier: 'small' | 'medium' | 'large' = 'medium'): string {
  if (category === 'compute') {
    if (provider === 'aws') {
      return tier === 'small' ? 't3.small' : tier === 'large' ? 'm5.large' : 't3.medium';
    } else if (provider === 'azure') {
      return tier === 'small' ? 'Standard_B1s' : tier === 'large' ? 'Standard_D2s_v3' : 'Standard_B2s';
    }
  } else if (category === 'database') {
    if (provider === 'aws') {
      return tier === 'small' ? 'db.t3.small' : tier === 'large' ? 'db.m5.large' : 'db.t3.medium';
    } else if (provider === 'azure') {
      return tier === 'small' ? 'B_Standard_B1ms' : tier === 'large' ? 'GP_Gen5_4' : 'B_Standard_B1ms';
    }
  }
  return '';
}

const CATEGORY_BASE_MONTHLY: Record<string, number> = {
  compute: 30.0,
  database: 45.0,
  storage: 15.0,
  serverless: 10.0,
  cdn: 20.0,
  load_balancer: 22.0,
  security: 15.0,
  monitoring: 5.0,
  networking: 12.0,
  containers: 35.0,
  messaging: 8.0,
  analytics: 50.0,
  ai: 60.0,
  developer_tools: 15.0,
  identity: 10.0,
};

// ── Cross-provider region mapping tables (module-level, created once) ──
const AWS_TO_AZURE: Record<string, string> = {
  'us-east-1': 'eastus',
  'us-west-1': 'westus',
  'us-west-2': 'westus',
  'eu-west-1': 'westeurope',
  'eu-central-1': 'northeurope',
};
const AWS_TO_GCP: Record<string, string> = {
  'us-east-1': 'us-east1',
  'us-west-1': 'us-west1',
  'us-west-2': 'us-west1',
  'eu-west-1': 'europe-west1',
  'eu-central-1': 'europe-west1',
};
const GCP_TO_AWS: Record<string, string> = {
  'us-east1': 'us-east-1',
  'us-west1': 'us-west-2',
  'europe-west1': 'eu-west-1',
};
const AZURE_TO_AWS: Record<string, string> = {
  'eastus': 'us-east-1',
  'westus': 'us-west-2',
  'westeurope': 'eu-west-1',
  'northeurope': 'eu-central-1',
};

// Memoization cache for region normalization — avoids repeated lookups within the same process
const regionCache = new Map<string, string>();
const loggedMappings = new Set<string>();

export function getValidRegionForService(serviceId: string, preferredRegion?: string): string {
  const cacheKey = `${serviceId}::${preferredRegion || ''}`;
  const cached = regionCache.get(cacheKey);
  if (cached) return cached;

  const svc = getRegistryServiceById(serviceId);
  if (!svc) { regionCache.set(cacheKey, 'us-east-1'); return 'us-east-1'; }
  
  const regionsList = svc.supportedRegions || svc.supportsRegions || [];
  if (regionsList.length === 0) { regionCache.set(cacheKey, 'us-east-1'); return 'us-east-1'; }
  
  if (preferredRegion && regionsList.includes(preferredRegion)) {
    regionCache.set(cacheKey, preferredRegion);
    return preferredRegion;
  }

  let mapped: string | undefined;
  if (svc.provider === 'azure' && preferredRegion) mapped = AWS_TO_AZURE[preferredRegion];
  if (svc.provider === 'gcp' && preferredRegion) mapped = AWS_TO_GCP[preferredRegion];
  if (svc.provider === 'aws' && preferredRegion) mapped = GCP_TO_AWS[preferredRegion] || AZURE_TO_AWS[preferredRegion];

  const result = (mapped && regionsList.includes(mapped)) ? mapped : regionsList[0];
  regionCache.set(cacheKey, result);
  return result;
}

function cleanAzureSize(type: string): string {
  let clean = type.toLowerCase();
  clean = clean.replace('b_standard_', '');
  clean = clean.replace('gp_standard_', '');
  clean = clean.replace('mo_standard_', '');
  clean = clean.replace('standard_', '');
  
  const parts = clean.split('_');
  if (parts[0].length === 1 && ['b','d','e','f','g','m'].includes(parts[0])) {
    return parts[1] || parts[0];
  }
  return parts[0];
}

export function calculateSingleNodePrice(input: PricingCalculationInput): PricingCalculationResult {
  const provider = input.provider || 'aws';
  const category = input.category || 'compute';
  const tier = input.tier || 'medium';
  const region = input.region || 'us-east-1';

  const targetServiceId = input.serviceId || `${provider}-${category}`;
  const svc = getRegistryServiceById(targetServiceId);

  // If service does not exist in registry, fall back to COMING_SOON
  if (!svc) {
    return {
      monthlyCost: 0,
      hourlyCost: 0,
      estimatedAnnual: 0,
      currency: 'USD',
      confidence: 'low',
      breakdown: [{ item: `${provider} ${category} (Unsupported)`, cost: 0 }],
      pricingStatus: 'COMING_SOON',
      pricingMessage: 'Coming Soon',
    };
  }

  // If pricingStatus is not SUPPORTED, return free or coming_soon fallback cost of 0
  const status = svc.pricingStatus || 'COMING_SOON';
  if (status !== 'SUPPORTED') {
    return {
      monthlyCost: 0,
      hourlyCost: 0,
      estimatedAnnual: 0,
      currency: 'USD',
      confidence: 'low',
      breakdown: [{ item: `${svc.displayName} (${status})`, cost: 0 }],
      pricingStatus: status,
      pricingMessage: status === 'FREE' ? 'Free tier / Not applicable' : 'Coming Soon',
    };
  }

  // Auto-fallback region — never expose region_unsupported to frontend
  const supportedRegs = svc.supportedRegions || svc.supportsRegions || [];
  let resolvedRegion = region;
  if (region && supportedRegs.length > 0 && !supportedRegs.includes(region)) {
    // Use getValidRegionForService to find the nearest valid region
    resolvedRegion = getValidRegionForService(targetServiceId, region);
    const logKey = `${targetServiceId}::${region}::${resolvedRegion}`;
    if (!loggedMappings.has(logKey)) {
      loggedMappings.add(logKey);
      console.log(`[pricing] Auto-mapped region ${region} → ${resolvedRegion} for ${targetServiceId}`);
    }
  }

  let baseMonthly = CATEGORY_BASE_MONTHLY[category] || 25.0;

  // Filter cached pricing items using serviceCode (pricingIdentifier) from registry.
  // Match by serviceCode first, ignoring category taxonomy mismatches.
  const serviceCode = svc.pricingIdentifier || svc.serviceCode;
  let cached = getProviderCache(provider).items.filter(
    (i) => i.serviceCode.toLowerCase() === serviceCode.toLowerCase()
  );
  if (cached.length === 0) {
    cached = getProviderCache(provider).items.filter((i) => i.category === category);
  }

  // Filter by region first
  let regionFiltered = cached.filter((i) => i.region === resolvedRegion);
  if (regionFiltered.length === 0) {
    regionFiltered = cached;
  }

  let confidence: 'high' | 'medium' | 'low' = 'medium';

  // Merge config and inject default instance type if empty
  const config = { ...input.config };
  let type = (config.type || config.instanceType || '').toLowerCase();
  if (!type) {
    type = getDefaultInstanceType(provider, category, tier).toLowerCase();
    config.type = type;
  }

  if (regionFiltered.length > 0) {
    confidence = 'high';

    // Parse config specifications
    const os = (config.os || '').toLowerCase();
    const purchaseOption = (config.purchaseOption || '').toLowerCase();

    let matches = regionFiltered;

    // 1. Match Instance Type / SKU / Size
    if (type) {
      if (provider === 'aws') {
        matches = regionFiltered.filter((item) => item.displayName.toLowerCase() === type);
        if (matches.length === 0) {
          // Try loose family prefix match in this region
          const familyMatch = type.split('.')[0] || '';
          if (familyMatch) {
            matches = regionFiltered.filter((item) => item.displayName.toLowerCase().startsWith(familyMatch + '.'));
          }
        }
        if (matches.length === 0) {
          // Search globally across all regions
          matches = cached.filter((item) => item.displayName.toLowerCase() === type);
          if (matches.length === 0 && type.split('.')[0]) {
            const familyMatch = type.split('.')[0];
            matches = cached.filter((item) => item.displayName.toLowerCase().startsWith(familyMatch + '.'));
          }
        }
      } else if (provider === 'azure') {
        const cleanSearch = cleanAzureSize(type);
        matches = regionFiltered.filter((item) => {
          const itemSku = (item.attributes?.skuName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const cleanItem = (item.displayName || '').toLowerCase().replace('standard_', '');
          return itemSku.includes(cleanSearch) || cleanItem.includes(cleanSearch);
        });
        if (matches.length === 0) {
          // Search globally
          matches = cached.filter((item) => {
            const itemSku = (item.attributes?.skuName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const cleanItem = (item.displayName || '').toLowerCase().replace('standard_', '');
            return itemSku.includes(cleanSearch) || cleanItem.includes(cleanSearch);
          });
        }
      }
    }

    // 2. Match OS (Linux vs Windows vs RHEL etc.)
    if (os && matches.length > 0) {
      const osMatches = matches.filter((item) => {
        if (provider === 'aws') {
          const itemOs = (item.attributes?.operatingSystem || '').toLowerCase();
          if (os === 'linux') return itemOs === 'linux';
          if (os === 'windows') return itemOs === 'windows';
          if (os === 'rhel') return itemOs.includes('rhel') || itemOs.includes('red hat');
          if (os === 'suse') return itemOs.includes('suse');
        } else if (provider === 'azure') {
          const isItemWindows = item.displayName.toLowerCase().includes('windows');
          if (os === 'windows') return isItemWindows;
          return !isItemWindows;
        }
        return true;
      });
      if (osMatches.length > 0) {
        matches = osMatches;
      }
    }

    // 3. Match Purchase Option (Spot vs On-Demand)
    if (purchaseOption && matches.length > 0) {
      const isSpot = purchaseOption.includes('spot');
      const spotMatches = matches.filter((item) => {
        if (provider === 'aws') {
          const itemOption = (item.attributes?.marketoption || '').toLowerCase();
          return isSpot ? itemOption.includes('spot') : !itemOption.includes('spot');
        } else if (provider === 'azure') {
          const isItemSpot = item.displayName.toLowerCase().includes('spot') || (item.attributes?.skuName || '').toLowerCase().includes('spot');
          return isSpot ? isItemSpot : !isItemSpot;
        }
        return true;
      });
      if (spotMatches.length > 0) {
        matches = spotMatches;
      }
    }

    const finalMatch = matches[0] || regionFiltered[0];
    baseMonthly = finalMatch.monthlyPrice;

    // Apply scaling heuristics for mismatched OS or Purchase Option
    const matchedOs = (finalMatch.attributes?.operatingSystem || '').toLowerCase();
    const isMatchedWindows = finalMatch.displayName.toLowerCase().includes('windows') || matchedOs.includes('windows');
    const matchedOption = (finalMatch.attributes?.marketoption || '').toLowerCase();
    const isMatchedSpot = finalMatch.displayName.toLowerCase().includes('spot') || (finalMatch.attributes?.skuName || '').toLowerCase().includes('spot') || matchedOption.includes('spot');

    const reqSpot = purchaseOption.includes('spot');

    if (os === 'windows' && !isMatchedWindows) {
      baseMonthly *= 1.4; // Apply Windows overhead
    } else if (os === 'linux' && isMatchedWindows) {
      baseMonthly *= 0.7; // Remove Windows overhead
    }

    if (reqSpot && !isMatchedSpot) {
      baseMonthly *= 0.3; // Apply Spot discount (~70% off)
    } else if (!reqSpot && isMatchedSpot) {
      baseMonthly *= 3.3; // Apply On-Demand markup
    }
  }

  // Adjust for tier
  let monthlyCost = baseMonthly * (TIER_MULTIPLIER[tier] || 1.0);

  // Adjust for Multi-AZ
  if (input.availability === 'multi-az' || input.config?.availability === 'multi-az') {
    monthlyCost *= 1.8;
  }

  // Adjust for custom RAM/CPU/Storage
  const ram = input.ram || input.config?.ram || 0;
  const storage = input.storage || input.config?.storage || 0;
  if (ram) monthlyCost += ram * 4.0;
  if (storage) monthlyCost += storage * 0.1;

  const hourlyCost = monthlyCost / 730;

  return {
    monthlyCost,
    hourlyCost,
    estimatedAnnual: monthlyCost * 12,
    currency: 'USD',
    confidence,
    breakdown: [
      { item: `${svc.displayName} (${tier})`, cost: monthlyCost },
    ],
    pricingStatus: 'SUPPORTED',
  };
}

export const PROVIDER_DEFAULT_SERVICES: Record<ProviderType, Record<string, string>> = {
  aws: {
    compute: 'aws-ec2',
    database: 'aws-rds',
    storage: 'aws-s3',
    serverless: 'aws-lambda',
    cdn: 'aws-cloudfront',
    load_balancer: 'aws-alb',
    security: 'aws-waf',
    monitoring: 'aws-cloudwatch',
    networking: 'aws-vpc',
  },
  azure: {
    compute: 'azure-vm',
    database: 'azure-postgres',
    storage: 'azure-blob',
    serverless: 'azure-functions',
    cdn: 'azure-cdn',
    load_balancer: 'azure-lb',
    security: 'azure-key-vault',
    monitoring: 'azure-monitor',
    networking: 'azure-vnet',
  },
  gcp: {
    compute: 'gcp-compute',
    database: 'gcp-cloud-sql',
    storage: 'gcp-gcs',
    serverless: 'gcp-cloud-run',
    cdn: 'gcp-cloud-cdn',
    load_balancer: 'gcp-load-balancer',
    security: 'gcp-kms',
    monitoring: 'gcp-cloud-monitoring',
    networking: 'gcp-vpc',
  },
};

export function calculateGraphPricing(graph: {
  nodes: { id: string; label: string; category: CategoryTaxonomy; provider: ProviderType; tier?: 'small' | 'medium' | 'large'; region?: string; serviceName?: string; config?: Record<string, any> }[];
  edges: { from: string; to: string }[];
}) {
  const breakdown = graph.nodes.map((node) => {
    const lookupCategory = node.category;
    const defaultSvcId = PROVIDER_DEFAULT_SERVICES[node.provider]?.[lookupCategory] || `${node.provider}-${lookupCategory}`;
    const targetServiceId = node.serviceName || defaultSvcId;
    const svc = getRegistryServiceById(targetServiceId);

    const normalizedRegion = getValidRegionForService(targetServiceId, node.region);

    let priceRes: PricingCalculationResult;
    try {
      const reqCategory = (lookupCategory === 'cdn' || lookupCategory === 'load_balancer') ? 'networking' : lookupCategory;
      priceRes = calculateSingleNodePrice({
        provider: node.provider,
        category: reqCategory as CategoryTaxonomy,
        tier: node.tier,
        region: normalizedRegion,
        serviceId: targetServiceId,
        config: node.config,
      });
    } catch (err: any) {
      // Silently fallback — never expose region_unsupported to user
      console.warn(`[pricing] Error calculating price for ${node.id}: ${err.message}`);
      priceRes = {
        monthlyCost: 0,
        hourlyCost: 0,
        estimatedAnnual: 0,
        currency: 'USD',
        confidence: 'low',
        breakdown: [],
        pricingStatus: 'COMING_SOON',
        pricingMessage: 'Coming Soon',
      };
    }

    return {
      nodeId: node.id,
      label: node.label,
      category: node.category,
      provider: node.provider,
      tier: node.tier || 'medium',
      region: normalizedRegion,
      monthlyCost: priceRes.monthlyCost,
      pricingStatus: priceRes.pricingStatus || (svc ? svc.pricingStatus : 'COMING_SOON'),
    };
  });

  const totalCost = breakdown.reduce((sum, n) => sum + n.monthlyCost, 0);

  // Cross-cloud comparison
  const comparison = (['aws', 'azure'] as ProviderType[]).map((targetProvider) => {
    const compBreakdown = graph.nodes.map((node) => {
      const lookupCategory = node.category;
      const targetServiceId = PROVIDER_DEFAULT_SERVICES[targetProvider]?.[lookupCategory] || `${targetProvider}-${lookupCategory}`;
      const region = getValidRegionForService(targetServiceId, node.region);

      let cost = 0;
      try {
        const reqCategory = (lookupCategory === 'cdn' || lookupCategory === 'load_balancer') ? 'networking' : lookupCategory;
        const targetConfig = { ...node.config };
        const nodeTier = node.tier || 'medium';
        // Always resolve a default standard size for comparison
        if (!targetConfig.type && !targetConfig.instanceType) {
          targetConfig.type = getDefaultInstanceType(targetProvider, reqCategory as CategoryTaxonomy, nodeTier);
        } else if (targetProvider !== node.provider) {
          targetConfig.type = getDefaultInstanceType(targetProvider, reqCategory as CategoryTaxonomy, nodeTier);
        }

        const priceRes = calculateSingleNodePrice({
          provider: targetProvider,
          category: reqCategory as CategoryTaxonomy,
          tier: node.tier,
          region: region,
          serviceId: targetServiceId,
          config: targetConfig,
        });
        cost = priceRes.monthlyCost;
      } catch {
        cost = 0;
      }

      // Find equivalent service display names
      const awsServiceId = PROVIDER_DEFAULT_SERVICES['aws'][lookupCategory] || `aws-${lookupCategory}`;
      const azureServiceId = PROVIDER_DEFAULT_SERVICES['azure'][lookupCategory] || `azure-${lookupCategory}`;
      const gcpServiceId = PROVIDER_DEFAULT_SERVICES['gcp'][lookupCategory] || `gcp-${lookupCategory}`;

      const awsSvc = getRegistryServiceById(awsServiceId);
      const azureSvc = getRegistryServiceById(azureServiceId);
      const gcpSvc = getRegistryServiceById(gcpServiceId);

      const awsName = awsSvc ? awsSvc.displayName : 'No equivalent service found';
      const azureName = azureSvc ? azureSvc.displayName : 'No equivalent service found';
      const gcpName = gcpSvc ? gcpSvc.displayName : 'No equivalent service found';

      return {
        nodeId: node.id,
        label: node.label,
        category: node.category,
        cost: cost,
        comparable: true,
        awsService: awsName,
        azureService: azureName,
        gcpService: gcpName,
      };
    });
    return {
      provider: targetProvider,
      breakdown: compBreakdown,
      totalCost: compBreakdown.reduce((s, n) => s + n.cost, 0),
      excluded: [],
      comparisonBasis: 'normalized SKU mapping',
    };
  });

  // Calculate provider-specific costs (Multi-Cloud Support)
  const providerCosts = {
    aws: breakdown.filter((n) => n.provider === 'aws').reduce((sum, n) => sum + n.monthlyCost, 0),
    azure: breakdown.filter((n) => n.provider === 'azure').reduce((sum, n) => sum + n.monthlyCost, 0),
    gcp: breakdown.filter((n) => n.provider === 'gcp').reduce((sum, n) => sum + n.monthlyCost, 0),
  };

  return {
    totalCost,
    breakdown,
    comparison,
    providerCosts,
    meta: { fetchedAt: new Date().toISOString() },
  };
}

// Backward compatibility exports
export const calculateGraphCost = (g: any) => calculateGraphPricing(g);
export const calculateCompareClouds = (g: any) => calculateGraphPricing(g).comparison;
export const getPricingData = () => ({ meta: { fetchedAt: new Date().toISOString() } });
export const getNodeCost = (n: any) => calculateSingleNodePrice(n).monthlyCost;