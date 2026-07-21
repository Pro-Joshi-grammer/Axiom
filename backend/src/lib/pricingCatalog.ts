import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const data = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../data');

const read = (name: string) => {
  try { return JSON.parse(fs.readFileSync(path.join(data, name), 'utf8')); } catch { return null; }
};

const unique = (items: any[]) => [...new Map(items.map(x => [x.id, x])).values()];

// Monthly price from AWS raw data
const usd = (raw: any) => {
  const term = Object.values(raw?.terms?.OnDemand || {})[0] as any;
  const dim = term && Object.values(term.priceDimensions || {})[0] as any;
  return Number(dim?.pricePerUnit?.USD) || 0;
};

// --- Pricing catalog (existing) ---
export function pricingCatalog() {
  const aws = read('aws-prices.json'), azure = read('azure-prices.json');
  const awsItems = unique((aws?.prices || []).map((x: any) => ({
    id: 'aws:' + x.region + ':' + x.raw.product?.sku,
    category: x.category,
    region: x.region,
    label: x.raw.product?.attributes?.instanceType || x.raw.product?.attributes?.usagetype || x.raw.product?.sku,
    monthlyPrice: usd(x.raw) * 730
  })).filter((x: any) => x.monthlyPrice > 0));

  const azureItems = unique((azure?.prices || []).map((x: any) => ({
    id: 'azure:' + x.meterId,
    category: x.serviceName,
    region: x.armRegionName,
    label: [x.productName, x.skuName].filter(Boolean).join(' - '),
    monthlyPrice: Number(x.unitPrice || 0) * 730
  })).filter((x: any) => x.monthlyPrice > 0));

  return { aws: { fetchedAt: aws?.fetchedAt || null, options: awsItems }, azure: { fetchedAt: azure?.fetchedAt || null, options: azureItems } };
}

// --- Service catalog (new) ---
// Extracts unique service names from cached data, grouped by provider and category

const AWS_SERVICE_DISPLAY: Record<string, { displayName: string; description: string }> = {
  'AmazonEC2': { displayName: 'EC2', description: 'Virtual servers in the cloud' },
  'AmazonRDS': { displayName: 'RDS', description: 'Managed relational database service' },
  'AmazonS3': { displayName: 'S3', description: 'Object storage built to retrieve any amount of data' },
  'AWSLambda': { displayName: 'Lambda', description: 'Run code without thinking about servers' },
  'AmazonCloudFront': { displayName: 'CloudFront', description: 'Content delivery network' },
  'AmazonElasticLoadBalancing': { displayName: 'ELB', description: 'Distribute incoming traffic across multiple targets' },
};

const AZURE_SERVICE_CATEGORY: Record<string, string> = {
  'Virtual Machines': 'compute',
  'Azure App Service': 'compute',
  'Azure Container Apps': 'compute',
  'Azure Kubernetes Service': 'compute',
  'Cloud Services': 'compute',
  'Functions': 'serverless',
  'Durable Task Scheduler': 'serverless',
  'Service Fabric Mesh': 'compute',
  'Specialized Compute': 'compute',
  'Virtual Machines Licenses': 'compute',
  'SQL Database': 'database',
  'Azure Database for PostgreSQL': 'database',
  'Azure Database for MySQL': 'database',
  'Azure Database for MariaDB': 'database',
  'Azure Cosmos DB': 'database',
  'SQL Managed Instance': 'database',
  'Azure Managed Instance for Apache Cassandra': 'database',
  'Azure Arc Enabled Databases': 'database',
  'Redis Cache': 'database',
  'Application Gateway': 'load_balancer',
};

const AZURE_SERVICE_DISPLAY: Record<string, { displayName: string; description: string }> = {
  'Virtual Machines': { displayName: 'Virtual Machines', description: 'Scalable compute on demand' },
  'Azure App Service': { displayName: 'App Service', description: 'Build and host web apps' },
  'Azure Container Apps': { displayName: 'Container Apps', description: 'Serverless container hosting' },
  'Azure Kubernetes Service': { displayName: 'AKS', description: 'Managed Kubernetes service' },
  'Cloud Services': { displayName: 'Cloud Services', description: 'Platform as a service for cloud apps' },
  'Functions': { displayName: 'Functions', description: 'Serverless compute on demand' },
  'Durable Task Scheduler': { displayName: 'Durable Functions', description: 'Stateful serverless workflows' },
  'Service Fabric Mesh': { displayName: 'Service Fabric', description: 'Microservices platform' },
  'Specialized Compute': { displayName: 'Specialized Compute', description: 'Specialized compute instances' },
  'Virtual Machines Licenses': { displayName: 'VM Licenses', description: 'Software licenses for VMs' },
  'SQL Database': { displayName: 'SQL Database', description: 'Managed SQL database service' },
  'Azure Database for PostgreSQL': { displayName: 'PostgreSQL', description: 'Managed PostgreSQL database' },
  'Azure Database for MySQL': { displayName: 'MySQL', description: 'Managed MySQL database' },
  'Azure Database for MariaDB': { displayName: 'MariaDB', description: 'Managed MariaDB database' },
  'Azure Cosmos DB': { displayName: 'Cosmos DB', description: 'NoSQL distributed database' },
  'SQL Managed Instance': { displayName: 'SQL Managed Instance', description: 'Fully managed SQL Server' },
  'Azure Managed Instance for Apache Cassandra': { displayName: 'Managed Cassandra', description: 'Managed Cassandra service' },
  'Azure Arc Enabled Databases': { displayName: 'Arc Databases', description: 'Azure-managed on-prem databases' },
  'Redis Cache': { displayName: 'Redis Cache', description: 'In-memory data store' },
  'Application Gateway': { displayName: 'Application Gateway', description: 'Web traffic load balancer' },
};

const CATEGORIES = ['compute', 'database', 'storage', 'serverless', 'cdn', 'load_balancer'] as const;

export interface ServiceInfo {
  id: string;
  name: string;
  displayName: string;
  description: string;
  category: string;
  hasPricing: boolean;
}

export interface ServiceCatalog {
  aws: Record<string, ServiceInfo[]>;
  azure: Record<string, ServiceInfo[]>;
  gcp: Record<string, ServiceInfo[]>;
  meta: {
    awsFetchedAt: string | null;
    azureFetchedAt: string | null;
    gcpFetchedAt: string | null;
  };
}

export function serviceCatalog(): ServiceCatalog {
  const aws = read('aws-prices.json');
  const azure = read('azure-prices.json');

  // --- AWS services ---
  const awsServices = new Map<string, ServiceInfo>();
  for (const item of aws?.prices || []) {
    const code = item.raw?.serviceCode || 'unknown';
    const cat = item.category || 'unknown';
    const meta = AWS_SERVICE_DISPLAY[code] || { displayName: code, description: 'AWS service' };
    if (!awsServices.has(code)) {
      awsServices.set(code, {
        id: code,
        name: code,
        displayName: meta.displayName,
        description: meta.description,
        category: cat,
        hasPricing: true,
      });
    }
  }

  const awsByCategory: Record<string, ServiceInfo[]> = {};
  for (const cat of CATEGORIES) {
    awsByCategory[cat] = [];
  }
  for (const svc of awsServices.values()) {
    if (awsByCategory[svc.category]) {
      awsByCategory[svc.category].push(svc);
    }
  }

  // --- Azure services ---
  const azureServices = new Map<string, ServiceInfo>();
  for (const item of azure?.prices || []) {
    const name = item.serviceName || 'unknown';
    const cat = AZURE_SERVICE_CATEGORY[name] || 'other';
    if (cat === 'other') continue; // skip services that don't map to our categories
    const meta = AZURE_SERVICE_DISPLAY[name] || { displayName: name, description: 'Azure service' };
    if (!azureServices.has(name)) {
      azureServices.set(name, {
        id: name,
        name: name,
        displayName: meta.displayName,
        description: meta.description,
        category: cat,
        hasPricing: true,
      });
    }
  }

  const azureByCategory: Record<string, ServiceInfo[]> = {};
  for (const cat of CATEGORIES) {
    azureByCategory[cat] = [];
  }
  for (const svc of azureServices.values()) {
    if (azureByCategory[svc.category]) {
      azureByCategory[svc.category].push(svc);
    }
  }

  // --- GCP services (no cached data yet) ---
  const gcpByCategory: Record<string, ServiceInfo[]> = {};
  for (const cat of CATEGORIES) {
    gcpByCategory[cat] = [];
  }

  return {
    aws: awsByCategory,
    azure: azureByCategory,
    gcp: gcpByCategory,
    meta: {
      awsFetchedAt: aws?.fetchedAt || null,
      azureFetchedAt: azure?.fetchedAt || null,
      gcpFetchedAt: null,
    },
  };
}
