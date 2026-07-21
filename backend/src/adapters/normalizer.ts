import type { ProviderType, CategoryTaxonomy } from '../registry/schema.js';

export interface NormalizedPriceItem {
  id: string;
  provider: ProviderType;
  category: CategoryTaxonomy;
  serviceCode: string;
  sku: string;
  region: string;
  displayName: string;
  unit: string;
  hourlyPrice: number;
  monthlyPrice: number;
  currency: string;
  attributes: Record<string, any>;
  fetchedAt: string;
}

export function normalizeAwsPrice(raw: any, category: CategoryTaxonomy, region: string): NormalizedPriceItem | null {
  try {
    const product = raw.product;
    const terms = raw.terms?.OnDemand;
    if (!product || !terms) return null;

    const termKey = Object.keys(terms)[0];
    const priceDims = terms[termKey]?.priceDimensions;
    if (!priceDims) return null;

    const dimKey = Object.keys(priceDims)[0];
    const dim = priceDims[dimKey];

    const hourlyPrice = parseFloat(dim?.pricePerUnit?.USD || '0');
    if (isNaN(hourlyPrice) || hourlyPrice <= 0) return null;

    const sku = product.sku;
    const instanceType = product.attributes?.instanceType || product.attributes?.usagetype || sku;

    return {
      id: `aws:${region}:${sku}`,
      provider: 'aws',
      category,
      serviceCode: product.serviceCode || 'AmazonEC2',
      sku,
      region,
      displayName: instanceType,
      unit: dim.unit || 'Hrs',
      hourlyPrice,
      monthlyPrice: hourlyPrice * 730,
      currency: 'USD',
      attributes: product.attributes || {},
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function normalizeAzurePrice(raw: any, category: CategoryTaxonomy): NormalizedPriceItem | null {
  try {
    const hourlyPrice = typeof raw.unitPrice === 'number' ? raw.unitPrice : parseFloat(raw.unitPrice || '0');
    if (isNaN(hourlyPrice) || hourlyPrice <= 0) return null;

    return {
      id: `azure:${raw.meterId}`,
      provider: 'azure',
      category,
      serviceCode: raw.serviceName || 'Virtual Machines',
      sku: raw.meterId || raw.skuName,
      region: raw.armRegionName || 'eastus',
      displayName: `${raw.productName || ''} - ${raw.skuName || ''}`,
      unit: raw.unitOfMeasure || '1 Hour',
      hourlyPrice,
      monthlyPrice: hourlyPrice * 730,
      currency: raw.currencyCode || 'USD',
      attributes: { skuName: raw.skuName, meterName: raw.meterName },
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function normalizeGcpPrice(raw: any, category: CategoryTaxonomy): NormalizedPriceItem | null {
  try {
    const hourlyPrice = raw.price || 0.04;
    return {
      id: `gcp:${raw.id || raw.name}`,
      provider: 'gcp',
      category,
      serviceCode: raw.service || 'ComputeEngine',
      sku: raw.id || raw.name,
      region: raw.region || 'us-east1',
      displayName: raw.displayName || raw.name,
      unit: 'Hour',
      hourlyPrice,
      monthlyPrice: hourlyPrice * 730,
      currency: 'USD',
      attributes: {},
      fetchedAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
