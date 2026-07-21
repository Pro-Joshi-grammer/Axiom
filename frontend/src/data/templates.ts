/**
 * Template graph definitions (Milestone 8/18).
 * Each template is a pure graph (nodes + edges) without x/y positions.
 * Auto-layout runs on load to assign positions.
 * Templates can be authored/edited without a frontend release.
 */

import type { Category } from '../api';

export interface TemplateNode {
  id: string;
  category: Category;
  provider: string;
  tier: 'small' | 'medium' | 'large';
  label: string;
  serviceName?: string;
}

export interface TemplateEdge {
  from: string;
  to: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  tags: string[];
  graph: {
    nodes: TemplateNode[];
    edges: TemplateEdge[];
  };
}

// Provider placeholder — gets replaced with user's selected provider at load time
const P = '__PROVIDER__';

export const TEMPLATES: Template[] = [
  {
    id: '3tier',
    name: '3-Tier Web App',
    description: 'Classic web architecture with CDN, load balancer, app servers, and database',
    tags: ['web', 'classic', 'production'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'lb-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'Load Balancer' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'App Server' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Database' },
        { id: 'store-1', category: 'storage', provider: P, tier: 'small', label: 'Storage' },
      ],
      edges: [
        { from: 'cdn-1', to: 'lb-1' },
        { from: 'lb-1', to: 'app-1' },
        { from: 'app-1', to: 'db-1' },
        { from: 'app-1', to: 'store-1' },
      ],
    },
  },
  {
    id: 'microservices',
    name: 'Microservices',
    description: 'Microservices architecture with API gateway, multiple services, and individual databases',
    tags: ['microservices', 'scalable', 'production'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'svc-1', category: 'compute', provider: P, tier: 'medium', label: 'Auth Service' },
        { id: 'svc-2', category: 'compute', provider: P, tier: 'medium', label: 'Order Service' },
        { id: 'svc-3', category: 'compute', provider: P, tier: 'medium', label: 'User Service' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'User DB' },
        { id: 'db-2', category: 'database', provider: P, tier: 'medium', label: 'Order DB' },
        { id: 'cache-1', category: 'serverless', provider: P, tier: 'small', label: 'Cache' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'svc-1' },
        { from: 'gw-1', to: 'svc-2' },
        { from: 'gw-1', to: 'svc-3' },
        { from: 'svc-1', to: 'db-1' },
        { from: 'svc-2', to: 'db-2' },
        { from: 'svc-3', to: 'db-1' },
        { from: 'svc-2', to: 'cache-1' },
      ],
    },
  },
  {
    id: 'healthcare',
    name: 'Healthcare Platform',
    description: 'HIPAA-ready architecture with WAF, auth, audit logging, and encrypted storage',
    tags: ['healthcare', 'hipaa', 'security'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'waf-1', category: 'security', provider: P, tier: 'small', label: 'WAF' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'App Server' },
        { id: 'app-2', category: 'compute', provider: P, tier: 'medium', label: 'Auth Service' },
        { id: 'db-1', category: 'database', provider: P, tier: 'large', label: 'Patient DB' },
        { id: 'db-2', category: 'database', provider: P, tier: 'medium', label: 'Audit DB' },
        { id: 'store-1', category: 'storage', provider: P, tier: 'small', label: 'Object Storage' },
        { id: 'cache-1', category: 'serverless', provider: P, tier: 'small', label: 'Cache' },
        { id: 'log-1', category: 'monitoring', provider: P, tier: 'small', label: 'Logging' },
      ],
      edges: [
        { from: 'cdn-1', to: 'waf-1' },
        { from: 'waf-1', to: 'gw-1' },
        { from: 'gw-1', to: 'app-1' },
        { from: 'gw-1', to: 'app-2' },
        { from: 'app-1', to: 'db-1' },
        { from: 'app-1', to: 'db-2' },
        { from: 'app-2', to: 'db-1' },
        { from: 'app-1', to: 'store-1' },
        { from: 'app-1', to: 'cache-1' },
        { from: 'app-1', to: 'log-1' },
      ],
    },
  },
  {
    id: 'saas',
    name: 'AI SaaS',
    description: 'AI-powered SaaS platform with inference engine, queue, vector DB, and caching',
    tags: ['ai', 'saas', 'inference'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'App Server' },
        { id: 'ai-1', category: 'compute', provider: P, tier: 'large', label: 'AI Inference' },
        { id: 'q-1', category: 'serverless', provider: P, tier: 'small', label: 'Queue' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Vector DB' },
        { id: 'cache-1', category: 'serverless', provider: P, tier: 'small', label: 'Cache' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'app-1' },
        { from: 'app-1', to: 'ai-1' },
        { from: 'ai-1', to: 'q-1' },
        { from: 'q-1', to: 'db-1' },
        { from: 'app-1', to: 'cache-1' },
      ],
    },
  },
  {
    id: 'streaming',
    name: 'Streaming Platform',
    description: 'Video streaming with processing pipeline, multiple storage backends, and CDN',
    tags: ['streaming', 'video', 'media'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'medium', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'App Server' },
        { id: 'proc-1', category: 'compute', provider: P, tier: 'large', label: 'Video Processor' },
        { id: 'q-1', category: 'serverless', provider: P, tier: 'small', label: 'Queue' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Metadata DB' },
        { id: 'store-1', category: 'storage', provider: P, tier: 'medium', label: 'Video Storage' },
        { id: 'store-2', category: 'storage', provider: P, tier: 'small', label: 'Thumbnail Storage' },
        { id: 'cache-1', category: 'serverless', provider: P, tier: 'small', label: 'Cache' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'app-1' },
        { from: 'app-1', to: 'proc-1' },
        { from: 'proc-1', to: 'q-1' },
        { from: 'q-1', to: 'db-1' },
        { from: 'proc-1', to: 'store-1' },
        { from: 'proc-1', to: 'store-2' },
        { from: 'app-1', to: 'cache-1' },
      ],
    },
  },
  {
    id: 'serverless-api',
    name: 'Serverless API',
    description: 'Fully serverless API with functions, API gateway, and managed database',
    tags: ['serverless', 'api', 'cost-effective'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'fn-1', category: 'serverless', provider: P, tier: 'medium', label: 'API Handler' },
        { id: 'fn-2', category: 'serverless', provider: P, tier: 'small', label: 'Auth Function' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Database' },
        { id: 'store-1', category: 'storage', provider: P, tier: 'small', label: 'Storage' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'fn-1' },
        { from: 'gw-1', to: 'fn-2' },
        { from: 'fn-1', to: 'db-1' },
        { from: 'fn-1', to: 'store-1' },
      ],
    },
  },
  {
    id: 'event-driven',
    name: 'Event-Driven System',
    description: 'Event-driven architecture with message queues, processors, and analytics',
    tags: ['events', 'async', 'messaging'],
    graph: {
      nodes: [
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'Event Producer' },
        { id: 'q-1', category: 'serverless', provider: P, tier: 'medium', label: 'Event Queue' },
        { id: 'proc-1', category: 'serverless', provider: P, tier: 'medium', label: 'Event Processor' },
        { id: 'proc-2', category: 'serverless', provider: P, tier: 'small', label: 'Notification Worker' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Event Store' },
        { id: 'db-2', category: 'database', provider: P, tier: 'small', label: 'Analytics DB' },
      ],
      edges: [
        { from: 'gw-1', to: 'app-1' },
        { from: 'app-1', to: 'q-1' },
        { from: 'q-1', to: 'proc-1' },
        { from: 'q-1', to: 'proc-2' },
        { from: 'proc-1', to: 'db-1' },
        { from: 'proc-1', to: 'db-2' },
      ],
    },
  },
  {
    id: 'chat',
    name: 'Chat App',
    description: 'Real-time chat application with WebSocket server, presence cache, and message store',
    tags: ['chat', 'realtime', 'websocket'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'Chat Server' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Messages DB' },
        { id: 'cache-1', category: 'serverless', provider: P, tier: 'small', label: 'Presence Cache' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'app-1' },
        { from: 'app-1', to: 'db-1' },
        { from: 'app-1', to: 'cache-1' },
      ],
    },
  },
  {
    id: 'fintech',
    name: 'Fintech Platform',
    description: 'Financial services platform with WAF, payment processing, ledger, and audit trail',
    tags: ['fintech', 'payments', 'compliance'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'waf-1', category: 'security', provider: P, tier: 'small', label: 'WAF' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'Payment Service' },
        { id: 'app-2', category: 'compute', provider: P, tier: 'medium', label: 'Ledger Service' },
        { id: 'db-1', category: 'database', provider: P, tier: 'large', label: 'Transaction DB' },
        { id: 'db-2', category: 'database', provider: P, tier: 'medium', label: 'Analytics DB' },
        { id: 'q-1', category: 'serverless', provider: P, tier: 'small', label: 'Event Queue' },
      ],
      edges: [
        { from: 'cdn-1', to: 'waf-1' },
        { from: 'waf-1', to: 'gw-1' },
        { from: 'gw-1', to: 'app-1' },
        { from: 'gw-1', to: 'app-2' },
        { from: 'app-1', to: 'db-1' },
        { from: 'app-2', to: 'db-1' },
        { from: 'app-2', to: 'db-2' },
        { from: 'app-1', to: 'q-1' },
      ],
    },
  },
  {
    id: 'rag',
    name: 'RAG Stack',
    description: 'Retrieval-Augmented Generation stack with embedding service, vector DB, and object storage',
    tags: ['ai', 'rag', 'embeddings', 'llm'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: P, tier: 'small', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: P, tier: 'medium', label: 'API Gateway' },
        { id: 'app-1', category: 'compute', provider: P, tier: 'medium', label: 'App Server' },
        { id: 'emb-1', category: 'compute', provider: P, tier: 'large', label: 'Embedding Service' },
        { id: 'db-1', category: 'database', provider: P, tier: 'medium', label: 'Vector DB' },
        { id: 'store-1', category: 'storage', provider: P, tier: 'small', label: 'Object Storage' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'app-1' },
        { from: 'app-1', to: 'emb-1' },
        { from: 'emb-1', to: 'db-1' },
        { from: 'app-1', to: 'store-1' },
      ],
    },
  },
];

import type { GraphEdge, Provider } from '../api';

const DEFAULT_SERVICES: Record<string, Record<string, { serviceName: string; region: string }>> = {
  aws: {
    compute: { serviceName: 'aws-ec2', region: 'us-east-1' },
    database: { serviceName: 'aws-rds', region: 'us-east-1' },
    storage: { serviceName: 'aws-s3', region: 'us-east-1' },
    serverless: { serviceName: 'aws-lambda', region: 'us-east-1' },
    cdn: { serviceName: 'aws-cloudfront', region: 'us-east-1' },
    load_balancer: { serviceName: 'aws-elb', region: 'us-east-1' },
    security: { serviceName: 'aws-waf', region: 'us-east-1' },
    monitoring: { serviceName: 'aws-cloudwatch', region: 'us-east-1' },
  },
  azure: {
    compute: { serviceName: 'azure-vm', region: 'eastus' },
    database: { serviceName: 'azure-postgres', region: 'eastus' },
    storage: { serviceName: 'azure-blob', region: 'eastus' },
    serverless: { serviceName: 'azure-functions', region: 'eastus' },
    cdn: { serviceName: 'azure-cdn', region: 'eastus' },
    load_balancer: { serviceName: 'azure-load-balancer', region: 'eastus' },
    security: { serviceName: 'azure-keyvault', region: 'eastus' },
    monitoring: { serviceName: 'azure-monitor', region: 'eastus' },
  },
  gcp: {
    compute: { serviceName: 'gcp-compute', region: 'us-east1' },
    database: { serviceName: 'gcp-cloud-sql', region: 'us-east1' },
    storage: { serviceName: 'gcp-gcs', region: 'us-east1' },
    serverless: { serviceName: 'gcp-cloud-run', region: 'us-east1' },
    cdn: { serviceName: 'gcp-cloud-cdn', region: 'us-east1' },
    load_balancer: { serviceName: 'gcp-load-balancer', region: 'us-east1' },
    security: { serviceName: 'gcp-kms', region: 'us-east1' },
    monitoring: { serviceName: 'gcp-cloud-monitoring', region: 'us-east1' },
  },
};

/**
 * Resolve a template: replaces __PROVIDER__ with the given provider.
 */
export function resolveTemplate(
  template: Template,
  provider: Provider
): { nodes: any[]; edges: GraphEdge[] } {
  return {
    nodes: template.graph.nodes.map((n) => {
      const nodeProvider = (n.provider === '__PROVIDER__' ? provider : n.provider) as Provider;
      const def = DEFAULT_SERVICES[nodeProvider]?.[n.category] || { serviceName: `${nodeProvider}-${n.category}`, region: 'us-east-1' };
      return {
        ...n,
        provider: nodeProvider,
        serviceName: n.serviceName || def.serviceName,
        region: (n as any).region || def.region,
      };
    }),
    edges: [...template.graph.edges],
  };
}
