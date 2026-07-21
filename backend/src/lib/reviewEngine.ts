import type { CategoryTaxonomy, ProviderType } from '../registry/schema.js';

export interface ReviewGraphNode {
  id: string;
  label: string;
  category: CategoryTaxonomy;
  provider: ProviderType;
  tier?: 'small' | 'medium' | 'large';
  region?: string;
  config?: Record<string, any>;
}

export interface ReviewGraphEdge {
  from: string;
  to: string;
}

export interface ArchitectureFinding {
  severity: 'high' | 'medium' | 'low';
  nodeId?: string;
  issue: string;
  suggestion: string;
}

export interface CapacityEvolutionItem {
  users: string;
  recommendation: string;
  confidence: 'High' | 'Medium' | 'Low';
  assumptions?: string;
}

export interface ReviewResult {
  overallScore: number;
  scores: { label: string; score: number }[];
  findings: ArchitectureFinding[];
  recommendations: string[];
  evolution: CapacityEvolutionItem[];
  assumptions: string;
}

export function evaluateArchitecture(nodes: ReviewGraphNode[], edges: ReviewGraphEdge[]): ReviewResult {
  const findings: ArchitectureFinding[] = [];
  const recommendations: string[] = [];

  const hasLB = nodes.some((n) => n.category === 'load_balancer');
  const hasDB = nodes.some((n) => n.category === 'database');
  const hasCache = nodes.some((n) => n.category === 'serverless' || n.label.toLowerCase().includes('cache') || n.label.toLowerCase().includes('redis'));
  const hasCDN = nodes.some((n) => n.category === 'cdn');
  const hasWAF = nodes.some((n) => n.category === 'security' || n.label.toLowerCase().includes('waf'));
  const computeNodes = nodes.filter((n) => n.category === 'compute');

  // Rule 1: Single point of failure in compute
  if (computeNodes.length === 1 && !hasLB) {
    findings.push({
      severity: 'high',
      nodeId: computeNodes[0].id,
      issue: 'Single compute instance without load balancer',
      suggestion: 'Add a load balancer and deploy compute instances across multi-AZ for high availability.',
    });
  }

  // Rule 2: Uncached database queries
  if (hasDB && !hasCache) {
    findings.push({
      severity: 'medium',
      issue: 'Database queries are not cached',
      suggestion: 'Introduce Redis / ElastiCache to offload read traffic from the primary database.',
    });
  }

  // Rule 3: Missing CDN for media/web assets
  if (!hasCDN) {
    findings.push({
      severity: 'low',
      issue: 'No Content Delivery Network (CDN) detected',
      suggestion: 'Add CloudFront or Cloud CDN to accelerate static asset distribution globally.',
    });
  }

  // Rule 4: Missing WAF protection for public entry
  if (!hasWAF && (hasLB || computeNodes.length > 0)) {
    findings.push({
      severity: 'medium',
      issue: 'No Web Application Firewall (WAF)',
      suggestion: 'Attach WAF to load balancer / API Gateway to protect against SQLi, XSS, and DDoS attacks.',
    });
  }

  // Score calculation
  let reliability = 85;
  let security = 80;
  let scalability = 85;
  let maintainability = 88;
  let costEfficiency = 78;

  if (!hasLB) reliability -= 15;
  if (!hasWAF) security -= 15;
  if (!hasCache) scalability -= 15;
  if (nodes.length > 8) maintainability -= 10;

  const overallScore = Math.round((reliability + security + scalability + maintainability + costEfficiency) / 5);

  recommendations.push('Implement automated backups for database nodes with 7-day retention.');
  recommendations.push('Configure CloudWatch / Azure Monitor alert thresholds for CPU utilization > 80%.');

  // Capacity & Evolution Insights (Milestone 19)
  const evolution: CapacityEvolutionItem[] = [
    {
      users: '1k - 10k DAU',
      recommendation: 'Current architecture supports current load comfortably. Baseline cost remains optimal.',
      confidence: 'High',
      assumptions: 'Assumes average request payload < 100KB and 5% peak concurrency.',
    },
    {
      users: '50k - 100k DAU',
      recommendation: 'Database CPU utilization will exceed 70%. Scale database to Multi-AZ or enable read replicas.',
      confidence: 'High',
      assumptions: 'Read-to-write ratio of 80:20.',
    },
    {
      users: '500k+ DAU',
      recommendation: 'Migrate to microservices architecture with dedicated message queues (SQS/PubSub) and Redis caching layer.',
      confidence: 'Medium',
      assumptions: 'Requires decoupling application logic into stateless containerized microservices.',
    },
  ];

  return {
    overallScore,
    scores: [
      { label: 'Reliability', score: Math.max(0, reliability) },
      { label: 'Security', score: Math.max(0, security) },
      { label: 'Scalability', score: Math.max(0, scalability) },
      { label: 'Maintainability', score: Math.max(0, maintainability) },
      { label: 'Cost Efficiency', score: Math.max(0, costEfficiency) },
    ],
    findings,
    recommendations,
    evolution,
    assumptions: 'Evaluated using industry standard cloud architecture best practices for high-availability systems.',
  };
}
