import { Router } from 'express';
import { getRegistryServices, getRegistryServiceById, getRegistryRegions } from '../registry/index.js';
import type { ProviderType, CategoryTaxonomy } from '../registry/schema.js';

const router = Router();

// GET /api/providers
router.get('/providers', (_req, res) => {
  res.json([
    { id: 'aws', name: 'Amazon Web Services', color: '#FF9900' },
    { id: 'azure', name: 'Microsoft Azure', color: '#0078D4' },
    { id: 'gcp', name: 'Google Cloud Platform', color: '#4285F4' },
  ]);
});

// GET /api/providers/:provider/regions
router.get('/providers/:provider/regions', (req, res) => {
  const provider = req.params.provider as ProviderType;
  const regions = getRegistryRegions(provider);
  res.json(regions);
});

// GET /api/providers/:provider/services
router.get('/providers/:provider/services', (req, res) => {
  const provider = req.params.provider as ProviderType;
  const category = req.query.category as CategoryTaxonomy | undefined;
  const services = getRegistryServices(provider, category);
  res.json(services);
});

// GET /api/service/:id/configurations
router.get('/service/:id/configurations', (req, res) => {
  const svc = getRegistryServiceById(req.params.id);
  if (!svc) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Service not found in registry' } });
  }
  res.json(svc.configurationSchema);
});

// GET /api/services/:serviceId/supported-regions
router.get('/services/:serviceId/supported-regions', (req, res) => {
  const svc = getRegistryServiceById(req.params.serviceId);
  if (!svc) {
    return res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Service not found in registry' } });
  }
  const regions = getRegistryRegions(svc.provider).filter((r) =>
    (svc.supportedRegions || svc.supportsRegions || []).includes(r.id)
  );
  res.json(regions);
});

// GET /api/registry
router.get('/registry', (_req, res) => {
  const services = getRegistryServices();
  const regions = getRegistryRegions();
  res.json({ services, regions });
});

export default router;
