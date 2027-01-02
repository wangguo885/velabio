import { spawn } from 'node:child_process';

const BASE = process.env.BASE_URL || 'https://velabio.vercel.app';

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
  console.log(`[verify-prod] Checking ${BASE}`);
  await runNodeScript('qa/verify-seo.mjs');
  await runNodeScript('qa/verify-funnel.mjs');
  const healthRes = await fetch(`${BASE}/api/health`);
  if (!healthRes.ok) {
    throw new Error(`/api/health returned HTTP ${healthRes.status}`);
  }
  const health = await healthRes.json();
  console.log('[verify-prod] /api/health:', JSON.stringify(health));
  console.log('[verify-prod] PASS — live production verified.');
}

main().catch((err) => {
  console.error('[verify-prod] FAIL:', err);
  process.exit(1);
});
