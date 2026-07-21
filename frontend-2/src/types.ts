export type Provider = 'aws' | 'azure' | 'gcp';
export type Category = 'compute' | 'database' | 'storage' | 'serverless' | 'cdn' | 'load_balancer';
export type Tier = 'small' | 'medium' | 'large';

export interface ArchitectNode {
  id: string;
  type?: string;
  position: { x: number; y: number };
  data: {
    label: string;
    provider: Provider;
    category: Category;
    tier: Tier;
    monthlyCost: number;
  };
}

export interface ArchitectEdge {
  id: string;
  source: string;
  target: string;
}

export interface Project {
  id: string;
  name: string;
  nodes: number;
  cost: number;
  updated: string;
  providers: Provider[];
}

export interface Template {
  id: string;
  label: string;
  desc: string;
  services: number;
  icon: string;
}

export interface ProviderInfo {
  color: string;
  label: string;
  glyph: string;
}