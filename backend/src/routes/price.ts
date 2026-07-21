import { Router } from 'express';
import { calculateCompareClouds, calculateGraphCost, getPricingData } from '../lib/pricingEngine.js';
import { pricingCatalog, serviceCatalog } from '../lib/pricingCatalog.js';
import { validateGraph } from '../lib/graphValidation.js';

const r = Router();

r.get('/pricing', (_, s) => s.json(getPricingData()));
r.get('/catalog', (_, s) => s.json(pricingCatalog()));
r.get('/service-catalog', (_, s) => s.json(serviceCatalog()));

export default r;
