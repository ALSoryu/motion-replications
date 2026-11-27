import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const WEB_CLIPS_DIR = path.join(ROOT_DIR, 'web-clips');
const OUTPUTS_DIR = path.join(ROOT_DIR, 'outputs');

const CHROME_BIN = path.join(
  ROOT_DIR,
  'node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell'
);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glsl': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer(async (req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      let rel = decodeURIComponent(url.pathname).replace(/^\/+/, '');
      if (!rel || rel.endsWith('/')) rel += 'index.html';
      let filePath;
      if (rel.startsWith('vendor/')) {
        const nmDir = path.join(ROOT_DIR, 'node_modules');
        filePath = path.resolve(nmDir, rel.slice('vendor/'.length));
        if (!filePath.startsWith(nmDir)) {
          res.writeHead(403);
          res.end();
          return;
        }
      } else {
        filePath = path.resolve(WEB_CLIPS_DIR, rel);
        if (!filePath.startsWith(WEB_CLIPS_DIR)) {
          res.writeHead(403);
          res.end();
          return;
        }
      }
      try {
        const stat = await fsp.stat(filePath);
        if (!stat.isFile()) throw new Error('not file');
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, {
          'Content-Type': MIME[ext] || 'application/octet-stream',
          'Cache-Control': 'no-store',
        });
        fs.createReadStream(filePath).pipe(res);
      } catch {
        res.writeHead(404);
        res.end('Not found');
      }
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws?.close();
    } catch {}
  }
}

async function launchChrome(debugPort, width, height) {
  const args = [
    `--remote-debugging-port=${debugPort}`,
    '--headless',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-webgl',
    '--enable-webgl2',
    '--ignore-gpu-blocklist',
    '--use-gl=angle',
    '--use-angle=metal',
    '--enable-unsafe-swiftshader',
    `--window-size=${width},${height}`,
    '--hide-scrollbars',
    '--mute-audio',
    'about:blank',
  ];

  const proc = spawn(CHROME_BIN, args, { stdio: ['ignore', 'pipe', 'pipe'] });
  let errBuf = '';
  proc.stderr.on('data', (d) => { errBuf += d.toString(); });

  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
      if (res.ok) {
        const list = await res.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (page) return { proc, wsUrl: page.webSocketDebuggerUrl };
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }
  proc.kill('SIGKILL');
  throw new Error(`Failed to launch Chromium Headless Shell:\n${errBuf.slice(-800)}`);
}

async function renderClip(slug, preset = 'reference') {
  const clipDir = path.join(WEB_CLIPS_DIR, slug);
  const metaPath = path.join(clipDir, 'meta.json');
  const meta = JSON.parse(await fsp.readFile(metaPath, 'utf-8'));

  const { width, height, fps, frames } = meta;
  await fsp.mkdir(OUTPUTS_DIR, { recursive: true });
  const outMp4 = path.join(OUTPUTS_DIR, `${slug}.mp4`);

  const { server, port } = await startStaticServer();
  const debugPort = 9300 + Math.floor(Math.random() * 500);
  const { proc: chromeProc, wsUrl } = await launchChrome(debugPort, width, height);
  const cdp = new CDPClient(wsUrl);

  const ffmpeg = spawn('ffmpeg', [
    '-y',
    '-f', 'image2pipe',
    '-vcodec', 'png',
    '-r', String(fps),
    '-i', '-',
    '-c:v', 'libx264',
    '-crf', '15',
    '-preset', 'slow',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    outMp4,
  ], { stdio: ['pipe', 'ignore', 'pipe'] });

  let ffErr = '';
  ffmpeg.stderr.on('data', (d) => { ffErr += d.toString(); });

  try {
    await cdp.connect();
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width,
      height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    const pageUrl = `http://127.0.0.1:${port}/${slug}/index.html?preset=${encodeURIComponent(preset)}&render=1`;
    await cdp.send('Page.navigate', { url: pageUrl });

    // Wait for scene ready
    for (let i = 0; i < 120; i++) {
      const check = await cdp.send('Runtime.evaluate', {
        expression: 'Boolean(window.__sceneReady && window.__scene && typeof window.__scene.renderFrame === "function")',
        returnByValue: true,
      });
      if (check.result?.value === true) break;
      await new Promise((r) => setTimeout(r, 50));
    }

    const t0 = Date.now();
    console.log(`[WEB-RENDER] ${slug} (${width}x${height} @ ${fps}fps, ${frames} frames, preset=${preset})`);

    for (let f = 0; f < frames; f++) {
      await cdp.send('Runtime.evaluate', {
        expression: `window.__scene.renderFrame(${f}, ${frames}, ${fps})`,
        awaitPromise: true,
      });

      const shot = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        fromSurface: true,
      });

      const pngBuf = Buffer.from(shot.data, 'base64');
      if (!ffmpeg.stdin.write(pngBuf)) {
        await new Promise((r) => ffmpeg.stdin.once('drain', r));
      }

      if ((f + 1) % 60 === 0 || f === frames - 1) {
        const pct = Math.round(((f + 1) / frames) * 100);
        process.stdout.write(`\r  Rendered ${f + 1}/${frames} (${pct}%)   `);
      }
    }
    process.stdout.write('\n');

    ffmpeg.stdin.end();
    const exitCode = await new Promise((resolve) => ffmpeg.on('close', resolve));
    if (exitCode !== 0) {
      throw new Error(`ffmpeg failed (${exitCode}): ${ffErr.slice(-600)}`);
    }

    const stat = await fsp.stat(outMp4);
    const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(`[DONE] ${outMp4} (${(stat.size / 1024).toFixed(1)} KB in ${elapsed}s)`);
  } finally {
    cdp.close();
    chromeProc.kill('SIGTERM');
    server.close();
  }
}

const args = process.argv.slice(2);
const presetArg = args.find((a) => a.startsWith('--preset='));
const preset = presetArg ? presetArg.split('=')[1] : 'reference';
const slugs = args.filter((a) => !a.startsWith('--'));

if (!slugs.length) {
  console.error('Usage: node scripts/render-web.mjs <slug...> [--preset=reference]');
  process.exit(1);
}

for (const slug of slugs) {
  await renderClip(slug, preset);
}
