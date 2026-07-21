/**
 * Project‑wide barrel for the standalone AI contract module.
 *
 * The fully‑implemented contract lives in the `ai-contract/` folder and is
 * compiled to JavaScript (`dist`) when its own `tsconfig.json` runs. Exporting it
 * from the repository root makes it easy for the main application to import
 * without needing a relative path that climbs out of `src` directories.
 */
export * from './ai-contract/index.js';

