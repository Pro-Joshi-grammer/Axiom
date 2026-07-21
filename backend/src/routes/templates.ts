import { Router } from 'express';

const router = Router();

const TEMPLATES_SERVED = [
  {
    id: '3tier',
    name: '3-Tier Web App',
    description: 'Classic web architecture with CDN, load balancer, app servers, and database',
    tags: ['web', 'classic', 'production'],
    graph: {
      nodes: [
        { id: 'cdn-1', category: 'cdn', provider: '__PROVIDER__', tier: 'small', label: 'CDN' },
        { id: 'lb-1', category: 'load_balancer', provider: '__PROVIDER__', tier: 'medium', label: 'Load Balancer' },
        { id: 'app-1', category: 'compute', provider: '__PROVIDER__', tier: 'medium', label: 'App Server' },
        { id: 'db-1', category: 'database', provider: '__PROVIDER__', tier: 'medium', label: 'Database' },
      ],
      edges: [
        { from: 'cdn-1', to: 'lb-1' },
        { from: 'lb-1', to: 'app-1' },
        { from: 'app-1', to: 'db-1' },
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
        { id: 'cdn-1', category: 'cdn', provider: '__PROVIDER__', tier: 'small', label: 'CDN' },
        { id: 'gw-1', category: 'load_balancer', provider: '__PROVIDER__', tier: 'medium', label: 'API Gateway' },
        { id: 'svc-1', category: 'compute', provider: '__PROVIDER__', tier: 'medium', label: 'Auth Service' },
        { id: 'svc-2', category: 'compute', provider: '__PROVIDER__', tier: 'medium', label: 'Order Service' },
        { id: 'db-1', category: 'database', provider: '__PROVIDER__', tier: 'medium', label: 'User DB' },
      ],
      edges: [
        { from: 'cdn-1', to: 'gw-1' },
        { from: 'gw-1', to: 'svc-1' },
        { from: 'gw-1', to: 'svc-2' },
        { from: 'svc-1', to: 'db-1' },
      ],
    },
  },
];

// GET /api/templates
router.get('/templates', (_req, res) => {
  res.json(TEMPLATES_SERVED);
});

export default router;
