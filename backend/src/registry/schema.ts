export type ProviderType = 'aws' | 'azure' | 'gcp';

export type CategoryTaxonomy =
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

export interface ConfigurationSchemaField {
  key: string;
  label: string;
  type: 'select' | 'number' | 'boolean' | 'text';
  options?: { value: string; label: string }[];
  default?: string | number | boolean;
  unit?: string;
}

export interface RegionDefinition {
  id: string;
  name: string;
  displayName: string;
  provider: ProviderType;
  location: string;
}

export interface ServiceDefinition {
  id: string;
  serviceId?: string;
  provider: ProviderType;
  category: CategoryTaxonomy;
  serviceCode: string;
  pricingIdentifier?: string;
  displayName: string;
  description: string;
  icon?: string;
  terraformResource: string;
  terraformIdentifier?: string;
  supportsRegions: string[];
  supportedRegions?: string[];
  configurationSchema: ConfigurationSchemaField[];
  pricingStrategy: 'supported' | 'free' | 'coming_soon';
  pricingStatus?: 'SUPPORTED' | 'FREE' | 'COMING_SOON' | 'NOT_APPLICABLE';
  status: 'active' | 'beta' | 'deprecated';
  aiTags: string[];
  alternatives?: string[]; // Cross-cloud alternative service IDs
  managed?: boolean;
  serverless?: boolean;
  supportsAutoscaling?: boolean;
  aliases: string[];
  bestFor?: string;
  strengths?: string[];
  weaknesses?: string[];
}
