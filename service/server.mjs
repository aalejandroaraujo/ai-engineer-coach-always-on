/*---------------------------------------------------------------------------------------------
 *  Standalone always-on dashboard server.
 *
 *  Serves the AI Engineer Coach dashboard from the prebuilt, vscode-free canvas
 *  host (dist/canvas-host.cjs) on a fixed loopback port, with live re-parse on
 *  log-file changes. No Copilot SDK, no VS Code required.
 *
 *  Build first:  npm run build
 *  Run:          node service/server.mjs           (default http://127.0.0.1:7878)
 *  Custom port:  COACH_PORT=9000 node service/server.mjs
 *--------------------------------------------------------------------------------------------*/

import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, '..');
const distDir = path.join(repoRoot, 'dist');
const hostCjsPath = path.join(distDir, 'canvas-host.cjs');

// Loopback only — the host itself rejects any request whose Host header is not
// 127.0.0.1, so binding elsewhere would just produce 403s anyway.
const HOST = '127.0.0.1';
const PORT = Number(process.env.COACH_PORT) || 7878;

if (!fs.existsSync(hostCjsPath)) {
  console.error(`Canvas host bundle not found at ${hostCjsPath}\nBuild it first:  npm run build`);
  process.exit(1);
}

const { createCanvasHost } = require(hostCjsPath);

const host = createCanvasHost({
  distDir,
  repoName: path.basename(repoRoot),
  watch: true,            // re-parse when log files change
  watchDebounceMs: 4000,  // collapse bursts of edits into one re-parse
});
host.start();

const server = http.createServer((req, res) => host.handle(req, res));

server.listen(PORT, HOST, () => {
  console.log(`AI Engineer Coach dashboard:  http://${HOST}:${PORT}`);
  console.log('Live mode: log changes re-parse automatically. Ctrl+C to stop.');
});

function shutdown() {
  try { host.dispose(); } catch { /* ignore */ }
  server.close(() => process.exit(0));
  // Don't hang forever if a connection is wedged.
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
