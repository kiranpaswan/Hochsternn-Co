// Shot timing, camera, acting and overlays. window.render(t) draws one frame.
(() => {
const C = window.CHARS, W = window.WORLD;
const TL = window.TL, MOUTH = window.MOUTH;
const FPS = 30, VW = 1080, VH = 1920;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const off = document.createElement('canvas');
off.width = VW; off.height = VH;
const octx = off.getContext('2d');

const SHERU = { x: 1000, y: 1800 };
const HATHI = { x: 1950, y: 1850 };
const BANGS = [0.1, 1.6, 14.3];
const WORDS = [
  [10.15, 'MILLION!'], [10.55, 'BILLION!'], [10.95, 'TRILLION!'],
  [11.4, 'GHOP-GHOP DOLLAR!'], [12.15, 'ALOO KA PAKORA!'], [13.0, 'RASODE MEIN KAUN THA?'],
];
const KICKS = [[0.1, 12], [1.6, 12], [2.15, 8], [7.5, 16], [10.0, 26], ...WORDS.map(([w]) => [w, 9]), [14.3, 22], [14.62, 14], [15.8, 10], [16.55, 8]];

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const ss = (x) => { x = clamp01(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const seg = (t, a, b) => ss((t - a) / (b - a));
const lerp = (a, b, u) => a + (b - a) * u;
const mix = (p, q, u) => ({ x: lerp(p.x, q.x, u), y: lerp(p.y, q.y, u), z: lerp(p.z, q.z, u), r: lerp(p.r || 0, q.r || 0, u) });
const creep = (p, t, a, rate = 0.04) => ({ ...p, z: p.z * (1 + rate * Math.max(0, t - a)) });
const mouthOf = (who, t) => (MOUTH[who] || [])[Math.max(0, Math.min(599, Math.round(t * FPS)))] || 0;

const P = {
  owl: { x: 2170, y: 600, z: 1.75, r: -0.03 },
  hathiMS: { x: 1950, y: 1230, z: 1.2, r: 0.02 },
  two: { x: 1480, y: 1360, z: 0.8, r: 0 },
  sheruCU: { x: 1000, y: 1150, z: 2.5, r: 0.05 },
  sheruMS: { x: 1000, y: 1180, z: 1.1, r: -0.07 },
  hathiCU: { x: 1950, y: 1080, z: 1.9, r: 0.04 },
  heliWide: { x: 1560, y: 760, z: 0.95, r: 0 },
  cockpit: { x: 1260, y: 700, z: 1.75, r: -0.04 },
  final: { x: 1380, y: 760, z: 1.3, r: 0.06 },
};

function camAt(t) {
  if (t < 1.85) return creep(P.owl, t, 0);
  if (t < 2.0) return mix(creep(P.owl, 1.85, 0), P.hathiMS, seg(t, 1.85, 2.0));
  if (t < 4.5) return creep(P.hathiMS, t, 2.0);
  if (t < 7.3) return creep(mix(creep(P.hathiMS, 4.5, 2.0), P.two, seg(t, 4.5, 5.3)), t, 5.3, 0.02);
  if (t < 7.55) return mix(creep(P.two, 7.3, 5.3, 0.02), P.sheruCU, seg(t, 7.3, 7.55));
  if (t < 10.0) return creep(P.sheruCU, t, 7.55, 0.035);
  if (t < 14.15) return creep(P.sheruMS, t, 10.0, 0.035);
  if (t < 14.3) return mix(creep(P.sheruMS, 14.15, 10.0, 0.035), P.owl, seg(t, 14.15, 14.3));
  if (t < 14.6) return creep(P.owl, t, 14.3, 0.08);
  if (t < 15.8) return creep(P.hathiCU, t, 14.6, 0.06);
  if (t < 16.3) return creep(P.heliWide, t, 15.8, 0.03);
  if (t < 18.4) return creep(mix(P.heliWide, P.cockpit, seg(t, 16.3, 16.9)), t, 16.9, 0.025);
  return creep(mix(creep(P.cockpit, 18.4, 16.9, 0.025), P.final, seg(t, 18.4, 19.0)), t, 19.0, 0.04);
}

function shake(t) {
  const f = Math.round(t * FPS);
  let s = 0;
  for (const [kt, amp] of KICKS) {
    const a = f - Math.round(kt * FPS);
    if (a >= 0 && a < 7) s += amp * (1 - a / 7) * (a % 2 ? -1 : 1);
  }
  return s;
}

// ---------------- acting ----------------
function wordPulse(t) {
  let p = 0;
  for (const [w] of WORDS) if (t >= w) p = Math.max(p, 1 - (t - w) / 0.3);
  return clamp01(p);
}

function sheruState(t) {
  const pose = t < 10 ? 'sit' : t < 15.8 ? 'stand' : 'cockpit';
  let mouth = mouthOf('sheru', t);
  if (t > 7.9 && t < 9.5) mouth = Math.max(mouth, 0.2);
  if (t > 9.85 && t < 10.2) mouth = 1;
  const s = {
    t, pose, mouth,
    glasses: t < 8.0 ? 1 : t < 9.8 ? 1 - 0.7 * seg(t, 8.0, 8.5) : 1,
    angry: pose === 'cockpit' ? 0 : seg(t, 7.4, 8.0),
    smirk: pose === 'cockpit',
    bristle: (t > 7.9 && t < 9.5 ? 1 : 0) + (t > 9.85 && t < 10.8 ? 1.5 : 0),
  };
  if (pose === 'sit') {
    s.handL = [-125, -200]; s.handR = [125, -200];
    if (t > 7.9 && t < 9.9) { const u = seg(t, 7.9, 8.1) * (1 - seg(t, 9.6, 9.85)); s.handL = [lerp(-125, -95, u), lerp(-200, -650 + seg(t, 8.0, 8.5) * 45, u)]; }
  } else if (pose === 'stand') {
    const pump = wordPulse(t);
    s.handR = [235, -1060 - 30 * pump];
    s.handL = [lerp(-235, -270, pump), lerp(-560, -980, pump)];
    s.paddle = 'GHOP-GHOP $';
    if (t > 14.3) { s.handL = [-235, -420]; }
  } else {
    s.handL = [-170, -420]; s.handR = [170, -420];
    if (t > 16.45 && t < 17.95) { const u = seg(t, 16.45, 16.65) * (1 - seg(t, 17.75, 17.95)); s.handR = [lerp(170, 110, u), lerp(-420, -870, u)]; }
    if (t > 17.95 && t < 19.0) { const u = seg(t, 17.95, 18.1) * (1 - seg(t, 18.85, 19.0)); s.handR = [lerp(170, 250 + 45 * Math.sin(t * 16), u), lerp(-420, -980, u)]; }
    if (t > 18.9) { const u = seg(t, 18.9, 19.1); s.handL = [lerp(-170, -110, u), lerp(-420, -830, u)]; }
  }
  return s;
}

function hathiState(t) {
  return {
    t,
    mouth: mouthOf('hathi', t),
    paddleUp: t < 4.4 ? seg(t, 1.95, 2.15) : 1 - seg(t, 4.4, 4.7),
    point: t < 7.4 ? seg(t, 4.55, 4.85) : 1 - seg(t, 7.4, 8.0),
    laugh: t > 5.9 && t < 7.2 ? 1 : 0,
    shock: t >= 14.3 ? seg(t, 14.3, 14.45) : 0,
  };
}

function gavelAt(t) {
  for (const b of BANGS) if (t >= b - 0.35 && t < b) return seg(t, b - 0.35, b - 0.1);
  return 0;
}

function audienceJump(t) {
  let j = 0;
  for (const g of [6.2, 10.0, 14.45]) if (t >= g && t < g + 0.8) j = Math.max(j, 1 - (t - g) / 0.8);
  return j;
}

// ---------------- world pass ----------------
function drawWorld(g, t, cam) {
  C_ctx(g, () => {
    g.translate(VW / 2, VH / 2); g.rotate(cam.r); g.scale(cam.z, cam.z); g.translate(-cam.x, -cam.y);
    W.drawHall(g, t);
    const inCockpit = t >= 15.8;
    const rotorSpeed = inCockpit ? clamp01((t - 15.8) / 1.5) : 0;
    const rotorAngle = inCockpit ? 0.6 + (t - 15.8) * (2 + 22 * rotorSpeed) : 0.6;
    const pilot = inCockpit ? (h) => { h.translate(-275, 40); h.scale(0.45, 0.45); C.drawSheru(h, sheruState(t)); } : null;
    W.drawHeli(g, t, rotorAngle, rotorSpeed, pilot, inCockpit);
    W.spotlights(g, t);
    g.save(); g.translate(W.PODIUM.x - 10, W.PODIUM.y + 40); C.drawOwl(g, { mouth: mouthOf('owl', t), gavel: gavelAt(t) }); g.restore();
    g.save(); g.translate(W.PODIUM.x, W.PODIUM.y); C.drawPodium(g); g.restore();
    W.drawAudience(g, t, audienceJump(t));
    if (!inCockpit) { g.save(); g.translate(SHERU.x, SHERU.y); C.drawSheru(g, sheruState(t)); g.restore(); }
    if (t < 15.8) { g.save(); g.translate(HATHI.x, HATHI.y); C.drawHathi(g, hathiState(t)); g.restore(); }
    if (t >= 10 && t < 15.8) W.particles(g, t, 10.0, 70, { x: 400, y: 200, w: 1300, h: 1700 }, ['coin']);
    if (inCockpit) W.particles(g, t, 16.4, 110, { x: 700, y: -300, w: 1700, h: 1500 }, ['coin', '#ff4d6d', '#ffd23f', '#3ec1d3', '#ffffff', '#9b5de5']);
  });
}

function C_ctx(g, fn) { g.save(); fn(); g.restore(); }

// ---------------- screen overlays ----------------
function captionPages() {
  const pages = [];
  TL.lines.forEach((line, li) => {
    if (li === 3) return; // the gibberish line is shown as pop cards
    const words = line.text.split(' ');
    const total = words.reduce((n, w) => n + w.length + 1, 0);
    let acc = 0;
    const timed = words.map((w) => { const a = line.start + (acc / total) * line.dur; acc += w.length + 1; return { w, a, b: line.start + (acc / total) * line.dur }; });
    for (let i = 0; i < timed.length; i += 3) {
      const chunk = timed.slice(i, i + 3);
      pages.push({ words: chunk, a: chunk[0].a, b: chunk[chunk.length - 1].b + 0.2 });
    }
  });
  return pages;
}
const PAGES = captionPages();

function drawCaptions(g, t) {
  const page = PAGES.find((p) => t >= p.a && t < p.b);
  if (!page) return;
  const pop = 1 + 0.18 * (1 - seg(t, page.a, page.a + 0.12));
  g.save(); g.translate(VW / 2, 1360); g.scale(pop, pop);
  g.font = '900 84px "Inter Display", Inter, sans-serif';
  const space = 22;
  const widths = page.words.map((w) => g.measureText(w.w.toUpperCase()).width);
  const full = widths.reduce((a, b) => a + b, 0) + space * (widths.length - 1);
  const fit = Math.min(1, 940 / full);
  g.scale(fit, fit);
  let x = -full / 2;
  page.words.forEach((w, i) => {
    const active = t >= w.a && t < w.b + 0.05;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.lineWidth = 16; g.strokeStyle = '#000'; g.lineJoin = 'round';
    g.strokeText(w.w.toUpperCase(), x, 0);
    g.fillStyle = active ? '#ffd23f' : '#ffffff';
    g.fillText(w.w.toUpperCase(), x, 0);
    x += widths[i] + space;
  });
  g.restore();
}

function drawPopCards(g, t) {
  for (let i = 0; i < WORDS.length; i++) {
    const [a, label] = WORDS[i];
    const b = i + 1 < WORDS.length ? WORDS[i + 1][0] : 14.2;
    if (t < a || t >= b) continue;
    const u = seg(t, a, a + 0.12);
    const sc = 0.4 + 0.75 * u - 0.15 * seg(t, a + 0.12, a + 0.25);
    g.save(); g.translate(VW / 2 + (i % 2 ? 20 : -20), 360); g.rotate(i % 2 ? 0.06 : -0.06); g.scale(sc, sc);
    g.font = '900 104px "Inter Display", Inter, sans-serif';
    const fsz = 104 * Math.min(1, 760 / g.measureText(label).width);
    g.font = `900 ${fsz}px "Inter Display", Inter, sans-serif`;
    const w = g.measureText(label).width + 90;
    C.blob(g, '#f2c230', () => g.roundRect(-w / 2, -85, w, 170, 34), 10);
    C.text(g, label, 0, 4, fsz, '#241726');
    g.restore();
  }
}

function drawSold(g, t) {
  if (t < 14.3 || t > 15.4) return;
  const sc = lerp(2.6, 1, seg(t, 14.3, 14.42));
  const alpha = 1 - seg(t, 15.1, 15.4);
  g.save(); g.globalAlpha = alpha; g.translate(VW / 2, 420); g.rotate(-0.18); g.scale(sc, sc);
  g.lineWidth = 16; g.strokeStyle = '#d21f3c'; g.strokeRect(-260, -95, 520, 190);
  C.text(g, 'SOLD!', 0, 6, 150, '#d21f3c');
  g.restore();
}

function drawForegroundHathi(g, t) {
  if (t < 18.4) return;
  const u = seg(t, 18.4, 18.9);
  g.save(); g.filter = 'blur(6px)';
  g.translate(150, lerp(2700, 2380, u)); g.scale(1.25, 1.25);
  C.drawHathi(g, { t, mouth: 0, paddleUp: 0, point: 0, shock: 1, laugh: 0 });
  g.restore(); g.filter = 'none';
}

function vignette(g) {
  const v = g.createRadialGradient(VW / 2, VH / 2, VH * 0.3, VW / 2, VH / 2, VH * 0.75);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,0,10,.42)');
  g.fillStyle = v; g.fillRect(0, 0, VW, VH);
}

function flash(g, t) {
  for (const [a, k] of [[10.0, 0.85], [15.8, 0.6]]) {
    if (t >= a && t < a + 0.17) { g.fillStyle = `rgba(255,255,255,${k * (1 - (t - a) / 0.17)})`; g.fillRect(0, 0, VW, VH); }
  }
}

// ---------------- frame ----------------
window.render = (t) => {
  const cam = camAt(t);
  const prev = camAt(Math.max(0, t - 1 / FPS));
  const sk = shake(t);
  const camS = { ...cam, x: cam.x + sk / cam.z, y: cam.y - sk * 0.4 / cam.z };
  const dx = (cam.x - prev.x) * cam.z, dy = (cam.y - prev.y) * cam.z, dz = cam.z / prev.z;
  const smear = Math.hypot(dx, dy) > 40 || Math.abs(dz - 1) > 0.06;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!smear) {
    drawWorld(ctx, t, camS);
  } else {
    octx.setTransform(1, 0, 0, 1, 0, 0);
    drawWorld(octx, t, camS);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
    const n = 9;
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1);
      const s = lerp(1, 1 / dz, u * 0.6);
      ctx.globalAlpha = 1 / (i + 1);
      ctx.setTransform(s, 0, 0, s, VW / 2 * (1 - s) + dx * u * 0.8, VH / 2 * (1 - s) + dy * u * 0.8);
      ctx.drawImage(off, 0, 0);
    }
    ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  drawForegroundHathi(ctx, t);
  vignette(ctx);
  drawPopCards(ctx, t);
  drawSold(ctx, t);
  drawCaptions(ctx, t);
  flash(ctx, t);
};
})();
