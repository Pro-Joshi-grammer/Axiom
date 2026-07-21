// —— backend/src/server.ts ——
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import priceRouter from './routes/price.js';
import pricingRouter from './routes/pricing.js';
import instructRouter from './routes/instruct.js';
import explainRouter from './routes/explain.js';
import reviewRouter from './routes/review.js';
import registryRouter from './routes/registry.js';
import templatesRouter from './routes/templates.js';
import terraformRouter from './routes/terraform.js';
import { rateLimiter } from './middleware/rateLimiter.js';
import { loadAwsPrices } from './adapters/aws.js';
import { loadAzurePrices } from './adapters/azure.js';
import { loadGcpPrices } from './adapters/gcp.js';
import fs from 'node:fs';
import path from 'path';
import { fileURLToPath } from 'url';

// ---- ES‑module version of __dirname ----
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// ----------------------------------------

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Load provider caches asynchronously on boot
Promise.all([loadAwsPrices(), loadAzurePrices(), loadGcpPrices()])
  .then(() => console.log('[Server] Provider pricing caches loaded successfully'))
  .catch((err) => console.error('[Server] Cache preload warning:', err));

// ---- Rate‑limiter on AI route ----
app.use('/api/instruct', rateLimiter);
// ----------------------------------

// ---- API routes ----
app.use('/api', priceRouter);
app.use('/api', pricingRouter);
app.use('/api', instructRouter);
app.use('/api', explainRouter);
app.use('/api', reviewRouter);
app.use('/api', registryRouter);
app.use('/api', templatesRouter);
app.use('/api', terraformRouter);
// --------------------

// ---- Simple health check ----
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date() });
});
// -----------------------------

// ---- Serve the built front‑end (if it exists) ----
// Search upward for frontend/dist so this works from both src/ and dist/.
let frontendDir = __dirname;
while (!fs.existsSync(path.join(frontendDir, 'frontend', 'dist', 'index.html'))) {
  const parent = path.dirname(frontendDir);
  if (parent === frontendDir) { frontendDir = ''; break; }
  frontendDir = parent;
}
const frontendPath = frontendDir ? path.join(frontendDir, 'frontend', 'dist') : path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendPath));

// For a SPA we want every unknown request to return index.html
app.get('*', (_req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});
// --------------------------------------------------

app.listen(port, () => {
  console.log(`Backend server is running on http://localhost:${port}`);
});
