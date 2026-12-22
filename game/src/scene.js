// scene.js — the whole study, hand-drawn on one canvas: moonlit window, bookshelf with a
// glass cabinet, lighthouse painting (the clue in plain sight), the stopped clock, desk with
// keypad drawer, floor safe with a dial, and the triple-locked door. Pure drawing, no assets.

export const HOTSPOTS = [
  { id: 'window',   x: 58,   y: 62,  w: 196, h: 286, label: 'Window' },
  { id: 'safe',     x: 78,   y: 398, w: 196, h: 186, label: 'Floor safe — dial lock' },
  { id: 'shelf',    x: 302,  y: 112, w: 172, h: 472, label: 'Bookshelf & glass cabinet' },
  { id: 'painting', x: 516,  y: 62,  w: 252, h: 216, label: 'Lighthouse painting' },
  { id: 'clock',    x: 798,  y: 62,  w: 118, h: 152, label: 'Stopped wall clock' },
  { id: 'calendar', x: 934,  y: 84,  w: 86,  h: 132, label: 'Calendar' },
  { id: 'desk',     x: 498,  y: 392, w: 372, h: 208, label: 'Desk — keypad drawer' },
  { id: 'door',     x: 1038, y: 84,  w: 196, h: 516, label: 'The locked door' },
];

const BOOK_COLORS = ['#7a3b2e', '#2e5a6b', '#6b5a2e', '#4a2e5a', '#2e6b4a', '#8a5a2b', '#5a2e3b', '#33506e'];

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function fillRR(ctx, x, y, w, h, r, style) { rr(ctx, x, y, w, h, r); ctx.fillStyle = style; ctx.fill(); }
function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}
function shadowEllipse(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save(); ctx.fillStyle = `rgba(8,4,14,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

/* ---------------------------------- room shell ---------------------------------- */
function drawWallsAndFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 545, [[0, '#4b3a5e'], [0.6, '#3d2d4e'], [1, '#322544']]);
  ctx.fillRect(0, 0, 1280, 545);
  // damask wallpaper diamonds
  ctx.save(); ctx.strokeStyle = 'rgba(255,220,160,0.055)'; ctx.lineWidth = 1.4;
  for (let x = -40; x < 1320; x += 56) for (let y = 6; y < 545; y += 56) {
    ctx.beginPath(); ctx.moveTo(x + 28, y); ctx.lineTo(x + 56, y + 28);
    ctx.lineTo(x + 28, y + 56); ctx.lineTo(x, y + 28); ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  // wainscoting + skirting
  ctx.fillStyle = '#2c1f3a'; ctx.fillRect(0, 452, 1280, 93);
  ctx.fillStyle = '#57406e'; ctx.fillRect(0, 448, 1280, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let x = 30; x < 1280; x += 128) ctx.strokeRect(x, 468, 96, 62);
  // floorboards in perspective
  ctx.fillStyle = grad(ctx, 0, 545, 0, 720, [[0, '#5d4128'], [1, '#3c2817']]);
  ctx.fillRect(0, 545, 1280, 175);
  ctx.strokeStyle = 'rgba(20,10,4,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) {
    const xTop = i * 96 - 60;
    ctx.beginPath(); ctx.moveTo(xTop, 545); ctx.lineTo(xTop + (xTop - 640) * 0.35, 720); ctx.stroke();
  }
  for (const y of [578, 618, 666]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  // rug
  shadowEllipse(ctx, 640, 662, 330, 52, 0.3);
  ctx.save();
  ctx.beginPath(); ctx.ellipse(640, 656, 322, 50, 0, 0, Math.PI * 2);
  ctx.fillStyle = grad(ctx, 320, 610, 960, 700, [[0, '#7a3040'], [0.5, '#93394a'], [1, '#6e2a3a']]); ctx.fill();
  ctx.strokeStyle = '#d9a45c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 656, 272, 38, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,220,160,0.55)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

/* ----------------------------------- window ----------------------------------- */
function drawWindow(ctx, t) {
  const { x, y, w, h } = HOTSPOTS[0];
  shadowEllipse(ctx, x + w / 2, y + h + 26, 120, 14, 0.25);
  fillRR(ctx, x - 10, y - 10, w + 20, h + 20, 8, '#2e2138');
  const sky = grad(ctx, x, y, x, y + h, [[0, '#101c3d'], [0.7, '#1d2f57'], [1, '#2c4470']]);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // stars (deterministic twinkle)
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 67) % w), sy = y + ((i * 43) % (h - 40));
    ctx.fillStyle = `rgba(255,246,214,${0.35 + 0.5 * Math.abs(Math.sin(t / 900 + i))})`;
    ctx.fillRect(sx, sy, 2, 2);
  }
  // moon + halo
  const halo = ctx.createRadialGradient(x + 142, y + 62, 6, x + 142, y + 62, 74);
  halo.addColorStop(0, 'rgba(255,240,190,0.5)'); halo.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = halo; ctx.fillRect(x + 60, y - 16, 164, 164);
  ctx.fillStyle = '#f7ecc4'; ctx.beginPath(); ctx.arc(x + 142, y + 62, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e6d5a2';
  for (const [cx, cy, r] of [[132, 52, 6], [152, 74, 4], [146, 46, 3]]) {
    ctx.beginPath(); ctx.arc(x + cx, y + cy, r, 0, Math.PI * 2); ctx.fill();
  }
  // distant rooftops + lit windows
  ctx.fillStyle = '#0c1428';
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x, y + h - 52); ctx.lineTo(x + 52, y + h - 88);
  ctx.lineTo(x + 104, y + h - 52); ctx.lineTo(x + 150, y + h - 78); ctx.lineTo(x + w, y + h - 46);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffca6a';
  for (const [wx, wy] of [[30, 238], [72, 252], [128, 244], [164, 258]]) ctx.fillRect(x + wx, y + wy, 9, 12);
  // frame mullions + curtains
  ctx.fillStyle = '#3a2a48';
  ctx.fillRect(x + w / 2 - 4, y, 8, h); ctx.fillRect(x, y + h / 2 - 4, w, 8);
  ctx.strokeStyle = '#57406e'; ctx.lineWidth = 3; ctx.strokeRect(x, y, w, h);
  for (const side of [0, 1]) {
    const cx = side ? x + w - 26 : x - 4;
    ctx.fillStyle = grad(ctx, cx, y, cx + 30, y, [[0, '#5e2436'], [0.5, '#84344a'], [1, '#4c1c2c']]);
    ctx.beginPath(); ctx.moveTo(cx, y - 14);
    ctx.bezierCurveTo(cx + 30, y + 60, cx + 6, y + 170, cx + 24, y + h + 22);
    ctx.lineTo(cx - 6, y + h + 22); ctx.bezierCurveTo(cx - 2, y + 160, cx - 8, y + 60, cx, y - 14);
    ctx.fill();
  }
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(x - 18, y - 20, w + 36, 7); // curtain rod
  // moonlight spill
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgba(150,180,255,0.07)';
  ctx.beginPath(); ctx.moveTo(x + 10, y + h); ctx.lineTo(x + w - 6, y + h);
  ctx.lineTo(x + w + 210, 720); ctx.lineTo(x + 130, 720); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/* ------------------------------------ safe ------------------------------------ */
function drawSafe(ctx, state, t) {
  const { x, y, w, h } = HOTSPOTS[1];
  shadowEllipse(ctx, x + w / 2, y + h + 8, 118, 16);
  fillRR(ctx, x, y, w, h, 14, grad(ctx, x, y, x + w, y + h, [[0, '#5b6575'], [0.5, '#3e4653'], [1, '#2b323d']]));
  ctx.strokeStyle = '#171c24'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 14); ctx.stroke();
  fillRR(ctx, x + 14, y + 14, w - 28, h - 28, 10, 'rgba(255,255,255,0.05)');
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; rr(ctx, x + 14, y + 14, w - 28, h - 28, 10); ctx.stroke();
  // rivets
  ctx.fillStyle = '#c7cfda';
  for (const [rx, ry] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) {
    ctx.beginPath(); ctx.arc(x + rx, y + ry, 5, 0, Math.PI * 2); ctx.fill();
  }
  if (state.safeOpen) {
    fillRR(ctx, x + 22, y + 22, w - 44, h - 44, 8, '#0d0f13');
    ctx.font = '44px serif'; ctx.textAlign = 'center';
    if (!state.tookSafeItems) ctx.fillText('🗝️ 🔋', x + w / 2, y + h / 2 + 16);
    else { ctx.fillStyle = '#5a6472'; ctx.font = 'italic 17px Georgia'; ctx.fillText('empty', x + w / 2, y + h / 2 + 6); }
    // swung-open door slab
    ctx.save(); ctx.translate(x + 6, y + h / 2); ctx.transform(0.42, 0.1, 0, 1, 0, 0);
    fillRR(ctx, -w + 18, -h / 2 + 8, w - 30, h - 16, 12,
      grad(ctx, -w, 0, 0, 0, [[0, '#454f5e'], [1, '#6a7585']]));
    ctx.restore();
  } else {
    // combination dial
    const cx = x + 66, cy = y + h / 2;
    ctx.fillStyle = '#1d222b'; ctx.beginPath(); ctx.arc(cx, cy, 47, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = grad(ctx, cx - 40, cy - 40, cx + 40, cy + 40, [[0, '#9aa5b5'], [1, '#4c5563']]);
    ctx.beginPath(); ctx.arc(cx, cy, 41, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#141a21'; ctx.font = 'bold 15px Courier New'; ctx.textAlign = 'center';
    for (let d = 0; d < 10; d++) {
      const a = (d / 10) * Math.PI * 2 - Math.PI / 2;
      ctx.fillText(String(d), cx + Math.cos(a) * 30, cy + Math.sin(a) * 30 + 5);
    }
    ctx.fillStyle = '#2c333e'; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.moveTo(cx - 7, cy - 56); ctx.lineTo(cx + 7, cy - 56); ctx.lineTo(cx, cy - 44); ctx.closePath(); ctx.fill();
    // handle wheel
    const hx = x + 148;
    ctx.strokeStyle = '#c7cfda'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(hx, cy, 27, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6;
    for (let s = 0; s < 3; s++) {
      const a = s * (Math.PI * 2 / 3) + 0.5;
      ctx.beginPath(); ctx.moveTo(hx, cy); ctx.lineTo(hx + Math.cos(a) * 27, cy + Math.sin(a) * 27); ctx.stroke();
    }
    ctx.fillStyle = '#e8eef6'; ctx.beginPath(); ctx.arc(hx, cy, 8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('🔒 DIAL SAFE', x + w / 2, y - 10);
}

/* --------------------------------- bookshelf --------------------------------- */
function drawBookshelf(ctx, state) {
  const { x, y, w, h } = HOTSPOTS[2];
  shadowEllipse(ctx, x + w / 2, y + h + 8, 104, 15);
  fillRR(ctx, x, y, w, h, 6, grad(ctx, x, y, x + w, y, [[0, '#5d4128'], [0.5, '#6f4e30'], [1, '#4c341e']]));
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 6); ctx.stroke();
  // glass cabinet (top) — brass-key lock
  fillRR(ctx, x + 12, y + 14, w - 24, 128, 4, state.cabinetOpen ? '#1d1409' : 'rgba(160,200,225,0.20)');
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.5; ctx.strokeRect(x + 12, y + 14, w - 24, 128);
  if (state.cabinetOpen) {
    ctx.font = '40px serif'; ctx.textAlign = 'center';
    if (!state.tookScrewdriver) ctx.fillText('🪛', x + w / 2, y + 92);
    ctx.strokeStyle = 'rgba(160,200,225,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 12, y + 14); ctx.lineTo(x - 26, y + 40); ctx.lineTo(x - 26, y + 150); ctx.lineTo(x + 12, y + 142); ctx.stroke();
  } else {
    // curios behind glass: hourglass, globe, gear
    ctx.font = '34px serif'; ctx.textAlign = 'center';
    ctx.fillText('⏳', x + 44, y + 76); ctx.fillText('🌐', x + 88, y + 78); ctx.fillText('⚙️', x + 130, y + 76);
    ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(x + 30, y + 138); ctx.lineTo(x + 86, y + 18); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#ffd98a'; ctx.beginPath(); ctx.arc(x + w - 26, y + 78, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#43331c'; ctx.fillRect(x + w - 28, y + 78, 4, 9);
  }
  ctx.fillStyle = '#ffe9bb'; ctx.font = 'bold 13.5px Georgia'; ctx.textAlign = 'center';
  ctx.fillText(state.cabinetOpen ? 'cabinet open' : '🔒 glass cabinet', x + w / 2, y + 162);
  // three shelves of books
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = y + 196 + shelf * 92;
    let bx = x + 16;
    for (let i = 0; bx < x + w - 34; i++) {
      const bw = 15 + ((i * 7 + shelf * 5) % 9);
      const bh = 58 + ((i * 11 + shelf * 7) % 18);
      ctx.fillStyle = BOOK_COLORS[(i + shelf * 3) % BOOK_COLORS.length];
      ctx.fillRect(bx, sy + 74 - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,220,150,0.75)';
      ctx.fillRect(bx + 2, sy + 74 - bh + 7, bw - 4, 2.4);
      ctx.fillRect(bx + 2, sy + 74 - 12, bw - 4, 2.4);
      bx += bw + 2.5;
    }
    ctx.fillStyle = '#3c2817'; ctx.fillRect(x + 8, sy + 74, w - 16, 9);
    ctx.fillStyle = 'rgba(255,220,160,0.18)'; ctx.fillRect(x + 8, sy + 74, w - 16, 2);
  }
  // plant pot on top
  ctx.font = '38px serif'; ctx.fillText('🪴', x + w / 2, y - 8);
}

/* --------------------------- painting (the clue) --------------------------- */
function drawPainting(ctx, t) {
  const { x, y, w, h } = HOTSPOTS[3];
  fillRR(ctx, x - 8, y - 8, w + 16, h + 16, 6, grad(ctx, x, y, x + w, y + h, [[0, '#c9a45c'], [0.5, '#97763a'], [1, '#b08a4c']]));
  const sea = grad(ctx, x, y, x, y + h, [[0, '#f2a65a'], [0.42, '#d96f4e'], [0.55, '#31556e'], [1, '#1d3a52']]);
  ctx.fillStyle = sea; ctx.fillRect(x, y, w, h);
  // sun + clouds
  ctx.fillStyle = '#ffe3a3'; ctx.beginPath(); ctx.arc(x + 178, y + 84, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,170,0.8)';
  for (const [cx, cy, cw] of [[58, 40, 74], [150, 26, 58], [206, 56, 66]]) {
    ctx.beginPath(); ctx.ellipse(x + cx, y + cy, cw / 2, 11, 0, 0, Math.PI * 2); ctx.fill();
  }
  // lighthouse on rocks, beam sweeping
  ctx.fillStyle = '#26313d';
  ctx.beginPath(); ctx.moveTo(x + 34, y + h); ctx.lineTo(x + 62, y + 138); ctx.lineTo(x + 118, y + 138);
  ctx.lineTo(x + 146, y + h); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i % 2 ? '#b23a3a' : '#f3ead8';
    const ly = y + 52 + i * 18, lw = 30 - i * 1.6;
    ctx.fillRect(x + 90 - lw / 2, ly, lw, 18);
  }
  ctx.fillStyle = '#26313d'; ctx.fillRect(x + 74, y + 38, 32, 15);
  ctx.beginPath(); ctx.moveTo(x + 70, y + 38); ctx.lineTo(x + 90, y + 22); ctx.lineTo(x + 110, y + 38); ctx.closePath(); ctx.fill();
  const lampGlow = 0.75 + 0.25 * Math.sin(t / 480);
  ctx.fillStyle = `rgba(255,230,150,${lampGlow})`; ctx.fillRect(x + 82, y + 40, 16, 11);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = `rgba(255,226,140,${0.16 * lampGlow})`;
  ctx.beginPath(); ctx.moveTo(x + 98, y + 45); ctx.lineTo(x + w - 4, y + 14); ctx.lineTo(x + w - 4, y + 92); ctx.closePath(); ctx.fill();
  ctx.restore();
  // waves
  ctx.strokeStyle = 'rgba(220,240,255,0.65)'; ctx.lineWidth = 2.4;
  for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
    const wx = x + 128 + i * 22 + (row % 2) * 10, wy = y + 150 + row * 16;
    ctx.beginPath(); ctx.arc(wx, wy, 8, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  }
  // gulls
  ctx.strokeStyle = '#3a2c33'; ctx.lineWidth = 2;
  for (const [gx, gy] of [[170, 34], [198, 46], [146, 52]]) {
    ctx.beginPath(); ctx.arc(x + gx - 7, y + gy, 7, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + gx + 7, y + gy, 7, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // brass plaque — the year, in plain sight
  fillRR(ctx, x + w / 2 - 74, y + h + 14, 148, 27, 4, grad(ctx, x, y + h, x, y + h + 41, [[0, '#d9b96e'], [1, '#97763a']]));
  ctx.fillStyle = '#2c1f0d'; ctx.font = 'bold 17px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('EST. 1893', x + w / 2, y + h + 33);
}

/* ------------------------------ clock & calendar ------------------------------ */
function drawClock(ctx) {
  const { x, y, w, h } = HOTSPOTS[4];
  const cx = x + w / 2, cy = y + 58;
  fillRR(ctx, x + 14, y, w - 28, h, 12, grad(ctx, x, y, x + w, y, [[0, '#6f4e30'], [1, '#4c341e']]));
  ctx.strokeStyle = '#2c1c0e'; ctx.lineWidth = 2.5; rr(ctx, x + 14, y, w - 28, h, 12); ctx.stroke();
  ctx.fillStyle = '#f6ead0'; ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#43331c'; ctx.font = 'bold 14px Georgia'; ctx.textAlign = 'center';
  const numerals = ['XII', 'III', 'VI', 'IX'];
  numerals.forEach((n, i) => {
    const a = i * Math.PI / 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * 33, cy + Math.sin(a) * 33 + 5);
  });
  for (let m = 0; m < 12; m++) {
    const a = m * Math.PI / 6;
    ctx.fillRect(cx + Math.cos(a) * 40 - 1, cy + Math.sin(a) * 40 - 1, 2, 2);
  }
  // hands stopped at 7:42
  const hourA = ((7 + 42 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (42 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#26313d'; ctx.lineCap = 'round';
  ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourA) * 24, cy + Math.sin(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minA) * 36, cy + Math.sin(minA) * 36); ctx.stroke();
  ctx.fillStyle = '#b23a3a'; ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
  // still pendulum behind glass
  fillRR(ctx, cx - 26, y + 108, 52, 38, 5, 'rgba(160,200,225,0.16)');
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, y + 110); ctx.lineTo(cx + 13, y + 136); ctx.stroke();
  ctx.fillStyle = '#d9b96e'; ctx.beginPath(); ctx.arc(cx + 14, y + 138, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9bb'; ctx.font = 'italic 13.5px Georgia';
  ctx.fillText('stopped at 7:42', cx, y + h + 18);
}

function drawCalendar(ctx) {
  const { x, y, w, h } = HOTSPOTS[5];
  fillRR(ctx, x, y, w, h, 5, '#f6ead0');
  ctx.fillStyle = '#b23a3a'; ctx.fillRect(x, y, w, 26);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('OCTOBER', x + w / 2, y + 18);
  ctx.font = '12px Georgia';
  for (let d = 1; d <= 28; d++) {
    const col = (d - 1) % 7, row = Math.floor((d - 1) / 7);
    const dx = x + 10 + col * 11.5, dy = y + 44 + row * 21;
    ctx.fillStyle = d === 14 ? '#b23a3a' : '#6b5a44';
    ctx.font = d === 14 ? 'bold 13px Georgia' : '12px Georgia';
    ctx.fillText(String(d), dx, dy);
    if (d === 14) { ctx.strokeStyle = '#b23a3a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(dx, dy - 4, 9, 8, -0.2, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.fillStyle = '#43331c'; ctx.font = 'italic 12.5px Georgia';
  ctx.fillText('“the day it', x + w / 2, y + h - 16);
  ctx.fillText('all stopped”', x + w / 2, y + h - 2);
}

/* ------------------------------------ desk ------------------------------------ */
function drawDesk(ctx, state, t) {
  const { x, y, w, h } = HOTSPOTS[6];
  shadowEllipse(ctx, x + w / 2, y + h + 6, 210, 18);
  // legs + body
  ctx.fillStyle = '#3c2817';
  ctx.fillRect(x + 16, y + 96, 20, h - 96); ctx.fillRect(x + w - 36, y + 96, 20, h - 96);
  fillRR(ctx, x + 6, y + 34, w - 12, 74, 6, grad(ctx, x, y + 34, x, y + 108, [[0, '#6f4e30'], [1, '#54391f']]));
  // desktop slab
  fillRR(ctx, x - 8, y + 18, w + 16, 22, 7, grad(ctx, x, y + 18, x, y + 40, [[0, '#8a6238'], [1, '#654626']]));
  ctx.fillStyle = 'rgba(255,220,160,0.25)'; ctx.fillRect(x - 8, y + 18, w + 16, 3);
  // drawer front with keypad (lock #1)
  const dx = x + 96, dy = y + 46, dw = 180, dh = 54;
  if (state.drawerOpen) {
    fillRR(ctx, dx - 8, dy + 8, dw + 16, dh + 6, 5, '#241608');
    fillRR(ctx, dx - 14, dy + 34, dw + 28, 30, 5, grad(ctx, dx, dy + 34, dx, dy + 64, [[0, '#7a5636'], [1, '#54391f']]));
    ctx.font = '30px serif'; ctx.textAlign = 'center';
    if (!state.tookDrawerItems) ctx.fillText('🗝️ 📜', x + w / 2, dy + 58);
    ctx.fillStyle = '#7dff9a'; ctx.font = 'bold 13px Courier New';
    ctx.fillText('OPEN', dx + dw - 24, dy + 24);
  } else {
    fillRR(ctx, dx, dy, dw, dh, 6, grad(ctx, dx, dy, dx, dy + dh, [[0, '#7a5636'], [1, '#5d4128']]));
    ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, dx + 6, dy + 6, dw - 12, dh - 12, 4); ctx.stroke();
    // glowing keypad
    fillRR(ctx, dx + 58, dy + 8, 64, 38, 6, '#101a12');
    ctx.fillStyle = '#7dff9a'; ctx.font = 'bold 17px Courier New'; ctx.textAlign = 'center';
    ctx.fillText('• • • •', dx + 90, dy + 27);
    ctx.fillStyle = `rgba(125,255,154,${0.55 + 0.35 * Math.sin(t / 350)})`;
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++)
      ctx.fillRect(dx + 68 + c * 13, dy + 33 + r * 7, 8, 4);
    ctx.fillStyle = '#ffd98a'; ctx.font = 'bold 14px Georgia';
    ctx.fillText('🔒', dx + 26, dy + 35); ctx.fillText('keypad', dx + dw - 32, dy + 35);
  }
  // side drawers
  for (const sx of [x + 22, x + w - 88]) {
    fillRR(ctx, sx, dy, 66, dh, 6, '#654626');
    ctx.strokeStyle = 'rgba(201,164,92,0.6)'; ctx.lineWidth = 1.6; rr(ctx, sx + 5, dy + 5, 56, dh - 10, 4); ctx.stroke();
    ctx.fillStyle = '#d9b96e'; ctx.beginPath(); ctx.arc(sx + 33, dy + dh / 2, 6, 0, Math.PI * 2); ctx.fill();
  }
  // banker's lamp with warm glow
  const lx = x + 58, ly = y + 18;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const glow = ctx.createRadialGradient(lx, ly - 52, 8, lx, ly - 52, 210);
  glow.addColorStop(0, 'rgba(255,190,90,0.34)'); glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(lx - 215, ly - 265, 430, 430); ctx.restore();
  ctx.strokeStyle = '#97763a'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(lx, ly); ctx.quadraticCurveTo(lx - 4, ly - 44, lx + 14, ly - 56); ctx.stroke();
  ctx.fillStyle = '#97763a'; ctx.beginPath(); ctx.ellipse(lx, ly + 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = grad(ctx, lx - 34, ly - 84, lx + 44, ly - 44, [[0, '#2e8a5a'], [1, '#17573a']]);
  ctx.beginPath(); ctx.ellipse(lx + 8, ly - 62, 42, 24, -0.25, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.ellipse(lx + 8, ly - 60, 34, 9, -0.25, 0, Math.PI); ctx.fill();
  // papers, ink, gears, mug, spectacles
  ctx.save(); ctx.translate(x + 196, y + 12); ctx.rotate(-0.06);
  fillRR(ctx, -52, -6, 104, 22, 2, '#f6ead0');
  ctx.strokeStyle = 'rgba(90,70,50,0.6)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-42, 1 + i * 6); ctx.lineTo(38 - i * 12, 1 + i * 6); ctx.stroke(); }
  ctx.restore();
  ctx.font = '30px serif'; ctx.textAlign = 'center';
  ctx.fillText('⚙️', x + 292, y + 16); ctx.fillText('☕', x + 330, y + 16);
  ctx.font = '24px serif'; ctx.fillText('🕯️', x + 140, y + 14);
}

/* ------------------------------------ door ------------------------------------ */
function drawDoor(ctx, state, t) {
  const { x, y, w, h } = HOTSPOTS[7];
  shadowEllipse(ctx, x + w / 2, y + h + 8, 118, 15);
  fillRR(ctx, x - 12, y - 14, w + 24, h + 14, 10, '#2e2138');
  if (state.doorOpen) {
    // dawn beyond
    const dawn = grad(ctx, x, y, x, y + h, [[0, '#ffe3a3'], [0.45, '#f2a65a'], [1, '#7a9a6b']]);
    ctx.fillStyle = dawn; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x + w / 2, y + 190, 44, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a6b4a';
    ctx.beginPath(); ctx.moveTo(x, y + h); ctx.quadraticCurveTo(x + 60, y + h - 120, x + 130, y + h - 60);
    ctx.quadraticCurveTo(x + 170, y + h - 30, x + w, y + h - 70); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.fillText('🕊️', x + 52, y + 96); ctx.fillText('🕊️', x + 140, y + 130);
    // door swung toward viewer
    ctx.save(); ctx.translate(x + 4, y); ctx.transform(0.34, 0.05, 0, 1, 0, 0);
    fillRR(ctx, -w + 16, 0, w - 16, h, 8, grad(ctx, -w, 0, 0, 0, [[0, '#4c341e'], [1, '#6f4e30']]));
    ctx.restore();
    return;
  }
  fillRR(ctx, x, y, w, h, 8, grad(ctx, x, y, x + w, y, [[0, '#6f4e30'], [0.5, '#7d5a36'], [1, '#54391f']]));
  ctx.strokeStyle = 'rgba(30,18,8,0.55)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + i * w / 5, y + 8); ctx.lineTo(x + i * w / 5, y + h - 8); ctx.stroke(); }
  // recessed panels
  for (const py of [y + 34, y + 216]) {
    fillRR(ctx, x + 26, py, w - 52, 148, 8, 'rgba(0,0,0,0.16)');
    ctx.strokeStyle = 'rgba(255,220,160,0.28)'; ctx.lineWidth = 2.4; rr(ctx, x + 26, py, w - 52, 148, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; rr(ctx, x + 36, py + 10, w - 72, 128, 6); ctx.stroke();
  }
  // iron bands + studs
  for (const by of [y + 196, y + 392]) {
    ctx.fillStyle = '#2b323d'; ctx.fillRect(x, by, w, 20);
    ctx.fillStyle = '#9aa5b5';
    for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(x + 20 + i * 32, by + 10, 4, 0, Math.PI * 2); ctx.fill(); }
  }
  // electronic panel (lock #3) + keyhole + handle
  const px = x + 22, py = y + 252;
  fillRR(ctx, px, py, 62, 96, 8, '#141a21');
  ctx.strokeStyle = state.panelPowered ? '#7dff9a' : '#4c5563'; ctx.lineWidth = 2.4; rr(ctx, px, py, 62, 96, 8); ctx.stroke();
  const ledOn = state.panelPowered || Math.sin(t / 600) > 0.55;
  ctx.fillStyle = state.panelPowered ? '#7dff9a' : (ledOn ? '#ff5a5a' : '#5a2a2a');
  ctx.beginPath(); ctx.arc(px + 31, py + 18, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = state.panelPowered ? '#7dff9a' : '#3a4a42';
  ctx.font = 'bold 15px Courier New'; ctx.textAlign = 'center';
  ctx.fillText(state.panelPowered ? 'READY' : 'NO PWR', px + 31, py + 46);
  ctx.fillStyle = '#2c3a33';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++)
    ctx.fillRect(px + 10 + c * 16, py + 56 + r * 12, 11, 8);
  // handle + keyhole plate
  ctx.fillStyle = '#c9a45c'; ctx.beginPath(); ctx.arc(x + w - 34, y + 292, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#43331c'; ctx.beginPath(); ctx.arc(x + w - 34, y + 288, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x + w - 37, y + 288, 6, 11);
  ctx.strokeStyle = '#d9b96e'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + w - 34, y + 330); ctx.lineTo(x + w - 84, y + 344); ctx.stroke();
  ctx.fillStyle = '#ffe9bb'; ctx.font = 'bold 15px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('🔒🔒🔒 THE DOOR', x + w / 2, y - 24);
}

/* ------------------------------ cat & finishing ------------------------------ */
function drawCat(ctx, t) {
  const breathe = Math.sin(t / 700) * 1.6;
  ctx.save(); ctx.translate(452, 646);
  shadowEllipse(ctx, 0, 16, 62, 12, 0.3);
  ctx.fillStyle = '#3a3348';
  ctx.beginPath(); ctx.ellipse(0, 0, 56, 24 + breathe, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(46, -12 + breathe * 0.4, 20, 0, Math.PI * 2); ctx.fill();
  for (const ex of [34, 56]) {
    ctx.beginPath(); ctx.moveTo(ex - 8, -26); ctx.lineTo(ex, -42); ctx.lineTo(ex + 9, -25); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#3a3348'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-52, 6); ctx.quadraticCurveTo(-86, 2, -80, -20 + Math.sin(t / 500) * 4); ctx.stroke();
  ctx.strokeStyle = '#cbb98f'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(40, -14, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(56, -14, 5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  ctx.fillStyle = 'rgba(220,225,255,0.75)'; ctx.font = 'italic 19px Georgia'; ctx.textAlign = 'left';
  ctx.fillText('z', 72, -34 + Math.sin(t / 600) * 3);
  ctx.font = 'italic 14px Georgia'; ctx.fillText('z', 86, -48 + Math.sin(t / 600 + 1) * 3);
  ctx.restore();
}

export function drawRoom(ctx, state, hoverId, t) {
  ctx.clearRect(0, 0, 1280, 720);
  drawWallsAndFloor(ctx);
  drawWindow(ctx, t);
  drawPainting(ctx, t);
  drawClock(ctx);
  drawCalendar(ctx);
  drawBookshelf(ctx, state);
  drawSafe(ctx, state, t);
  drawDesk(ctx, state, t);
  drawDoor(ctx, state, t);
  drawCat(ctx, t);
  // vignette
  const v = ctx.createRadialGradient(640, 340, 380, 640, 360, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(6,3,12,0.42)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
  // hover highlight + label
  const spot = HOTSPOTS.find((s) => s.id === hoverId);
  if (spot) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,217,138,0.95)'; ctx.lineWidth = 3;
    ctx.setLineDash([10, 7]); ctx.lineDashOffset = -t / 40;
    rr(ctx, spot.x - 5, spot.y - 5, spot.w + 10, spot.h + 10, 12); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 16px Georgia';
    const tw = ctx.measureText(spot.label).width + 26;
    const lx = Math.min(Math.max(spot.x + spot.w / 2 - tw / 2, 8), 1280 - tw - 8);
    const ly = Math.max(spot.y - 42, 8);
    fillRR(ctx, lx, ly, tw, 30, 15, 'rgba(24,16,8,0.92)');
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 1.6; rr(ctx, lx, ly, tw, 30, 15); ctx.stroke();
    ctx.fillStyle = '#ffe9bb'; ctx.textAlign = 'center';
    ctx.fillText(spot.label, lx + tw / 2, ly + 20);
    ctx.restore();
  }
}
