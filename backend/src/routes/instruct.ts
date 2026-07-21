import { Router, Request, Response } from 'express';
import { instruct } from '../../../ai-contract/index.js';
import { validateGraph } from '../lib/graphValidation.js';

const router = Router();

// ponytail: lazy off-topic heuristic. Upgrade to a lightweight classifier if false negatives annoy users.
const OFF_TOPIC_RE = /\b(weather|recipe|joke|movie|song|poem|news|stock|crypto|bitcoin|football|nba|recipe|cook|diet|travel|hotel|flight|restaurant|menu|food)\b/i;

router.post('/instruct', async (req: Request, res: Response) => {
  const { graph, instruction } = req.body;
  console.log(`[instruct] Request received: instruction="${instruction.slice(0, 80)}${instruction.length > 80 ? '...' : ''}", graphNodes=${graph?.nodes?.length ?? 0}`);

  if (!instruction || typeof instruction !== 'string') {
    console.log('[instruct] 400: missing instruction');
    return res.status(400).json({ error: 'Instruction is required and must be a string' });
  }

  if (OFF_TOPIC_RE.test(instruction)) {
    console.log('[instruct] 400: off-topic detected');
    return res.status(400).json({ error: 'Instruction appears off-topic. Please ask about cloud architecture, pricing, or infrastructure design.' });
  }

  // Validate incoming graph if provided
  if (graph) {
    const v = validateGraph(graph);
    if (!v.valid) {
      console.log(`[instruct] 400: invalid graph: ${v.error}`);
      return res.status(400).json({ error: `Invalid graph: ${v.error}` });
    }
  }

  const sessionId = (req.header('X-Session-Id') || '').trim();
  console.log(`[instruct] Calling ai-contract with sessionId=${sessionId || 'none'}`);
  try {
    const result = await instruct(graph, instruction, sessionId);
    console.log(`[instruct] Success: explanation length=${result.explanation?.length ?? 0}, hasGraph=${!!result.graph}`);
    return res.json(result);
  } catch (err: any) {
    console.error('[instruct] 500 route error:', err.message, err.stack);
    return res.status(500).json({ error: err.message || 'Failed to process instruction' });
  }
});

export default router;
