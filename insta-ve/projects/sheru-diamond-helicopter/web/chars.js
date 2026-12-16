// Toon characters: Sheru (lion), Hathi Bhai (elephant), Owl auctioneer.
// Bean heads, plum ink, stick-ish limbs. Origin = feet centre unless noted.
const INK = '#241726';
const LW = 7;

function ell(ctx, x, y, rx, ry, rot = 0) {
  ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}

function fs(ctx, fill, lw = LW) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (lw) {
    ctx.lineWidth = lw; ctx.strokeStyle = INK;
    ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function blob(ctx, fill, draw, lw = LW) { ctx.beginPath(); draw(); fs(ctx, fill, lw); }

function limb(ctx, pts, w, fill) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]);
  ctx.strokeStyle = INK; ctx.lineWidth = w + LW * 2; ctx.stroke();
  ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
}

// two-bone arm: shoulder -> elbow -> hand, elbow bends outward (side = ±1)
function arm(s, h, len, side) {
  const dx = h[0] - s[0], dy = h[1] - s[1];
  let d = Math.hypot(dx, dy);
  const reach = Math.min(d, len * 2 - 1);
  const ux = dx / (d || 1), uy = dy / (d || 1);
  const hand = [s[0] + ux * reach, s[1] + uy * reach];
  const k = Math.sqrt(Math.max(0, len * len - (reach / 2) ** 2));
  const elbow = [(s[0] + hand[0]) / 2 - uy * k * side, (s[1] + hand[1]) / 2 + ux * k * side];
  return [s, elbow, hand];
}

function text(ctx, str, x, y, size, fill, stroke = INK, sw = 0, weight = 900) {
  ctx.font = `${weight} ${size}px "Inter Display", Inter, sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (sw) { ctx.lineWidth = sw; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = fill; ctx.fillText(str, x, y);
}

// ---------------- Sheru ----------------
const LION = { maneOut: '#9c4c18', maneIn: '#c9772b', face: '#e9b04c', muzzle: '#f8e2ae', suit: '#f7f5ef' };

function lionHead(ctx, s) {
  const { t, bristle = 0, angry = 0, mouth = 0, glasses = 1, smirk = false } = s;
  // mane
  const spikes = 26;
  blob(ctx, LION.maneOut, () => {
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2;
      const wob = bristle * 18 * Math.sin(t * 45 + i * 1.7);
      const r = i % 2 ? 182 : 228 + wob;
      const p = [Math.cos(a) * r, Math.sin(a) * r * 1.02 + 10];
      i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
    }
    ctx.closePath();
  });
  blob(ctx, LION.maneIn, () => {
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 + 0.12;
      const r = i % 2 ? 150 : 185;
      const p = [Math.cos(a) * r, Math.sin(a) * r + 10];
      i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]);
    }
    ctx.closePath();
  }, 0);
  // ears
  for (const sx of [-1, 1]) {
    blob(ctx, LION.face, () => ell(ctx, sx * 112, -112, 42, 40));
    blob(ctx, '#b86b33', () => ell(ctx, sx * 112, -108, 20, 18), 0);
  }
  // face (bean: narrower chin)
  blob(ctx, LION.face, () => {
    ctx.moveTo(0, -125);
    ctx.bezierCurveTo(95, -125, 128, -40, 118, 40);
    ctx.bezierCurveTo(108, 120, 50, 150, 0, 150);
    ctx.bezierCurveTo(-50, 150, -108, 120, -118, 40);
    ctx.bezierCurveTo(-128, -40, -95, -125, 0, -125);
  });
  // eyes + brows
  const ey = -22;
  for (const sx of [-1, 1]) {
    blob(ctx, INK, () => ell(ctx, sx * 46, ey, 12, 13 - angry * 5), 0);
    ctx.beginPath();
    ctx.moveTo(sx * 74, ey - 34 - angry * 4);
    ctx.lineTo(sx * 22, ey - 32 + angry * 16);
    ctx.lineWidth = 11; ctx.strokeStyle = '#7a3a14'; ctx.lineCap = 'round'; ctx.stroke();
  }
  // muzzle
  for (const sx of [-1, 1]) blob(ctx, LION.muzzle, () => ell(ctx, sx * 36, 72, 50, 40), 5);
  // mouth
  const m = Math.max(0, Math.min(1, mouth));
  if (m > 0.06) {
    blob(ctx, '#4a1020', () => ell(ctx, 0, 118, 30 + m * 16, 6 + m * 40), 6);
    blob(ctx, '#fff', () => { ctx.rect(-26 - m * 10, 112 - m * 30, 52 + m * 20, 10); }, 0);
    blob(ctx, '#e0607a', () => ell(ctx, 0, 124 + m * 26, 18 + m * 8, 6 + m * 8), 0);
  } else {
    ctx.beginPath();
    if (smirk) { ctx.moveTo(-34, 112); ctx.quadraticCurveTo(10, 126, 44, 100); }
    else { ctx.moveTo(-30, 114); ctx.quadraticCurveTo(0, 124, 30, 114); }
    ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
  }
  // nose
  blob(ctx, '#5b2b2a', () => {
    ctx.moveTo(-30, 38); ctx.quadraticCurveTo(0, 30, 30, 38);
    ctx.quadraticCurveTo(8, 70, 0, 70); ctx.quadraticCurveTo(-8, 70, -30, 38);
  }, 5);
  // aviator sunglasses (glasses 1 = on the eyes, lower values slide them down the nose)
  const gy = ey + (1 - glasses) * 70;
  ctx.beginPath(); ctx.moveTo(-118, gy - 14); ctx.lineTo(-92, gy - 10);
  ctx.moveTo(118, gy - 14); ctx.lineTo(92, gy - 10);
  ctx.lineWidth = 7; ctx.strokeStyle = '#d9a52c'; ctx.stroke();
  for (const sx of [-1, 1]) {
    blob(ctx, '#121417', () => {
      ctx.moveTo(sx * 10, gy - 18);
      ctx.lineTo(sx * 92, gy - 20);
      ctx.bezierCurveTo(sx * 98, gy + 20, sx * 80, gy + 44, sx * 56, gy + 44);
      ctx.bezierCurveTo(sx * 28, gy + 44, sx * 10, gy + 20, sx * 10, gy - 18);
    }, 6);
    ctx.beginPath(); ctx.moveTo(sx * 30, gy + 22); ctx.lineTo(sx * 48, gy - 6);
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-12, gy - 16); ctx.quadraticCurveTo(0, gy - 24, 12, gy - 16);
  ctx.lineWidth = 7; ctx.strokeStyle = '#d9a52c'; ctx.stroke();
}

function paddle(ctx, x, y, label, color = '#f2c230') {
  limb(ctx, [[x, y + 20], [x, y - 120]], 14, '#6b3a1f');
  blob(ctx, color, () => ell(ctx, x, y - 200, 105, 85));
  text(ctx, label, x, y - 200, label.length > 6 ? 30 : 40, INK);
}

function drawSheru(ctx, s) {
  const pose = s.pose;
  const hipY = pose === 'sit' ? -190 : -300;
  const shY = pose === 'sit' ? -480 : -600;
  const headY = shY - 200;
  if (pose === 'sit') {
    blob(ctx, '#e0ad35', () => ctx.roundRect(-230, -760, 460, 760, 60));
    blob(ctx, '#a3182f', () => ctx.roundRect(-195, -725, 390, 520, 50), 5);
    blob(ctx, '#a3182f', () => ctx.roundRect(-250, -230, 500, 110, 30));
  }
  // legs
  if (pose === 'stand') {
    limb(ctx, [[-70, hipY], [-82, -30]], 82, LION.suit);
    limb(ctx, [[70, hipY], [82, -30]], 82, LION.suit);
  } else if (pose === 'sit') {
    limb(ctx, [[-75, hipY], [-95, -130], [-98, -30]], 80, LION.suit);
    limb(ctx, [[75, hipY], [95, -130], [98, -30]], 80, LION.suit);
  }
  if (pose !== 'cockpit') for (const sx of [-1, 1]) blob(ctx, '#121212', () => ell(ctx, sx * 100, -14, 62, 26));
  // jacket
  blob(ctx, LION.suit, () => {
    ctx.moveTo(-150, hipY + 20);
    ctx.quadraticCurveTo(-185, shY + 120, -150, shY + 10);
    ctx.quadraticCurveTo(0, shY - 25, 150, shY + 10);
    ctx.quadraticCurveTo(185, shY + 120, 150, hipY + 20);
    ctx.closePath();
  });
  blob(ctx, '#15151a', () => { ctx.moveTo(-52, shY - 6); ctx.lineTo(52, shY - 6); ctx.lineTo(0, shY + 170); ctx.closePath(); }, 5);
  ctx.beginPath();
  ctx.moveTo(-52, shY - 6); ctx.lineTo(-18, shY + 210); ctx.lineTo(-90, shY + 70);
  ctx.moveTo(52, shY - 6); ctx.lineTo(18, shY + 210); ctx.lineTo(90, shY + 70);
  ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
  for (const by of [shY + 235, shY + 280]) blob(ctx, '#e0ad35', () => ell(ctx, 0, by, 9, 9), 4);
  // gold chains
  for (const [r, w] of [[62, 10], [96, 13]]) {
    ctx.beginPath(); ctx.arc(0, shY - 40, r, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.lineWidth = w + 8; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = w; ctx.strokeStyle = '#f2c230'; ctx.stroke();
  }
  blob(ctx, '#f2c230', () => ell(ctx, 0, shY + 62, 28, 28));
  text(ctx, 'S', 0, shY + 63, 34, '#8a5a10');
  // head
  ctx.save(); ctx.translate(0, headY); lionHead(ctx, s); ctx.restore();
  // arms (drawn last so raised paws sit over the mane)
  const shoulders = [[-150, shY + 30], [150, shY + 30]];
  const hands = [s.handL, s.handR];
  for (let i = 0; i < 2; i++) {
    const side = i === 0 ? -1 : 1;
    const pts = arm(shoulders[i], hands[i], 175, side);
    limb(ctx, pts, 62, LION.suit);
    if (i === 1 && s.paddle) paddle(ctx, pts[2][0], pts[2][1], s.paddle, '#f2c230');
    blob(ctx, LION.face, () => ell(ctx, pts[2][0], pts[2][1], 34, 34));
  }
}

// ---------------- Hathi Bhai ----------------
const ELE = { skin: '#a3a5b4', dark: '#8a8c9c', ear: '#d2a7b0', coat: '#7c1c2e', gold: '#e1ae37' };

function trunkPath(point, droop, t) {
  // returns sample points from the face down/out to the tip
  const tipRest = [40, 320];
  const tipPoint = [-360, 60 + 25 * Math.sin(t * 6)];
  const tipDroop = [6, 360];
  let tip = [
    tipRest[0] + (tipPoint[0] - tipRest[0]) * point,
    tipRest[1] + (tipPoint[1] - tipRest[1]) * point,
  ];
  tip = [tip[0] + (tipDroop[0] - tip[0]) * droop, tip[1] + (tipDroop[1] - tip[1]) * droop];
  const c1 = [0, 170], c2 = [tip[0] * 0.4, tip[1] + 40 * (1 - point)];
  const pts = [];
  for (let i = 0; i <= 18; i++) {
    const u = i / 18, v = 1 - u;
    pts.push([
      v * v * v * 0 + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * tip[0],
      v * v * v * 40 + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * tip[1],
    ]);
  }
  return pts;
}

function drawHathi(ctx, s) {
  const { t, mouth = 0, paddleUp = 0, point = 0, shock = 0, laugh = 0 } = s;
  const bounce = laugh ? Math.sin(t * 30) * 10 * laugh : 0;
  // legs
  for (const sx of [-1, 1]) {
    blob(ctx, ELE.skin, () => ctx.roundRect(sx * 75 - 48, -280, 96, 280, 30));
    for (const k of [-1, 0, 1]) blob(ctx, '#f1ead8', () => ell(ctx, sx * 75 + k * 24, -8, 11, 9), 4);
  }
  // sherwani
  blob(ctx, ELE.coat, () => {
    ctx.moveTo(-215, -250); ctx.quadraticCurveTo(-235, -480, -175, -640);
    ctx.quadraticCurveTo(0, -690 + bounce, 175, -640);
    ctx.quadraticCurveTo(235, -480, 215, -250);
    ctx.quadraticCurveTo(0, -225, -215, -250);
  });
  ctx.beginPath(); ctx.moveTo(0, -660 + bounce); ctx.lineTo(0, -240);
  ctx.lineWidth = 12; ctx.strokeStyle = ELE.gold; ctx.stroke();
  for (let i = 0; i < 5; i++) blob(ctx, ELE.gold, () => ell(ctx, 0, -600 + i * 70 + bounce, 10, 10), 4);
  for (let i = 0; i < 11; i++) {
    const a = 0.15 * Math.PI + (i / 10) * 0.7 * Math.PI;
    blob(ctx, '#fbf6ea', () => ell(ctx, Math.cos(a) * 120, -700 + Math.sin(a) * 90 + bounce, 11, 11), 3);
  }
  // arms
  const shL = [-185, -600 + bounce], shR = [185, -600 + bounce];
  const handL = laugh ? [-150, -380 + bounce] : [-235, -330];
  const handR = [235 + 40 * paddleUp, -330 - 760 * paddleUp];
  const ptsL = arm(shL, handL, 175, -1);
  const ptsR = arm(shR, handR, 230, 1);
  limb(ctx, ptsL, 76, ELE.coat);
  blob(ctx, ELE.skin, () => ell(ctx, ptsL[2][0], ptsL[2][1], 36, 36));
  // head
  ctx.save(); ctx.translate(0, -820 + bounce);
  const earDrop = shock * 50, earRot = shock * 0.35;
  for (const sx of [-1, 1]) {
    blob(ctx, ELE.skin, () => ell(ctx, sx * 190, -10 + earDrop, 140, 175, sx * (0.25 + earRot)));
    blob(ctx, ELE.ear, () => ell(ctx, sx * 190, 0 + earDrop, 90, 120, sx * (0.25 + earRot)), 0);
  }
  blob(ctx, ELE.skin, () => {
    ctx.moveTo(0, -175);
    ctx.bezierCurveTo(130, -175, 175, -70, 160, 40);
    ctx.bezierCurveTo(145, 130, 70, 160, 0, 160);
    ctx.bezierCurveTo(-70, 160, -145, 130, -160, 40);
    ctx.bezierCurveTo(-175, -70, -130, -175, 0, -175);
  });
  // turban
  blob(ctx, ELE.gold, () => {
    ctx.moveTo(-165, -90); ctx.quadraticCurveTo(-170, -280, 0, -290);
    ctx.quadraticCurveTo(170, -280, 165, -90); ctx.quadraticCurveTo(0, -130, -165, -90);
  });
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-150 + i * 20, -120 - i * 45); ctx.quadraticCurveTo(0, -150 - i * 55, 150 - i * 20, -120 - i * 45);
    ctx.lineWidth = 5; ctx.strokeStyle = '#a77818'; ctx.stroke();
  }
  blob(ctx, '#d0213b', () => ell(ctx, 0, -150, 24, 28));
  blob(ctx, '#fff', () => { ctx.moveTo(0, -175); ctx.quadraticCurveTo(-30, -280, 30, -330); ctx.quadraticCurveTo(10, -250, 8, -175); }, 5);
  // eyes
  for (const sx of [-1, 1]) {
    if (shock > 0.3) {
      blob(ctx, '#fff', () => ell(ctx, sx * 62, -20, 28, 32), 6);
      blob(ctx, INK, () => ell(ctx, sx * 62, -14, 8, 9), 0);
    } else {
      blob(ctx, INK, () => ell(ctx, sx * 62, -14, 11, 12), 0);
      ctx.beginPath(); ctx.moveTo(sx * 88, -22); ctx.quadraticCurveTo(sx * 62, -34, sx * 36, -22);
      ctx.lineWidth = 9; ctx.strokeStyle = ELE.dark; ctx.stroke();
    }
    ctx.beginPath();
    const browLift = shock * 22;
    ctx.moveTo(sx * 92, -58 - browLift - (sx > 0 ? 14 : 0)); ctx.lineTo(sx * 34, -56 - browLift);
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke();
  }
  // tusks
  for (const sx of [-1, 1]) blob(ctx, '#f4ecd6', () => { ctx.moveTo(sx * 40, 80); ctx.quadraticCurveTo(sx * 70, 150, sx * 45, 175); ctx.quadraticCurveTo(sx * 48, 130, sx * 22, 95); }, 5);
  // mouth (beside trunk)
  const m = Math.max(laugh ? 0.55 + 0.35 * Math.abs(Math.sin(t * 15)) : 0, mouth);
  blob(ctx, '#5a1626', () => ell(ctx, 62, 112, 26 + 8 * m, 4 + 28 * m), 6);
  // trunk
  const tp = trunkPath(point, shock, t);
  ctx.lineCap = 'round';
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 1; i < tp.length; i++) {
      const w = 78 - i * 2.6;
      ctx.beginPath(); ctx.moveTo(tp[i - 1][0], tp[i - 1][1]); ctx.lineTo(tp[i][0], tp[i][1]);
      ctx.lineWidth = pass ? w : w + LW * 2; ctx.strokeStyle = pass ? ELE.skin : INK; ctx.stroke();
    }
  }
  for (let i = 4; i < tp.length - 2; i += 3) {
    const [x, y] = tp[i], [x2, y2] = tp[i + 1];
    const a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2, w = (78 - i * 2.6) * 0.35;
    ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * w, y - Math.sin(a) * w); ctx.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w);
    ctx.lineWidth = 4; ctx.strokeStyle = ELE.dark; ctx.stroke();
  }
  if (shock > 0.5) blob(ctx, '#7cc7f2', () => { ctx.moveTo(175, -110); ctx.quadraticCurveTo(200, -60, 175, -45); ctx.quadraticCurveTo(150, -60, 175, -110); }, 5);
  ctx.restore();
  // paddle arm over the body
  limb(ctx, ptsR, 76, ELE.coat);
  if (paddleUp > 0.02) paddle(ctx, ptsR[2][0], ptsR[2][1], '50,000 Cr', '#ffffff');
  blob(ctx, ELE.skin, () => ell(ctx, ptsR[2][0], ptsR[2][1], 36, 36));
}

// ---------------- Owl auctioneer (origin = podium top centre) ----------------
function drawOwl(ctx, s) {
  const { mouth = 0, gavel = 0 } = s;
  blob(ctx, '#8b5a34', () => ell(ctx, 0, -150, 125, 160));
  blob(ctx, '#1b1b22', () => { ctx.moveTo(-125, -150); ctx.quadraticCurveTo(-120, -10, -60, 0); ctx.lineTo(-40, -230); ctx.quadraticCurveTo(-100, -260, -125, -150); }, 5);
  blob(ctx, '#1b1b22', () => { ctx.moveTo(125, -150); ctx.quadraticCurveTo(120, -10, 60, 0); ctx.lineTo(40, -230); ctx.quadraticCurveTo(100, -260, 125, -150); }, 5);
  blob(ctx, '#ead3ab', () => ell(ctx, 0, -120, 55, 100), 5);
  blob(ctx, INK, () => { ctx.moveTo(0, -235); ctx.lineTo(-38, -258); ctx.lineTo(-38, -212); ctx.closePath(); ctx.moveTo(0, -235); ctx.lineTo(38, -258); ctx.lineTo(38, -212); ctx.closePath(); }, 4);
  for (const sx of [-1, 1]) blob(ctx, '#8b5a34', () => { ctx.moveTo(sx * 55, -380); ctx.lineTo(sx * 100, -460); ctx.lineTo(sx * 110, -360); ctx.closePath(); });
  blob(ctx, '#8b5a34', () => ell(ctx, 0, -320, 128, 108));
  blob(ctx, '#c69563', () => ell(ctx, 0, -310, 100, 80), 0);
  for (const sx of [-1, 1]) {
    blob(ctx, '#fff', () => ell(ctx, sx * 50, -325, 40, 40), 9);
    ctx.beginPath(); ell(ctx, sx * 50, -325, 40, 40); ctx.lineWidth = 7; ctx.strokeStyle = '#f2a51f'; ctx.stroke();
    blob(ctx, INK, () => ell(ctx, sx * 46, -322, 15, 15), 0);
  }
  const m = Math.min(1, mouth);
  blob(ctx, '#f2a51f', () => { ctx.moveTo(-18, -295); ctx.lineTo(18, -295); ctx.lineTo(0, -262); ctx.closePath(); }, 5);
  if (m > 0.08) blob(ctx, '#e08d0c', () => { ctx.moveTo(-14, -268 + 2); ctx.lineTo(14, -268 + 2); ctx.lineTo(0, -262 + m * 34); ctx.closePath(); }, 5);
  // wing + gavel: gavel 1 = raised, 0 = struck down on the podium
  const ang = -0.15 - gavel * 1.7;
  const sh = [105, -190];
  const hand = [sh[0] + Math.cos(ang) * 150, sh[1] + Math.sin(ang) * 150];
  limb(ctx, [sh, [sh[0] + Math.cos(ang) * 70 + 10, sh[1] + Math.sin(ang) * 70 + 10], hand], 46, '#7a4c2a');
  ctx.save(); ctx.translate(hand[0], hand[1]); ctx.rotate(ang + Math.PI / 2);
  blob(ctx, '#6b3a1f', () => ctx.roundRect(-9, -10, 18, 120, 8));
  blob(ctx, '#e0ad35', () => ctx.roundRect(-55, 90, 110, 46, 14));
  ctx.restore();
  blob(ctx, '#8b5a34', () => ell(ctx, hand[0], hand[1], 24, 24));
}

function drawPodium(ctx) {
  blob(ctx, '#6b3a1f', () => { ctx.moveTo(-170, 0); ctx.lineTo(170, 0); ctx.lineTo(140, 300); ctx.lineTo(-140, 300); ctx.closePath(); });
  blob(ctx, '#8a4c25', () => ctx.rect(-190, -18, 380, 30));
  blob(ctx, '#e0ad35', () => ell(ctx, 0, 140, 70, 70));
  text(ctx, 'BID', 0, 142, 40, '#6b3a1f');
}

window.CHARS = { INK, ell, fs, blob, limb, text, drawSheru, drawHathi, drawOwl, drawPodium, lionHead };
