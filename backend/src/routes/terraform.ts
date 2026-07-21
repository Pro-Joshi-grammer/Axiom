import { Router } from 'express';
import { generateTerraformCode } from '../lib/terraformGenerator.js';

const router = Router();

// POST /api/terraform/generate
router.post('/terraform/generate', (req, res) => {
  try {
    const { nodes, provider } = req.body;
    if (!nodes || !Array.isArray(nodes)) {
      return res.status(400).json({ error: { code: 'INVALID_INPUT', message: 'Nodes array required' } });
    }
    const terraform = generateTerraformCode(nodes, provider || 'aws');
    res.json({ terraform });
  } catch (err: any) {
    res.status(500).json({ error: { code: 'TERRAFORM_ERROR', message: err.message } });
  }
});

export default router;
