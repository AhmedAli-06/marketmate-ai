import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const BASE = 'https://marketmate-ai-two.vercel.app';
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const OUT = path.resolve('docs/screenshots');
const PORT = 9333;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const profile = path.join(tmpdir(), `mm-shots-${Date.now()}`);
await mkdir(OUT, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--remote-allow-origins=*',
    `--user-data-dir=${profile}`,
    '--no-first-run',
    '--disable-extensions',
    '--hide-scrollbars',
    '--window-size=1440,1000',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

async function version() {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return res.json();
    } catch {
      // Chrome is still booting; retry until the budget runs out.
    }
    await sleep(250);
  }
  throw new Error('Chrome did not start');
}

const info = await version();
const ws = new WebSocket(info.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  message.error ? reject(new Error(message.error.message)) : resolve(message.result);
};

function send(method, params = {}, sessionId) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
}

const login = await fetch(`${BASE}/api/auth/login`, {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: 'demo@marketmate.ai', password: 'Demo@1234' }),
}).then((res) => res.json());
if (!login.ok) throw new Error(`Login failed: ${login.error}`);

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const call = (method, params) => send(method, params, sessionId);

await call('Page.enable');
await call('Runtime.enable');
await call('Emulation.setDeviceMetricsOverride', {
  width: 1440,
  height: 1000,
  deviceScaleFactor: 1,
  mobile: false,
});

async function navigate(url, wait = 3000) {
  await call('Page.navigate', { url });
  await sleep(wait);
}

async function evaluate(expression) {
  return call('Runtime.evaluate', { expression, awaitPromise: true });
}

async function shot(name) {
  const { data } = await call('Page.captureScreenshot', { format: 'png', fromSurface: true });
  await writeFile(path.join(OUT, name), Buffer.from(data, 'base64'));
  console.log(`saved ${name}`);
}

await navigate(`${BASE}/login`, 2500);
await evaluate("localStorage.setItem('mm-theme','light'); document.documentElement.dataset.theme='light'");
await sleep(600);
await shot('login.png');

await evaluate(`localStorage.setItem('mm-token', ${JSON.stringify(login.data.token)})`);
await navigate(`${BASE}/dashboard`, 12000);
await shot('dashboard.png');

await evaluate("localStorage.setItem('mm-theme','dark'); document.documentElement.dataset.theme='dark'");
await sleep(1200);
await shot('dashboard-dark.png');
await evaluate("localStorage.setItem('mm-theme','light'); document.documentElement.dataset.theme='light'");

await navigate(`${BASE}/products`, 3500);
await evaluate('window.scrollTo(0, 300)');
await sleep(2200);
await shot('products.png');

await navigate(`${BASE}/poster`, 3000);
await shot('poster.png');

await navigate(`${BASE}/analytics`, 3500);
await shot('analytics.png');

await navigate(`${BASE}/customers`, 3500);
await shot('customers.png');

ws.close();
chrome.kill();
await sleep(500);
await rm(profile, { recursive: true, force: true }).catch(() => {});
console.log('done');
