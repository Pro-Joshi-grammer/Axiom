import { Router } from 'express';
import { calculateGraphPricing, calculateSingleNodePrice } from '../lib/pricingEngine.js';
import { validateGraph } from '../lib/graphValidation.js';

const router = Router();

// POST /api/pricing/calculate
router.post('/pricing/calculate', (req, res) => {
  try {
    const result = calculateSingleNodePrice(req.body);
    res.json(result);
  } catch (err: any) {
    if (err.message && err.message.startsWith('region_unsupported:')) {
      const [_, serviceId, supportedRegionsStr] = err.message.split(':');
      return res.status(400).json({
        error: 'region_unsupported',
        serviceId,
        supportedRegions: supportedRegionsStr.split(','),
      });
    }
    console.error('[Pricing API Exception]', err);
    res.status(500).json({ error: { code: 'PRICING_ERROR', message: 'Unable to calculate pricing for this service. This service may not yet support live pricing.' } });
  }
});

// POST /api/price (Graph pricing with comparison)
router.post('/price', (req, res) => {
  try {
    const graph = req.body;
    if (!graph || !Array.isArray(graph.nodes)) {
      return res.status(400).json({ error: { code: 'INVALID_GRAPH', message: 'Graph nodes array required' } });
    }
    const v = validateGraph(graph);
    if (!v.valid) {
      return res.status(400).json({ error: { code: 'INVALID_GRAPH', message: v.error } });
    }
    const result = calculateGraphPricing(graph);
    res.json(result);
  } catch (err: any) {
    if (err.message && err.message.startsWith('region_unsupported:')) {
      const [_, serviceId, supportedRegionsStr] = err.message.split(':');
      return res.status(400).json({
        error: 'region_unsupported',
        serviceId,
        supportedRegions: supportedRegionsStr.split(','),
      });
    }
    console.error('[Price API Exception]', err);
    res.status(500).json({ error: { code: 'PRICING_ERROR', message: 'Unable to calculate pricing for this service. This service may not yet support live pricing.' } });
  }
});

export default router;
