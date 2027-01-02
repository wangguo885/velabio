import { spawn } from 'node:child_process';
import path from 'node:path';

const PORT = 3099;
const HOST = '127.0.0.1';
const BASE = `http://${HOST}:${PORT}`;
const NEXT_BIN = path.resolve('node_modules', 'next', 'dist', 'bin', 'next');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {}
    await sleep(350);
  }
  throw new Error(`Timed out waiting for local server at ${url}`);
}

function runNodeScript(scriptPath) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath], {
      stdio: 'inherit',
      env: { ...process.env, BASE_URL: BASE },
    });
    child.on('error', reject);
    child.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${scriptPath} exited with code ${code}`));
    });
  });
}

async function main() {
  const server = spawn(process.execPath, [NEXT_BIN, 'start', '-p', String(PORT), '-H', HOST], {
    stdio: 'ignore',
    env: { ...process.env, NODE_ENV: 'production' },
  });

  try {
    await waitForServer(`${BASE}/api/health`);
    await runNodeScript('qa/verify-seo.mjs');
    await runNodeScript('qa/verify-funnel.mjs');
    await runNodeScript('qa/verify-e2e.mjs');
    console.log('[verify-local] PASS — all local SEO, funnel, and E2E checks succeeded.');
  } finally {
    if (!server.killed) {
      server.kill('SIGTERM');
      await sleep(300);
      if (server.exitCode === null) {
        server.kill('SIGKILL');
      }
    }
  }
}

main().catch((err) => {
  console.error('[verify-local] FAIL:', err);
  process.exit(1);
});
