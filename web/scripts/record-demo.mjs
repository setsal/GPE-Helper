import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_DIR = path.resolve(__dirname, '..');
const OUTPUT_WEBP = path.join(WEB_DIR, 'public', 'demo-v2.webp');
const PREVIEW_PORT = 4173;
const PREVIEW_URL = `http://127.0.0.1:${PREVIEW_PORT}`;

// Virtual cursor + yellow click ripple overlay
const CURSOR_OVERLAY_SCRIPT = `
(() => {
  const initOverlay = () => {
    if (document.getElementById('demo-cursor-style')) return;

    const style = document.createElement('style');
    style.id = 'demo-cursor-style';
    style.textContent = \`
      #demo-cursor {
        position: fixed;
        top: -40px;
        left: -40px;
        width: 20px;
        height: 20px;
        border-radius: 9999px;
        border: 2.5px solid #eab308;
        background: rgba(250, 204, 21, 0.28);
        box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.85), 0 2px 8px rgba(0, 0, 0, 0.25);
        transform: translate(-50%, -50%);
        pointer-events: none;
        z-index: 2147483647;
        transition: transform 90ms ease-out, background 120ms ease;
      }
      #demo-cursor.is-down {
        transform: translate(-50%, -50%) scale(0.75);
        background: rgba(250, 204, 21, 0.8);
      }
      .demo-click-ripple {
        position: fixed;
        width: 18px;
        height: 18px;
        border-radius: 9999px;
        border: 3px solid #facc15;
        background: rgba(250, 204, 21, 0.45);
        transform: translate(-50%, -50%) scale(0.5);
        pointer-events: none;
        z-index: 2147483646;
        animation: demo-ripple-pop 550ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
      }
      @keyframes demo-ripple-pop {
        0% {
          opacity: 1;
          transform: translate(-50%, -50%) scale(0.5);
        }
        100% {
          opacity: 0;
          transform: translate(-50%, -50%) scale(2.8);
        }
      }
    \`;
    document.head.appendChild(style);

    const cursor = document.createElement('div');
    cursor.id = 'demo-cursor';
    document.body.appendChild(cursor);

    const moveCursor = (x, y) => {
      cursor.style.left = \`\${x}px\`;
      cursor.style.top = \`\${y}px\`;
    };

    const spawnRipple = (x, y) => {
      const ripple = document.createElement('div');
      ripple.className = 'demo-click-ripple';
      ripple.style.left = \`\${x}px\`;
      ripple.style.top = \`\${y}px\`;
      document.body.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 600);
    };

    window.addEventListener('mousemove', (e) => moveCursor(e.clientX, e.clientY), true);
    window.addEventListener('mousedown', (e) => {
      moveCursor(e.clientX, e.clientY);
      cursor.classList.add('is-down');
      spawnRipple(e.clientX, e.clientY);
    }, true);
    window.addEventListener('mouseup', () => {
      cursor.classList.remove('is-down');
    }, true);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOverlay);
  } else {
    initOverlay();
  }
})();
`;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function waitForServer(url, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await sleep(300);
  }
  throw new Error(`Preview server at ${url} did not become ready in ${timeoutMs}ms`);
}

async function smoothClick(page, locator, pauseBeforeMs = 350, pauseAfterMs = 650) {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  if (box) {
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y, { steps: 14 });
    await sleep(pauseBeforeMs);
    await page.mouse.down();
    await sleep(120);
    await page.mouse.up();
  } else {
    await locator.click();
  }
  await sleep(pauseAfterMs);
}

async function runDemoFlow(page) {
  await page.goto(PREVIEW_URL, { waitUntil: 'networkidle' });
  await sleep(1000);

  // 1. Home -> Browse Problems
  await smoothClick(page, page.getByRole('link', { name: '瀏覽題目一覽' }), 350, 900);

  // 2. Problems -> Filter by 3-star rating
  await smoothClick(page, page.getByRole('button', { name: '推薦度 3 顆星' }), 350, 700);

  // 3. Mark first two 3-star problems as solved
  const firstRow = page.locator('table tbody tr').first();
  const secondRow = page.locator('table tbody tr').nth(1);
  await smoothClick(page, firstRow.locator('td').first().locator('button[role="checkbox"]'), 300, 500);
  await smoothClick(page, secondRow.locator('td').first().locator('button[role="checkbox"]'), 300, 550);

  // 4. Filter by Solved status, then back to All status
  await smoothClick(page, page.getByRole('button', { name: '已做過', exact: true }), 300, 700);
  await smoothClick(page, page.getByRole('button', { name: '全部狀態', exact: true }), 300, 550);

  // 5. Toggle favorite on the first 3-star problem
  const favBtn = firstRow.locator('td').last().locator('button[aria-pressed]');
  await smoothClick(page, favBtn, 300, 550);

  // 6. Open Problem Snapshot modal (Problem column is now the 2nd td)
  const problemLink = firstRow.locator('td').nth(1).locator('button').first();
  await smoothClick(page, problemLink, 350, 1000);

  // 7. Copy Sample Input inside modal
  const copyBtn = page.getByRole('dialog').getByRole('button', { name: '複製' }).first();
  if ((await copyBtn.count()) > 0) {
    await smoothClick(page, copyBtn, 350, 800);
  }

  // 8. Close Snapshot modal
  await smoothClick(page, page.getByRole('button', { name: '關閉題目快照' }), 350, 600);

  // 9. Navigate to Exams page
  const examsNav = page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: '考試一覽' });
  await smoothClick(page, examsNav, 350, 900);

  // Expand second exam session
  const secondExam = page.locator('main button[aria-expanded]').nth(1);
  if ((await secondExam.count()) > 0) {
    await smoothClick(page, secondExam, 350, 800);
  }

  // 10. Toggle Dark Mode
  await smoothClick(page, page.getByRole('button', { name: '切換為深色模式' }), 350, 1200);
}

function convertWebmToWebp(webmPath, webpPath) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(webpPath), { recursive: true });
    const ff = spawn(
      'ffmpeg',
      [
        '-y',
        '-i',
        webmPath,
        '-vf',
        'fps=12,scale=840:-1:flags=lanczos',
        '-c:v',
        'libwebp',
        '-lossless',
        '0',
        '-compression_level',
        '4',
        '-q:v',
        '65',
        '-loop',
        '0',
        '-an',
        webpPath,
      ],
      { stdio: 'ignore' },
    );
    ff.on('error', reject);
    ff.on('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg exited with code ${code}`));
    });
  });
}

async function main() {
  if (!fs.existsSync(path.join(WEB_DIR, 'dist'))) {
    throw new Error('web/dist does not exist. Run `npm run build` inside web/ first.');
  }

  const viteBin = path.join(WEB_DIR, 'node_modules', 'vite', 'bin', 'vite.js');
  const serverProc = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PREVIEW_PORT), '--strictPort'],
    { cwd: WEB_DIR, stdio: 'ignore' },
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gpe-demo-'));
  try {
    await waitForServer(PREVIEW_URL);
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 760 },
      locale: 'zh-TW',
      recordVideo: {
        dir: tmpDir,
        size: { width: 1280, height: 760 },
      },
    });

    const page = await context.newPage();
    await page.addInitScript(CURSOR_OVERLAY_SCRIPT);
    await runDemoFlow(page);

    const videoPath = await page.video().path();
    await context.close();
    await browser.close();

    await convertWebmToWebp(videoPath, OUTPUT_WEBP);
    const sizeKb = (fs.statSync(OUTPUT_WEBP).size / 1024).toFixed(1);
    console.log(`Saved demo WebP to ${OUTPUT_WEBP} (${sizeKb} KB)`);
  } finally {
    serverProc.kill();
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // Ignore transient Windows file lock on temp video dir
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
