import { Router, Request, Response } from 'express';
import { evaluateArchitecture } from '../lib/reviewEngine.js';

const router = Router();

router.post('/review', async (req: Request, res: Response) => {
  const { graph } = req.body;
  if (!graph || !Array.isArray(graph.nodes)) {
    return res.status(400).json({ error: { code: 'INVALID_GRAPH', message: 'Graph with nodes array required' } });
  }

  try {
    const result = evaluateArchitecture(graph.nodes, graph.edges || []);
    return res.json(result);
  } catch (err: any) {
    console.error('[review] Route error:', err);
    return res.status(500).json({ error: { code: 'REVIEW_ERROR', message: err.message || 'Failed to process review' } });
  }
});

export default router;
