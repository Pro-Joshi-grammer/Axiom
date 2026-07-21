import { Router, Request, Response } from 'express';
import { explainNode } from '../../../ai-contract/index.js';

const router = Router();

router.post('/explain-node', async (req: Request, res: Response) => {
  const { category, provider, tier, label } = req.body;

  if (!category || !provider || !tier) {
    return res.status(400).json({ error: 'category, provider, and tier are required' });
  }

  try {
    const result = await explainNode(category, provider, tier, label);
    res.json(result);
  } catch (err: any) {
    console.error('[explain-node] Error:', err.message);
    // Return a static fallback explanation
    const staticExplanations: Record<string, string> = {
      compute: `Virtual machines on ${provider.toUpperCase()} (${tier} tier) to execute server logic, APIs, and host custom software. Scales up for high concurrent workloads.`,
      database: `Relational database storage backing application structures. Preserves data reliability, consistency, and query optimization on managed ${provider.toUpperCase()} SQL database engine.`,
      storage: `Secure and highly available object store bucket. Best suited for user profile pictures, uploads, video streams, or static bundle hostings.`,
      serverless: `Event-driven stateless functions that execute code on-demand. Great for task automation and lightweight APIs, preventing paying for idle instances.`,
      cdn: `Edge distribution caching nodes that speed up asset loading worldwide, reducing application server latency and egress traffic overhead.`,
      load_balancer: `Distributes client requests symmetrically across downstream VMs or stateless functions, preventing congestion and maintaining system durability.`,
    };
    res.json({ explanation: staticExplanations[category] || `${label || category} service node configured on ${provider.toUpperCase()} using the ${tier} tier.` });
  }
});

export default router;
