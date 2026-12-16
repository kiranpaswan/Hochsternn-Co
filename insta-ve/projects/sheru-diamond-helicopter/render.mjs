// Render web/index.html frame by frame into an MP4 (video only).
// Usage: node render.mjs <out.mp4> [stillsTimesCSV]   e.g. node render.mjs out.mp4 0.5,3,8
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const here = dirname(fileURLToPath(import.meta.url));
const [out, stills] = process.argv.slice(2);
const tl = JSON.parse(readFileSync(join(here, 'timeline.json'), 'utf8'));
const mouth = JSON.parse(readFileSync(join(here, 'mouth.json'), 'utf8'));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.addInitScript(([a, b]) => { window.TL = a; window.MOUTH = b; }, [tl, mouth]);
await page.goto(pathToFileURL(join(here, 'web/index.html')).href);
await page.evaluate(() => document.fonts.ready);
if (errors.length) { console.error(errors); process.exit(1); }

const grab = (t) => page.evaluate((tt) => { window.render(tt); return document.getElementById('c').toDataURL('image/png'); }, t);
const png = (d) => Buffer.from(d.split(',')[1], 'base64');

if (stills) {
  mkdirSync(out, { recursive: true });
  for (const t of stills.split(',').map(Number)) writeFileSync(join(out, `t_${t.toFixed(2)}.png`), png(await grab(t)));
} else {
  const frames = Math.round(tl.duration * tl.fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(tl.fps), '-i', '-',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < frames; f++) {
    const ok = ff.stdin.write(png(await grab(f / tl.fps)));
    if (!ok) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 60 === 0) process.stdout.write(`frame ${f}/${frames}\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
}
if (errors.length) console.error('page errors:', errors);
await browser.close();
