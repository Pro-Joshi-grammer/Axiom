import type { Provider, ProviderInfo, Project, Template } from '../types';

export const PROVIDER_INFO: Record<Provider, ProviderInfo> = {
  aws:   { color: '#FF9900', label: 'AWS',   glyph: 'A' },
  azure: { color: '#0078D4', label: 'Azure', glyph: 'Az' },
  gcp:   { color: '#4285F4', label: 'GCP',   glyph: 'G' },
};

export const PROJECTS: Project[] = [
  { id: '1', name: 'Healthcare API',     nodes: 12, cost: 342,  updated: '2h ago', providers: ['aws', 'azure'] },
  { id: '2', name: 'Ecommerce SaaS',     nodes: 8,  cost: 189,  updated: '1d ago', providers: ['aws'] },
  { id: '3', name: 'Image CDN Platform', nodes: 5,  cost: 67,   updated: '3d ago', providers: ['gcp'] },
  { id: '4', name: 'Microservices Stack', nodes: 15, cost: 523, updated: '5d ago', providers: ['aws', 'azure', 'gcp'] },
  { id: '5', name: 'AI RAG Pipeline',    nodes: 9,  cost: 415,  updated: '6d ago', providers: ['aws', 'gcp'] },
  { id: '6', name: 'Video Streaming',    nodes: 11, cost: 298,  updated: '1w ago', providers: ['aws'] },
];

export const TEMPLATES: Template[] = [
  { id: '3tier',         label: '3-Tier Web App',        desc: 'Web server + app + database',     services: 5,  icon: 'Layers' },
  { id: 'microservices', label: 'Microservices',          desc: 'Container orchestration + API gw', services: 8,  icon: 'GitBranch' },
  { id: 'saas',          label: 'AI SaaS',                desc: 'AI inference + API + queue',       services: 7,  icon: 'Sparkles' },
  { id: 'rag',           label: 'RAG Pipeline',           desc: 'Vector DB + embeddings',          services: 6,  icon: 'Layers' },
  { id: 'streaming',     label: 'Streaming Platform',     desc: 'Video ingest + CDN',               services: 9,  icon: 'Monitor' },
  { id: 'healthcare',    label: 'Healthcare Platform',    desc: 'HIPAA-compliant architecture',     services: 10, icon: 'Shield' },
  { id: 'chat',          label: 'Real-Time Chat',         desc: 'WebSocket messaging + presence',   services: 5,  icon: 'MessageSquare' },
  { id: 'fintech',       label: 'Financial Platform',     desc: 'Payment + ledger + audit',         services: 8,  icon: 'DollarSign' },
];

export const NODE_CATEGORY_META: Record<string, { icon: string; label: string; colors: string[] }> = {
  compute:       { icon: 'Server',      label: 'Compute',        colors: ['#6366F1', '#4F46E5'] },
  database:      { icon: 'Database',    label: 'Database',       colors: ['#06B6D4', '#0891B2'] },
  storage:       { icon: 'HardDrive',   label: 'Storage',        colors: ['#34D399', '#059669'] },
  serverless:    { icon: 'Zap',         label: 'Serverless',     colors: ['#F59E0B', '#D97706'] },
  cdn:           { icon: 'Globe',       label: 'CDN',            colors: ['#EC4899', '#DB2777'] },
  load_balancer: { icon: 'ArrowLeftRight', label: 'Load Balancer', colors: ['#8B5CF6', '#7C3AED'] },
};

export const QUICK_STARTS = [
  { label: 'Optimize my architecture',     icon: 'Zap' },
  { label: 'Reduce monthly cost',          icon: 'TrendingDown' },
  { label: 'Improve security posture',     icon: 'Shield' },
  { label: 'Scale to 1M users',           icon: 'TrendingUp' },
  { label: 'Multi-cloud migration',       icon: 'Layers' },
];

export const MOCK_REVIEW = {
  overallScore: 84,
  scores: [
    { label: 'Reliability',        score: 88, color: '#34D399' },
    { label: 'Security',           score: 76, color: '#F59E0B' },
    { label: 'Performance',        score: 92, color: '#34D399' },
    { label: 'Cost Efficiency',    score: 71, color: '#F59E0B' },
    { label: 'Operational Excellence', score: 85, color: '#34D399' },
  ],
  findings: [
    { issue: 'No load balancer detected',       suggestion: 'Add a load balancer for HA',       severity: 'medium' },
    { issue: 'Single AZ deployment',            suggestion: 'Deploy across multiple AZs',        severity: 'high' },
    { issue: 'No caching layer',                suggestion: 'Add Redis/Memcached',              severity: 'low' },
  ],
  recommendations: [
    'Enable auto-scaling on compute instances',
    'Set up database read replicas',
    'Configure WAF for enhanced security',
  ],
};