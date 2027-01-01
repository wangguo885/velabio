import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const CHROME_CANDIDATES = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const CHROME = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
assert.ok(CHROME, 'Chrome or Edge executable required for headless CDP E2E');

const BASE = process.env.BASE_URL || 'http://127.0.0.1:3099';
const CDP_PORT = 9229;
const SHOTS_DIR = path.resolve('qa/screenshots');
fs.mkdirSync(SHOTS_DIR, { recursive: true });

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitForHttp(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {}
    await sleep(300);
  }
  throw new Error(`Timed out waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new globalThis.WebSocket(wsUrl);
    this.seq = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.exceptions = [];
    this.failedRequests = [];

    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve);
      this.ws.addEventListener('error', reject);
    });

    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
        return;
      }
      if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
        this.consoleErrors.push(msg.params.args.map((a) => a.value ?? a.description).join(' '));
      } else if (msg.method === 'Runtime.exceptionThrown') {
        this.exceptions.push(msg.params.exceptionDetails.text || 'Exception');
      } else if (msg.method === 'Network.responseReceived') {
        const status = msg.params.response.status;
        const url = msg.params.response.url;
        const isLocalVercelAnalytics =
          BASE.includes('127.0.0.1') && url.includes('/_vercel/insights/script.js');
        if (status >= 400 && !url.includes('favicon.ico') && !isLocalVercelAnalytics) {
          this.failedRequests.push(`${status} ${url}`);
        }
      }
    });
  }

  send(method, params = {}) {
    const id = ++this.seq;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Eval error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }

  async screenshot(filePath) {
    const { data } = await this.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(filePath, Buffer.from(data, 'base64'));
  }

  close() {
    this.ws.close();
  }
}

async function run() {
  const userDataDir = path.resolve('qa/.chrome-tmp');
  fs.mkdirSync(userDataDir, { recursive: true });

  const chrome = spawn(
    CHROME,
    [
      '--headless=new',
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${userDataDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      'about:blank',
    ],
    { stdio: 'ignore' }
  );

  let client;
  try {
    const verRes = await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/list`, 15000);
    const targets = await verRes.json();
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    client = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await client.ready;

    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Network.enable');

    // Desktop viewport 1440x900
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    await client.send('Page.navigate', { url: BASE });
    await sleep(1800);

    // Capture desktop hero
    await client.screenshot(path.join(SHOTS_DIR, 'desktop-hero.png'));

    // Check overflow desktop
    const desktopOverflow = await client.eval(
      'document.documentElement.scrollWidth > window.innerWidth + 2'
    );
    assert.equal(desktopOverflow, false, 'Desktop horizontal overflow detected');

    // Verify initial PhenoAge displayed
    const initAge = await client.eval(`document.querySelector('[data-testid="phenoage-value"]')?.textContent?.trim()`);
    assert.ok(initAge && Number.isFinite(Number(initAge)), `Invalid initial PhenoAge: ${initAge}`);
    console.log(`[e2e] Initial engineer persona PhenoAge: ${initAge}`);

    // Scroll to dashboard/culprits & capture
    await client.eval(`document.getElementById('culprits')?.scrollIntoView({ behavior: 'instant' })`);
    await sleep(450);
    await client.screenshot(path.join(SHOTS_DIR, 'desktop-dashboard.png'));

    // Click Levine Reference persona & wait for 360ms tween -> assert ≈ 42.2
    await client.eval(`document.querySelector('[data-testid="persona-levine-reference"]')?.click()`);
    await sleep(900);
    const refAge = Number(await client.eval(`document.querySelector('[data-testid="phenoage-value"]')?.textContent?.trim()`));
    assert.ok(refAge >= 42.0 && refAge <= 42.5, `Expected Levine reference ~42.2, got ${refAge}`);
    console.log(`[e2e] Levine reference persona PhenoAge: ${refAge}`);

    // Test 30-second Quick Habit Screener interaction
    const beforeScore = Number(await client.eval(`document.querySelector('[data-testid="screener-score"]')?.textContent?.trim()`));
    await client.eval(`document.querySelector('[data-testid="screener-chronic_late"]')?.click()`);
    await client.eval(`document.querySelector('[data-testid="screener-sedentary"]')?.click()`);
    await sleep(300);
    const afterScore = Number(await client.eval(`document.querySelector('[data-testid="screener-score"]')?.textContent?.trim()`));
    assert.ok(afterScore < beforeScore, `Expected screener score to drop (${beforeScore} -> ${afterScore})`);
    console.log(`[e2e] Quick 30s screener interactive: ${beforeScore} -> ${afterScore}`);

    // Switch back to engineer persona, test EN/ZH toggle + SI/US toggle
    await client.eval(`document.querySelector('[data-testid="persona-engineer-normal-gap"]')?.click()`);
    await sleep(300);
    await client.eval(`document.querySelector('[data-testid="locale-toggle"]')?.click()`);
    await sleep(300);
    const h1En = await client.eval(`document.querySelector('h1')?.textContent`);
    assert.ok(h1En.includes('Normal'), `Expected EN headline, got: ${h1En}`);

    // Switch back to ZH
    await client.eval(`document.querySelector('[data-testid="locale-toggle"]')?.click()`);
    await sleep(300);

    // Smart Paste Chinese sample report
    await client.eval(`document.querySelector('[data-testid="tab-paste"]')?.click()`);
    await sleep(250);
    await client.eval(`document.querySelector('[data-testid="load-sample-cn"]')?.click()`);
    await sleep(350);
    const applyBtnExists = await client.eval(`Boolean(document.querySelector('[data-testid="apply-parsed-btn"]'))`);
    assert.equal(applyBtnExists, true, 'Expected Apply Parsed button after Chinese sample parse');
    await client.eval(`document.querySelector('[data-testid="apply-parsed-btn"]')?.click()`);
    await sleep(350);
    console.log('[e2e] Smart CN paste parser extracted and applied cleanly');

    // What-If simulator: snap to optimal & verify delta improves
    await client.eval(`document.querySelector('[data-testid="sim-optimal-btn"]')?.scrollIntoView({ behavior: 'instant' })`);
    await sleep(250);
    await client.eval(`document.querySelector('[data-testid="sim-optimal-btn"]')?.click()`);
    await sleep(400);
    const simDelta = await client.eval(`document.querySelector('[data-testid="sim-delta"]')?.textContent?.trim()`);
    assert.ok(simDelta && simDelta.includes('-'), `Expected negative yrs delta after optimal snap, got ${simDelta}`);
    await client.screenshot(path.join(SHOTS_DIR, 'desktop-simulator.png'));
    console.log(`[e2e] What-If simulator optimal delta: ${simDelta}`);

    // Share scorecard modal + non-blank canvas PNG check
    await client.eval(`document.querySelector('[data-testid="open-share-btn"]')?.click()`);
    await sleep(500);
    const canvasDataLen = await client.eval(`document.querySelector('[data-testid="share-canvas"]')?.toDataURL('image/png')?.length ?? 0`);
    assert.ok(canvasDataLen > 20000, `Share canvas PNG too small: ${canvasDataLen}`);
    await client.screenshot(path.join(SHOTS_DIR, 'share-modal.png'));
    console.log(`[e2e] Share canvas PNG rendered (${canvasDataLen} chars)`);

    // Verify persona switch does NOT overwrite user's personal saved localStorage vault
    await client.eval(`localStorage.setItem('velabio.vault.v1', JSON.stringify({ history: [{ id: 'my-real-lab', date: '2026-12-01', label: 'My Real Checkup', age: 30, sex: 'male', valuesSi: { glucose: 4.8 } }] }))`);
    await client.eval(`document.querySelector('[data-testid="persona-longevity-athlete"]')?.click()`);
    await sleep(350);
    const preservedId = await client.eval(`JSON.parse(localStorage.getItem('velabio.vault.v1') || '{}')?.history?.[0]?.id`);
    assert.equal(preservedId, 'my-real-lab', `Demo persona click overwrote personal vault! Got: ${preservedId}`);
    console.log('[e2e] Personal localStorage vault preserved across persona switches');

    // Check secondary routes + legal pages + ?lang=en auto-locale override
    for (const route of ['/biomarkers?lang=en', '/biomarkers/phenoage', '/pricing', '/legal/privacy', '/legal/terms', '/legal/refund', '/share?age=34&bio=28.4&m=89&i=92&c=85&h=90&r=91']) {
      await client.send('Page.navigate', { url: `${BASE}${route}` });
      await sleep(700);
      const len = await client.eval(`document.body.innerText.length`);
      assert.ok(len > 180, `Route ${route} rendered too little content (${len})`);
    }
    await client.screenshot(path.join(SHOTS_DIR, 'share-page.png'));

    // Check pricing page visual snapshot
    await client.send('Page.navigate', { url: `${BASE}/pricing?lang=zh` });
    await sleep(700);
    await client.screenshot(path.join(SHOTS_DIR, 'pricing-zh.png'));

    // Check ?lang=en actually switches /biomarkers headline to English
    await client.send('Page.navigate', { url: `${BASE}/biomarkers?lang=en` });
    await sleep(700);
    const bioH1 = await client.eval(`document.querySelector('h1')?.textContent`);
    assert.ok(bioH1 && bioH1.includes('Longevity'), `Expected EN /biomarkers h1, got: ${bioH1}`);
    console.log('[e2e] ?lang=en auto-locale verified on /biomarkers');

    // Mobile viewport 390x844 (reset back to ZH)
    await client.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await client.send('Page.navigate', { url: `${BASE}/?lang=zh` });
    await sleep(1000);
    const mobileOverflow = await client.eval(
      'document.documentElement.scrollWidth > window.innerWidth + 2'
    );
    assert.equal(mobileOverflow, false, 'Mobile 390px horizontal overflow detected');
    await client.screenshot(path.join(SHOTS_DIR, 'mobile-hero.png'));

    await client.eval(`document.getElementById('bio-age-result')?.scrollIntoView({ behavior: 'instant' })`);
    await sleep(300);
    await client.screenshot(path.join(SHOTS_DIR, 'mobile-card.png'));

    assert.equal(client.consoleErrors.length, 0, `Console errors: ${client.consoleErrors.join(' | ')}`);
    assert.equal(client.exceptions.length, 0, `Uncaught exceptions: ${client.exceptions.join(' | ')}`);
    assert.equal(client.failedRequests.length, 0, `Failed HTTP requests: ${client.failedRequests.join(' | ')}`);

    console.log('[verify-e2e] PASS — 0 console errors, 0 exceptions, 0 failed requests, 0 overflow, all interactive flows OK.');
  } finally {
    if (client) client.close();
    chrome.kill('SIGKILL');
    await sleep(300);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {}
  }
}

run().catch((err) => {
  console.error('[verify-e2e] FAIL:', err);
  process.exit(1);
});
