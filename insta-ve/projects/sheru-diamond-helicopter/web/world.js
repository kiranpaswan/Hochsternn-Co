// Palace auction hall, audience, diamond helicopter, particles. World units ~ px at zoom 1.
(() => {
const { INK, ell, blob, limb, text } = window.CHARS;

const WALL_Y = 1150;
const HELI = { x: 1500, y: 985 };
const PODIUM = { x: 2170, y: 700 };

function rand(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function chandelier(ctx, x, y, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y + 60, 10, x, y + 60, 330);
  g.addColorStop(0, 'rgba(255,220,150,.55)'); g.addColorStop(1, 'rgba(255,200,120,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 340, y - 280, 680, 680);
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(x, -500); ctx.lineTo(x, y - 60); ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.stroke();
  for (const [w, dy] of [[150, 0], [105, 55], [60, 105]]) {
    blob(ctx, '#e8b83e', () => ell(ctx, x, y + dy, w, 20), 5);
    for (let i = -3; i <= 3; i++) {
      const px = x + (i / 3) * w * 0.9;
      const tw = 0.6 + 0.4 * Math.sin(t * 7 + i * 2 + dy);
      blob(ctx, `rgba(225,245,255,${0.7 + 0.3 * tw})`, () => { ctx.moveTo(px, y + dy + 14); ctx.lineTo(px - 9, y + dy + 42); ctx.lineTo(px, y + dy + 64); ctx.lineTo(px + 9, y + dy + 42); ctx.closePath(); }, 3);
    }
  }
}

function drawHall(ctx, t) {
  const wall = ctx.createLinearGradient(0, -500, 0, WALL_Y);
  wall.addColorStop(0, '#4a0b18'); wall.addColorStop(1, '#86202f');
  ctx.fillStyle = wall; ctx.fillRect(-600, -600, 4200, WALL_Y + 600);
  // damask diamonds
  ctx.fillStyle = 'rgba(240,190,90,.07)';
  for (let y = -500; y < WALL_Y; y += 90) for (let x = -600 + ((y / 90) % 2) * 60; x < 3600; x += 120) {
    ctx.beginPath(); ctx.moveTo(x, y - 30); ctx.lineTo(x + 22, y); ctx.lineTo(x, y + 30); ctx.lineTo(x - 22, y); ctx.fill();
  }
  // arched windows + pilasters
  for (let i = 0; i < 9; i++) {
    const x = -400 + i * 450;
    blob(ctx, '#d9a84a', () => { ctx.rect(x - 105, 120, 210, 520); }, 5);
    blob(ctx, '#16224d', () => { ctx.moveTo(x - 85, 620); ctx.lineTo(x - 85, 230); ctx.arc(x, 230, 85, Math.PI, 0); ctx.lineTo(x + 85, 620); ctx.closePath(); }, 5);
    const r = rand(i + 3);
    ctx.fillStyle = '#fff6d8';
    for (let k = 0; k < 9; k++) { ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + k)); ctx.fillRect(x - 70 + r() * 140, 180 + r() * 400, 4, 4); }
    ctx.globalAlpha = 1;
    blob(ctx, '#c8922e', () => ctx.rect(x + 195, -600, 50, WALL_Y + 600), 5);
  }
  // banner
  blob(ctx, '#3b0711', () => ctx.roundRect(1110, 300, 780, 130, 20));
  ctx.strokeStyle = '#e1ae37'; ctx.lineWidth = 6; ctx.strokeRect(1124, 314, 752, 102);
  text(ctx, 'MAHA NEELAMI', 1500, 367, 78, '#f2c230', INK, 10);
  // curtains
  for (const [x0, dir] of [[520, 1], [2250, -1]]) {
    for (let k = 0; k < 6; k++) {
      const x = x0 + k * 40;
      const g = ctx.createLinearGradient(x, 0, x + 40, 0);
      g.addColorStop(0, '#6e0f1f'); g.addColorStop(0.5, '#b3203a'); g.addColorStop(1, '#6e0f1f');
      ctx.fillStyle = g; ctx.fillRect(x, -600, 41, 1590);
    }
    blob(ctx, '#e1ae37', () => ell(ctx, x0 + 120 + dir * 20, 720, 40, 22), 5);
  }
  chandelier(ctx, 650, 40, t); chandelier(ctx, 1500, -10, t); chandelier(ctx, 2350, 40, t);
  // floor
  const fl = ctx.createLinearGradient(0, WALL_Y, 0, 2800);
  fl.addColorStop(0, '#cdbb9c'); fl.addColorStop(1, '#efe4cf');
  ctx.fillStyle = fl; ctx.fillRect(-600, WALL_Y, 4200, 1700);
  ctx.fillStyle = 'rgba(120,90,60,.18)';
  for (let y = WALL_Y; y < 2800; y += 120) for (let x = -600 + ((y / 120) % 2) * 120; x < 3600; x += 240) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 120, y + 60); ctx.lineTo(x, y + 120); ctx.lineTo(x - 120, y + 60); ctx.fill();
  }
  // red carpet aisle
  blob(ctx, '#a11a30', () => { ctx.moveTo(1380, WALL_Y); ctx.lineTo(1620, WALL_Y); ctx.lineTo(1760, 2800); ctx.lineTo(1240, 2800); ctx.closePath(); }, 0);
  ctx.strokeStyle = '#e1ae37'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(1395, WALL_Y); ctx.lineTo(1262, 2800); ctx.moveTo(1605, WALL_Y); ctx.lineTo(1738, 2800); ctx.stroke();
  // stage
  blob(ctx, '#b07a45', () => ctx.rect(560, 950, 1880, 50));
  blob(ctx, '#6e3b1d', () => ctx.rect(560, 1000, 1880, 150));
  ctx.fillStyle = '#e1ae37'; ctx.fillRect(560, 995, 1880, 10); ctx.fillRect(560, 1140, 1880, 10);
  // turntable with chasing lights
  blob(ctx, '#d8dde6', () => ell(ctx, HELI.x, HELI.y, 580, 46));
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const on = (Math.floor(t * 12) + i) % 4 === 0;
    blob(ctx, on ? '#fff3b0' : '#b99a4a', () => ell(ctx, HELI.x + Math.cos(a) * 560, HELI.y + Math.sin(a) * 38, 9, 6), 0);
  }
}

function spotlights(ctx, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const [sx, phase] of [[700, 0], [2300, 1.5]]) {
    const tx = HELI.x + Math.sin(t * 0.9 + phase) * 160;
    const g = ctx.createLinearGradient(sx, -400, tx, HELI.y);
    g.addColorStop(0, 'rgba(255,240,190,.28)'); g.addColorStop(1, 'rgba(255,230,160,.05)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(sx - 20, -400); ctx.lineTo(sx + 20, -400); ctx.lineTo(tx + 330, HELI.y); ctx.lineTo(tx - 330, HELI.y); ctx.fill();
  }
  ctx.restore();
}

// back row of the audience (seen from behind), jump = 0..1 reaction
function drawAudience(ctx, t, jump) {
  const seats = [[380, '#c98a4b', 'bear'], [560, '#e8e3da', 'rabbit'], [1260, '#d7a33c', 'giraffe'], [1440, '#6d6f7a', 'rhino'], [1700, '#b5651d', 'fox'], [2560, '#9d9d9d', 'cat'], [2740, '#5b4636', 'bear']];
  seats.forEach(([x, col, kind], i) => {
    const y = 1470;
    const j = jump * 30 * Math.abs(Math.sin(t * 20 + i));
    blob(ctx, '#a3182f', () => ctx.roundRect(x - 110, y - 260, 220, 260, 30));
    ctx.save(); ctx.translate(x, y - 300 - j);
    if (kind === 'rabbit') for (const s of [-1, 1]) blob(ctx, col, () => ell(ctx, s * 35, -120, 22, 75, s * 0.15));
    if (kind === 'giraffe') { blob(ctx, col, () => ctx.rect(-35, -200, 70, 200)); for (const s of [-1, 1]) blob(ctx, '#8a5a20', () => ell(ctx, s * 25, -230, 12, 30)); }
    if (kind === 'bear' || kind === 'cat' || kind === 'fox') for (const s of [-1, 1]) {
      if (kind === 'bear') blob(ctx, col, () => ell(ctx, s * 70, -70, 35, 35));
      else blob(ctx, col, () => { ctx.moveTo(s * 30, -80); ctx.lineTo(s * 90, -150); ctx.lineTo(s * 95, -40); ctx.closePath(); });
    }
    if (kind === 'rhino') blob(ctx, '#e8e2d0', () => { ctx.moveTo(-15, -95); ctx.lineTo(0, -150); ctx.lineTo(15, -95); ctx.closePath(); });
    blob(ctx, col, () => ell(ctx, 0, 0, 95, 100));
    blob(ctx, '#a3182f', () => ctx.roundRect(-120, 60, 240, 80, 20));
    ctx.restore();
  });
}

function heliBody(ctx) {
  ctx.moveTo(-460, -230);
  ctx.bezierCurveTo(-460, -390, -300, -460, -100, -460);
  ctx.lineTo(150, -450);
  ctx.bezierCurveTo(260, -440, 300, -370, 330, -340);
  ctx.lineTo(640, -315); ctx.lineTo(645, -275); ctx.lineTo(330, -255);
  ctx.bezierCurveTo(250, -150, 150, -120, 50, -120);
  ctx.lineTo(-250, -120);
  ctx.bezierCurveTo(-400, -120, -460, -160, -460, -230);
  ctx.closePath();
}

// pilot(ctx) draws inside the cockpit window clip; owner = tail lettering on/off
function drawHeli(ctx, t, rotorAngle, rotorSpeed, pilot, owner) {
  ctx.save(); ctx.translate(HELI.x, HELI.y);
  // skids
  ctx.lineCap = 'round';
  for (const [w, c] of [[30, INK], [16, '#f0c040']]) {
    ctx.beginPath();
    ctx.moveTo(-240, -125); ctx.lineTo(-260, -30); ctx.moveTo(160, -125); ctx.lineTo(180, -30);
    ctx.moveTo(-420, -60); ctx.quadraticCurveTo(-400, -25, -340, -25); ctx.lineTo(330, -25);
    ctx.lineWidth = w; ctx.strokeStyle = c; ctx.stroke();
  }
  // tail fin + tail rotor
  blob(ctx, '#9fdcf5', () => { ctx.moveTo(590, -310); ctx.lineTo(640, -450); ctx.lineTo(700, -450); ctx.lineTo(660, -290); ctx.closePath(); });
  // fuselage with diamond facets
  ctx.save(); ctx.beginPath(); heliBody(ctx); ctx.clip();
  const g = ctx.createLinearGradient(0, -470, 0, -110);
  g.addColorStop(0, '#f2fdff'); g.addColorStop(1, '#7ec8ea');
  ctx.fillStyle = g; ctx.fillRect(-480, -480, 1140, 380);
  for (let y = -480, row = 0; y < -100; y += 60, row++) for (let x = -500 + (row % 2) * 45; x < 660; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 45, y + 30); ctx.lineTo(x, y + 60); ctx.lineTo(x - 45, y + 30); ctx.closePath();
    ctx.fillStyle = (row + Math.round(x / 90)) % 3 === 0 ? 'rgba(255,255,255,.45)' : (row % 2 ? 'rgba(70,150,210,.18)' : 'rgba(255,255,255,.12)');
    ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke();
  }
  const sweep = ((t * 0.6) % 2) * 1400 - 600;
  const sh = ctx.createLinearGradient(sweep - 120, 0, sweep + 120, 0);
  sh.addColorStop(0, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.65)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sh; ctx.fillRect(-500, -480, 1200, 400);
  ctx.restore();
  ctx.beginPath(); heliBody(ctx); ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-60, -440); ctx.lineTo(-60, -140); ctx.moveTo(140, -440); ctx.lineTo(140, -140);
  ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(36,23,38,.6)'; ctx.stroke();
  if (owner) text(ctx, 'SHERU-1', 470, -292, 34, '#f2c230', INK, 6);
  // cockpit window
  const win = () => ell(ctx, -275, -300, 165, 125, -0.12);
  blob(ctx, '#bfe8fa', win, 0);
  if (pilot) { ctx.save(); ctx.beginPath(); win(); ctx.clip(); pilot(ctx); ctx.restore(); }
  ctx.save(); ctx.beginPath(); win(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.28)';
  ctx.beginPath(); ctx.moveTo(-430, -330); ctx.lineTo(-380, -430); ctx.lineTo(-330, -430); ctx.lineTo(-380, -330); ctx.fill();
  ctx.restore();
  ctx.beginPath(); win(); ctx.lineWidth = 9; ctx.strokeStyle = '#f0c040'; ctx.stroke();
  ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  // sparkles
  const r = rand(11);
  for (let i = 0; i < 9; i++) {
    const x = -400 + r() * 950, y = -440 + r() * 300;
    const k = Math.max(0, Math.sin(t * 3 + i * 2.3));
    if (k < 0.2) continue;
    ctx.fillStyle = `rgba(255,255,255,${k})`;
    const s = 26 * k;
    ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.22, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.22, y); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x, y + s * 0.22); ctx.lineTo(x + s, y); ctx.lineTo(x, y - s * 0.22); ctx.fill();
  }
  // tail rotor
  ctx.save(); ctx.translate(660, -320);
  blob(ctx, `rgba(230,240,255,${0.2 + 0.4 * rotorSpeed})`, () => ell(ctx, 0, 0, 70, 70), 4);
  ctx.rotate(rotorAngle * 2.3);
  limb(ctx, [[-70, 0], [70, 0]], 10, '#3b3f4a');
  ctx.restore();
  // mast + main rotor
  blob(ctx, '#3b3f4a', () => ctx.rect(-25, -500, 30, 45));
  if (rotorSpeed > 0.3) blob(ctx, `rgba(240,248,255,${0.12 + 0.2 * rotorSpeed})`, () => ell(ctx, -10, -505, 640, 42), 0);
  for (let k = 0; k < 2; k++) {
    const a = rotorAngle + k * Math.PI;
    const bx = Math.cos(a) * 640, by = Math.sin(a) * 42;
    limb(ctx, [[-10, -505], [-10 + bx, -505 + by]], 16, '#2f333c');
  }
  blob(ctx, '#f0c040', () => ell(ctx, -10, -505, 26, 18));
  ctx.restore();
}

// gold coins / confetti, deterministic in time
function particles(ctx, t, t0, count, area, kinds) {
  if (t < t0) return;
  const r = rand(Math.round(t0 * 100));
  for (let i = 0; i < count; i++) {
    const delay = r() * 2.2, age = t - t0 - delay;
    const x0 = area.x + r() * area.w, vy = 380 + r() * 300, spin = 3 + r() * 6;
    if (age < 0) continue;
    const y = area.y + age * vy + 0.5 * 300 * age * age;
    if (y > area.y + area.h + 400) continue;
    const x = x0 + Math.sin(age * 2 + i) * 40;
    const kind = kinds[i % kinds.length];
    ctx.save(); ctx.translate(x, y); ctx.rotate(age * spin);
    if (kind === 'coin') {
      blob(ctx, '#f2c230', () => ell(ctx, 0, 0, 26 * Math.abs(Math.cos(age * spin)) + 4, 26), 4);
    } else {
      ctx.fillStyle = kind; ctx.fillRect(-12, -6, 24, 12);
    }
    ctx.restore();
  }
}

window.WORLD = { drawHall, spotlights, drawAudience, drawHeli, particles, HELI, PODIUM, WALL_Y };
})();
