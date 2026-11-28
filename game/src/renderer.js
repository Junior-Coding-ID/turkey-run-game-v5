// renderer.js — mesin gambar 5 lapisan statis v5 (painter's algorithm, urutan dikunci)
// L0 dinding/diorama 56..420 | L1 lantai perspektif 420..655 + lis 655..720
// L2 properti belakang & cover 380..565 | L3 bidang aksi y=565 | L4 efek komik + HUD/title/end
import { W, H, Y_GROUND, Y_HUD, ZONES, zoneAt, CORN, HIDES, OVENS, KNIVES, TRAPS,
  X_FREEDOM, X_START, PAL, distM, fmtTime } from './world.js';
import { ovenPhase, knifePhase } from './hazards.js';
import { computeScore, rankOf, fmtScore } from './scoring.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, font, color, align, outline) {
  ctx.font = font;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  if (outline) { ctx.lineWidth = 5; ctx.strokeStyle = '#1A120E'; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.2832); ctx.fillStyle = color; ctx.fill();
}

// ---------- karakter ----------
function drawTurkey(ctx, x, yBase, z, dir, opts) {
  // yBase = 565 (tanah); tubuh naik ke 565 - z
  const o = opts || {};
  const scale = o.scale || 1;
  const bodyY = yBase - z - 42 * scale;
  const flip = dir < 0 ? -1 : 1;
  ctx.save();
  ctx.translate(x, bodyY);
  ctx.scale(flip * scale, scale);
  // ekor kipas 5 bulu
  const cols = ['#C0392B', '#E67E22', '#F1C40F', '#E67E22', '#C0392B'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.45);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = cols[i];
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(-26, -22, 9, 24, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // badan gempal cokelat-keemasan
  ctx.fillStyle = '#8A5A2B';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 30, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#A9713A';
  ctx.beginPath(); ctx.ellipse(6, 8, 24, 18, 0, 0, 6.2832); ctx.fill();
  // sayap (mengembang saat lompat/flutter)
  const wing = o.flutter ? -0.9 : -0.25;
  ctx.save();
  ctx.translate(-6, -4); ctx.rotate(wing);
  ctx.fillStyle = '#6E4520'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(-14, 0, 22, 12, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.restore();
  // kepala + paruh + gelambir + mata besar
  ctx.fillStyle = '#8A5A2B';
  ctx.beginPath(); ctx.arc(26, -30, 16, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E67E22';
  ctx.beginPath(); ctx.moveTo(38, -34); ctx.lineTo(52, -29); ctx.lineTo(38, -24); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#E63946';
  ctx.beginPath(); ctx.ellipse(30, -14, 5, 9, 0, 0, 6.2832); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(30, -36, 7, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#1A120E';
  ctx.beginPath(); ctx.arc(32, -36, 3.2, 0, 6.2832); ctx.fill();
  // jambul
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(22, -44); ctx.lineTo(20, -52); ctx.moveTo(28, -45); ctx.lineTo(28, -54); ctx.stroke();
  // kaki
  ctx.strokeStyle = '#E67E22'; ctx.lineWidth = 4;
  const legSwing = o.runPhase ? Math.sin(o.runPhase) * 6 : 0;
  ctx.beginPath();
  ctx.moveTo(-8, 28); ctx.lineTo(-8 + legSwing, 40);
  ctx.moveTo(10, 28); ctx.lineTo(10 - legSwing, 40);
  ctx.stroke();
  ctx.restore();
}

function drawFarmer(ctx, x, state, dir, time, slipped) {
  const flip = dir < 0 ? -1 : 1;
  ctx.save();
  ctx.translate(x, Y_GROUND);
  if (slipped) ctx.rotate(-1.05); // miring 60 derajat komik
  ctx.scale(flip, 1);
  // kaki + sepatu bot
  ctx.fillStyle = '#4A2F1D';
  ctx.fillRect(-16, -28, 12, 26); ctx.fillRect(4, -28, 12, 26);
  ctx.fillStyle = '#2E1B0E';
  ctx.fillRect(-18, -6, 16, 8); ctx.fillRect(2, -6, 16, 8);
  // badan flanel merah + celemek putih berbercak
  ctx.fillStyle = '#B03024'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-24, -84, 48, 60, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#7E1F16'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-24, -66); ctx.lineTo(24, -66); ctx.moveTo(-24, -48); ctx.lineTo(24, -48); ctx.stroke();
  ctx.fillStyle = '#F5EFE0';
  ctx.beginPath(); ctx.roundRect(-18, -62, 36, 56, 6); ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#9E3E2B';
  ellipse(ctx, -8, -40, 4, 3, '#9E3E2B'); ellipse(ctx, 8, -28, 5, 3, '#9E3E2B'); ellipse(ctx, 0, -52, 3, 3, '#9E3E2B');
  // kepala + jenggot + topi jerami
  ctx.fillStyle = '#E8B98A';
  ctx.beginPath(); ctx.arc(0, -96, 15, 0, 6.2832); ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#6B4226';
  ctx.beginPath(); ctx.ellipse(0, -84, 12, 10, 0, 0, 3.1416); ctx.fill();
  ctx.fillStyle = '#1A120E';
  ctx.beginPath(); ctx.arc(-5, -98, 2, 0, 6.2832); ctx.arc(5, -98, 2, 0, 6.2832); ctx.fill();
  // topi jerami berpinggiran lebar
  ctx.fillStyle = '#E8C25A'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, -108, 34, 8, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -114, 16, 9, 0, 3.1416, 6.2832); ctx.fill(); ctx.stroke();
  // tangan kiri: lentera tembaga bercahaya
  ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-20, -70); ctx.lineTo(-38, -52); ctx.stroke();
  ctx.fillStyle = '#C86A32'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.fillRect(-46, -58, 14, 18);
  ctx.fillStyle = '#FFD54F';
  ctx.fillRect(-43, -55, 8, 12);
  // tangan kanan: pisau/spatula besar
  ctx.strokeStyle = '#8A5A2B'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(20, -70); ctx.lineTo(38, -52); ctx.stroke();
  drawBlade(ctx, 42, -58, 1, 0.55);
  ctx.restore();
  // label state
  if (state === 'SEARCH') text(ctx, '?', x, Y_GROUND - 150, 'bold 44px Georgia', '#FFD54F', 'center', true);
  if (state === 'CHASE') text(ctx, '!', x, Y_GROUND - 150, 'bold 44px Georgia', '#FF3B1F', 'center', true);
  if (state === 'CORNER_SURGE') {
    text(ctx, '!!', x, Y_GROUND - 150, 'bold 44px Georgia', '#FF3B1F', 'center', true);
    ctx.strokeStyle = 'rgba(255,59,31,0.7)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x - dir * (30 + i * 12), Y_GROUND - 40 - i * 22);
      ctx.lineTo(x - dir * (52 + i * 12), Y_GROUND - 40 - i * 22); ctx.stroke();
    }
  }
  if (state === 'SLIPPED') {
    text(ctx, 'SLIPPED!', x, Y_GROUND - 170, 'bold 30px Georgia', '#FFD54F', 'center', true);
    ctx.fillStyle = '#FFD54F';
    for (let i = 0; i < 3; i++) {
      const sx = x - 30 + i * 30, sy = Y_GROUND - 195 + (i % 2) * -8;
      drawStar(ctx, sx, sy, 9);
    }
  }
}
function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -1.5708 + i * 1.2566, a2 = a + 0.6283;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a2) * r * 0.45, y + Math.sin(a2) * r * 0.45);
  }
  ctx.closePath(); ctx.fillStyle = '#FFD54F'; ctx.fill();
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
}

// Bilah baja runcing asimetris + kilau diagonal + gagang mahoni berpaku kuningan
function drawBlade(ctx, x, y, scale, rot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(scale, scale);
  ctx.fillStyle = '#5A2E1A'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.roundRect(-5, 0, 10, 26, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFD54F';
  ctx.beginPath(); ctx.arc(0, 7, 2, 0, 6.2832); ctx.arc(0, 17, 2, 0, 6.2832); ctx.fill();
  // bilah runcing asimetris
  const grad = ctx.createLinearGradient(-8, 0, 8, 0);
  grad.addColorStop(0, '#C7D3DC'); grad.addColorStop(0.5, '#E9F0F5'); grad.addColorStop(1, '#9FB2BE');
  ctx.fillStyle = grad; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.lineTo(4, -58); ctx.lineTo(-2, -72); ctx.lineTo(-7, -52);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // kilau putih diagonal
  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(2, -58); ctx.stroke();
  ctx.restore();
}

function drawOven(ctx, x, kind, phase, time) {
  const shake = phase.phase === 'TELEGRAPH' ? Math.sin(time * 40) * 2 : 0;
  ctx.save(); ctx.translate(x + shake, 0);
  // bayangan kontak
  ellipse(ctx, 0, Y_GROUND + 2, 95, 10, 'rgba(20,10,5,0.4)');
  // badan besi tuang 2.5D
  ctx.fillStyle = '#3A3F45'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(-85, 390, 170, 155, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2B2F34';
  ctx.beginPath(); ctx.roundRect(-85, 390, 170, 26, 12); ctx.fill();
  ctx.fillStyle = '#4F565E';
  ctx.fillRect(-70, 430, 140, 8);
  // pelat kuningan 450°F di bingkai atas (BUKAN di atas api)
  ctx.fillStyle = '#8A6D1F'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-52, 396, 104, 26, 5); ctx.fill(); ctx.stroke();
  text(ctx, '450°F', 0, 409, 'bold 17px Georgia', '#FFF3D6', 'center');
  // pintu kaca
  ctx.fillStyle = '#1E2429'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(-62, 446, 124, 78, 8); ctx.fill(); ctx.stroke();
  if (phase.phase === 'ACTIVE') {
    // lidah api 3 lapis
    for (const [col, w, h] of [['#FF3B1F', 120, 70], ['#FF7A1F', 92, 52], ['#FFD54F', 60, 34]]) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-w / 2, 524);
      ctx.quadraticCurveTo(-w / 2, 524 - h, 0, 524 - h - 12 + Math.sin(time * 9) * 6);
      ctx.quadraticCurveTo(w / 2, 524 - h, w / 2, 524);
      ctx.closePath(); ctx.fill();
    }
    // api lantai menyembur ke garis y=565
    ctx.fillStyle = 'rgba(255,122,31,0.85)';
    ctx.beginPath(); ctx.moveTo(-65, 545);
    ctx.quadraticCurveTo(0, 500, 65, 545); ctx.lineTo(65, 565); ctx.lineTo(-65, 565); ctx.closePath(); ctx.fill();
  } else if (phase.phase === 'TELEGRAPH') {
    // uap putih + tanda bahaya oranye di lantai
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i++) ellipse(ctx, -30 + i * 30, 440 - Math.sin(time * 6 + i) * 6, 12, 8, 'rgba(255,255,255,0.7)');
    ctx.fillStyle = '#FF7A1F';
    ctx.beginPath(); ctx.moveTo(0, 500); ctx.lineTo(16, 528); ctx.lineTo(-16, 528); ctx.closePath(); ctx.fill();
    text(ctx, '!', 0, 516, 'bold 20px Georgia', '#1A120E', 'center');
    ctx.strokeStyle = 'rgba(255,122,31,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, 556, 66, 9, 0, 0, 6.2832); ctx.stroke();
  } else {
    // bara hangat di kaca
    ctx.fillStyle = 'rgba(255,90,30,0.5)';
    ctx.beginPath(); ctx.ellipse(0, 505, 40, 10, 0, 0, 6.2832); ctx.fill();
  }
  // kaki + garis ground-contact
  ctx.fillStyle = '#22262A'; ctx.fillRect(-78, 545, 14, 20); ctx.fillRect(64, 545, 14, 20);
  ctx.strokeStyle = 'rgba(20,10,5,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-85, 545); ctx.lineTo(85, 545); ctx.stroke();
  ctx.restore();
}

function drawCorn(ctx, x, bob) {
  ctx.save(); ctx.translate(x, Y_GROUND - 34 + Math.sin(bob) * 3);
  ctx.fillStyle = '#F2A72E'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 11, 20, 0.15, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFD54F';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    ctx.beginPath(); ctx.arc(-4 + c * 8, -12 + r * 9, 2.5, 0, 6.2832); ctx.fill();
  }
  ctx.fillStyle = '#5E7334';
  ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-14, 26); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(6, 14); ctx.lineTo(14, 26); ctx.lineTo(0, 20); ctx.closePath(); ctx.fill();
  // kilau
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(-2, 6); ctx.stroke();
  ctx.restore();
}

function drawHide(ctx, h, hidden, time) {
  const x = h.x;
  ctx.save();
  if (h.kind === 'hay') {
    ctx.globalAlpha = hidden ? 0.65 : 1;
    ctx.fillStyle = '#E8B83A'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, 510, 78, 56, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#B98A1F'; ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 22, 470); ctx.lineTo(x + i * 26, 540); ctx.stroke();
    }
    ctx.fillStyle = '#F2C94C';
    ctx.beginPath(); ctx.ellipse(x, 480, 46, 26, 0, 0, 6.2832); ctx.fill();
    ctx.restore();
    ctx.save();
  } else if (h.kind === 'crate') {
    ctx.fillStyle = '#7A4C2A'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - 62, 455, 124, 110, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#5A3420'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - 62, 490); ctx.lineTo(x + 62, 490); ctx.moveTo(x - 62, 525); ctx.lineTo(x + 62, 525); ctx.stroke();
    ctx.fillStyle = '#C0392B';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - 30 + i * 30, 472, 11, 0, 6.2832); ctx.fill(); ctx.strokeStyle = PAL.ink; ctx.stroke(); }
    ctx.restore(); ctx.save();
  } else { // meja jamuan bertaplak
    ctx.fillStyle = '#8A5A2B'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.fillRect(x - 95, 470, 190, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(x - 95, 486); ctx.lineTo(x + 95, 486); ctx.lineTo(x + 88, 565); ctx.lineTo(x - 88, 565); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C86A32';
    ctx.beginPath(); ctx.ellipse(x - 40, 462, 16, 6, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#E8C25A';
    ctx.beginPath(); ctx.arc(x + 40, 458, 10, 0, 6.2832); ctx.fill();
    ctx.restore(); ctx.save();
  }
  ellipse(ctx, x, Y_GROUND + 2, h.w / 2 + 8, 8, 'rgba(20,10,5,0.35)');
  ctx.strokeStyle = 'rgba(20,10,5,0.6)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - h.w / 2, Y_GROUND); ctx.lineTo(x + h.w / 2, Y_GROUND); ctx.stroke();
  ctx.restore();
  if (hidden) {
    ctx.fillStyle = 'rgba(26,18,14,0.85)';
    ctx.fillRect(x - 52, 400, 104, 30);
    ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 2; ctx.strokeRect(x - 52, 400, 104, 30);
    text(ctx, 'HIDDEN', x, 415, 'bold 18px Georgia', '#FFF3D6', 'center');
  }
}

function drawTrapProp(ctx, tr, used, time) {
  const x = tr.x;
  const glow = used ? 0 : 0.6 + 0.4 * Math.sin(time * 4);
  ctx.save();
  ellipse(ctx, x, Y_GROUND + 2, 55, 8, 'rgba(20,10,5,0.35)');
  if (!used) {
    ctx.strokeStyle = `rgba(255,213,79,${glow})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, Y_GROUND - 55, 62, 0, 6.2832); ctx.stroke();
  }
  if (tr.kind === 'flour') {
    ctx.fillStyle = '#FFF7E6'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, Y_GROUND - 42, 42, 46, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8DCC0';
    ctx.beginPath(); ctx.ellipse(x, Y_GROUND - 80, 20, 12, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    text(ctx, 'FLOUR', x, Y_GROUND - 42, 'bold 13px Georgia', '#5A4A2A', 'center');
  } else if (tr.kind === 'sauce') {
    ctx.fillStyle = '#4F565E'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(x - 38, Y_GROUND - 96, 76, 96, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#8A3B1F';
    ctx.beginPath(); ctx.ellipse(x, Y_GROUND - 96, 38, 8, 0, 0, 6.2832); ctx.fill();
    text(ctx, 'SAUCE', x, Y_GROUND - 50, 'bold 13px Georgia', '#FFF3D6', 'center');
  } else {
    ctx.fillStyle = '#C86A32'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, Y_GROUND - 40, 52, 40, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8A05A';
    ctx.beginPath(); ctx.ellipse(x, Y_GROUND - 40, 40, 28, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#8A3B1F';
    ctx.beginPath(); ctx.ellipse(x, Y_GROUND - 44, 34, 12, 0, 0, 6.2832); ctx.fill();
    text(ctx, 'GRAVY', x, Y_GROUND - 78, 'bold 12px Georgia', '#FFF3D6', 'center');
  }
  ctx.restore();
}

function drawPuddle(ctx, p) {
  ctx.save();
  ctx.fillStyle = p.kind === 'flour' ? '#FFF7E6' : (p.kind === 'sauce' ? '#8A3B1F' : '#C86A32');
  ctx.strokeStyle = '#FFF3D6'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(p.x, Y_GROUND, 80, 17, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.beginPath(); ctx.ellipse(p.x - 30, Y_GROUND - 5, 22, 5, -0.2, 0, 6.2832); ctx.fill();
  ctx.restore();
}

function drawFreedomDoor(ctx, x, time) {
  ctx.save();
  ellipse(ctx, x, Y_GROUND + 2, 90, 10, 'rgba(20,10,5,0.4)');
  // kusen + pintu kayu terbuka
  ctx.fillStyle = '#5A3420'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.fillRect(x - 70, 380, 140, 185);
  // hutan malam biru di balik pintu
  ctx.fillStyle = '#17324D';
  ctx.fillRect(x - 56, 394, 112, 171);
  ctx.fillStyle = '#2D4C6E';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x - 50 + i * 28, 565); ctx.lineTo(x - 36 + i * 28, 440 - (i % 2) * 20); ctx.lineTo(x - 22 + i * 28, 565); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#FFD54F';
  ctx.beginPath(); ctx.arc(x + 30, 420, 10, 0, 6.2832); ctx.fill();
  // daun pintu terbuka
  ctx.fillStyle = '#7A4C2A'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.save(); ctx.translate(x - 56, 478); ctx.rotate(-0.5);
  ctx.fillRect(0, -84, 52, 171); ctx.strokeRect(0, -84, 52, 171);
  ctx.restore();
  // pelat hijau FREEDOM
  ctx.fillStyle = '#3E9B4F'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x - 62, 356, 124, 34, 6); ctx.fill(); ctx.stroke();
  text(ctx, 'FREEDOM', x, 373, 'bold 20px Georgia', '#FFFFFF', 'center');
  ctx.restore();
}

// ---------- lapisan 0 & 1 ----------
function drawBackground(ctx, cam, zone, time) {
  const z = ZONES[zone];
  // langit / dinding
  const g = ctx.createLinearGradient(0, Y_HUD, 0, 420);
  g.addColorStop(0, z.skyTop); g.addColorStop(1, z.skyBot);
  ctx.fillStyle = g; ctx.fillRect(0, Y_HUD, W, 420 - Y_HUD);
  const ox = -cam % 640;
  if (zone === 0) {
    // lumbung merah bertekstur papan + kanopi pohon emas (isi >=70% area)
    ctx.fillStyle = '#9E2F24'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.fillRect(60, 150, 420, 270); ctx.strokeRect(60, 150, 420, 270);
    ctx.beginPath(); ctx.moveTo(40, 150); ctx.lineTo(270, 60); ctx.lineTo(500, 150); ctx.closePath();
    ctx.fillStyle = '#7E241C'; ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(80 + i * 48, 160); ctx.lineTo(80 + i * 48, 410); ctx.stroke(); }
    ctx.fillStyle = '#3B2216';
    ctx.fillRect(230, 300, 90, 120);
    text(ctx, 'BARN', 275, 220, 'bold 34px Georgia', '#FFF3D6', 'center');
    // pohon maple emas
    ctx.fillStyle = '#5E3A1A';
    ctx.fillRect(880, 260, 26, 160);
    ctx.fillStyle = '#F2A72E';
    for (const [cx, cy, r] of [[820, 220, 70], [900, 180, 80], [980, 230, 66]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.fill();
    }
    ctx.fillStyle = '#E67E22';
    for (const [cx, cy, r] of [[850, 200, 34], [930, 230, 30]]) {
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.fill();
    }
    // pagar kayu
    ctx.fillStyle = '#7A4C2A';
    for (let i = 0; i < 10; i++) ctx.fillRect(560 + i * 46, 380, 12, 40);
    ctx.fillRect(550, 388, 470, 8); ctx.fillRect(550, 404, 470, 8);
    // labu panen
    ctx.fillStyle = '#E67E22'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(1150, 390, 46, 34, 0, 0, 6.2832); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#5E7334'; ctx.fillRect(1144, 350, 10, 14);
    // matahari senja
    ctx.fillStyle = '#FFD54F';
    ctx.beginPath(); ctx.arc(660, 130, 44, 0, 6.2832); ctx.fill();
  } else if (zone === 1) {
    // dinding kayu + rak stoples + lampu gantung
    ctx.fillStyle = '#3B2216'; ctx.fillRect(0, Y_HUD, W, 364);
    ctx.strokeStyle = 'rgba(255,210,117,0.18)'; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(i * 82, Y_HUD); ctx.lineTo(i * 82, 420); ctx.stroke(); }
    // rak stoples acar
    ctx.fillStyle = '#5A3420'; ctx.fillRect(80, 150, 420, 16); ctx.fillRect(80, 250, 420, 16);
    const jarCols = ['#7A9B4A', '#C0392B', '#E8C25A', '#5E7334'];
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = jarCols[i % 4];
      ctx.beginPath(); ctx.roundRect(100 + i * 52, 108, 36, 42, 6); ctx.fill();
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = jarCols[(i + 2) % 4];
      ctx.beginPath(); ctx.roundRect(100 + i * 52, 208, 36, 42, 6); ctx.fill(); ctx.stroke();
    }
    // untaian bawang
    ctx.fillStyle = '#E8DCC0';
    for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(640 + i * 18, 120 + (i % 2) * 10, 10, 0, 6.2832); ctx.fill(); }
    ctx.strokeStyle = '#8A6D1F'; ctx.beginPath(); ctx.moveTo(630, 100); ctx.lineTo(730, 100); ctx.stroke();
    // lampu gantung kuning madu
    for (const lx of [820, 1080]) {
      ctx.strokeStyle = '#1A120E'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(lx, 56); ctx.lineTo(lx, 120); ctx.stroke();
      const lg = ctx.createRadialGradient(lx, 140, 4, lx, 140, 90);
      lg.addColorStop(0, 'rgba(255,210,117,0.9)'); lg.addColorStop(1, 'rgba(255,210,117,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, 140, 90, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#FFD275';
      ctx.beginPath(); ctx.arc(lx, 132, 16, 0, 6.2832); ctx.fill();
      ctx.fillStyle = '#3B2216';
      ctx.beginPath(); ctx.moveTo(lx - 24, 118); ctx.lineTo(lx + 24, 118); ctx.lineTo(lx + 12, 138); ctx.lineTo(lx - 12, 138); ctx.closePath(); ctx.fill();
    }
    // tong besi
    ctx.fillStyle = '#4F565E'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(1120, 300, 90, 120, 10); ctx.fill(); ctx.stroke();
  } else {
    // dinding ubin dapur + rak panci tembaga + jendela hutan malam
    ctx.fillStyle = '#E8C9A1'; ctx.fillRect(0, Y_HUD, W, 364);
    ctx.strokeStyle = 'rgba(158,62,43,0.35)'; ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.moveTo(i * 82, Y_HUD); ctx.lineTo(i * 82, 420); ctx.stroke(); }
    for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.moveTo(0, 100 + j * 64); ctx.lineTo(W, 100 + j * 64); ctx.stroke(); }
    // rak panci tembaga
    ctx.fillStyle = '#5A3420'; ctx.fillRect(80, 130, 460, 14);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#C86A32'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(120 + i * 96, 96, 30, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E8A05A';
      ctx.beginPath(); ctx.arc(120 + i * 96, 96, 18, 0, 6.2832); ctx.fill();
    }
    // jendela hutan malam
    ctx.fillStyle = '#17324D'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4;
    ctx.fillRect(700, 90, 220, 180); ctx.strokeRect(700, 90, 220, 180);
    ctx.fillStyle = '#2D4C6E';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(720 + i * 50, 270); ctx.lineTo(735 + i * 50, 150); ctx.lineTo(750 + i * 50, 270); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#FFD54F';
    ctx.beginPath(); ctx.arc(890, 120, 14, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = '#5A3420'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(810, 90); ctx.lineTo(810, 270); ctx.moveTo(700, 180); ctx.lineTo(920, 180); ctx.stroke();
    // rak bumbu
    ctx.fillStyle = '#5A3420'; ctx.fillRect(980, 200, 220, 12);
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = ['#C0392B', '#E8C25A', '#5E7334', '#8A3B1F', '#F2A72E'][i];
      ctx.beginPath(); ctx.roundRect(990 + i * 42, 164, 30, 36, 5); ctx.fill();
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2; ctx.stroke();
    }
  }
  // daun musim gugur melayang (L4, tapi di latar juga)
  ctx.fillStyle = 'rgba(242,167,46,0.85)';
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 173 + time * 22) % 1400) - 60;
    const ly = 90 + ((i * 67) % 260) + Math.sin(time * 2 + i) * 8;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(time + i);
    ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
}

function drawFloor(ctx, cam, zone, time) {
  const z = ZONES[zone];
  // lantai perspektif 420..655, garis miring 22 derajat ke titik hilang lembut
  const g = ctx.createLinearGradient(0, 420, 0, 655);
  if (zone === 0) { g.addColorStop(0, '#A9713F'); g.addColorStop(1, '#8C5A34'); }
  else if (zone === 1) { g.addColorStop(0, '#8A5A32'); g.addColorStop(1, '#7A4C2A'); }
  else { g.addColorStop(0, '#E8C9A1'); g.addColorStop(1, '#D9B98A'); }
  ctx.fillStyle = g; ctx.fillRect(0, 420, W, 235);
  // garis perspektif miring konservatif 22 deg
  ctx.strokeStyle = 'rgba(26,18,14,0.28)'; ctx.lineWidth = 2;
  const vx = 640, vy = 430;
  for (let i = -6; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(vx + i * 90, vy); ctx.lineTo(vx + i * 260, 655); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(26,18,14,0.18)';
  for (let j = 0; j < 4; j++) {
    const y = 460 + j * 48;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  if (zone === 0) {
    // rumput zaitun di tepi
    ctx.fillStyle = '#5E7334';
    ctx.fillRect(0, 420, W, 26);
    ctx.fillStyle = '#4A5E28';
    for (let i = 0; i < 40; i++) {
      const gx = (i * 37) % W;
      ctx.beginPath(); ctx.moveTo(gx, 446); ctx.lineTo(gx + 5, 430); ctx.lineTo(gx + 10, 446); ctx.fill();
    }
  } else if (zone === 2) {
    // ubin catur terakota-krem
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 16; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#9E3E2B' : '#F0D9B5';
        const y0 = 470 + r * 46, x0 = c * 82 - 20;
        ctx.globalAlpha = 0.85;
        ctx.fillRect(x0, y0, 82, 46);
      }
    }
    ctx.globalAlpha = 1;
  } else {
    // papan lantai ek
    ctx.strokeStyle = 'rgba(26,18,14,0.3)'; ctx.lineWidth = 2;
    for (let j = 0; j < 5; j++) {
      ctx.beginPath(); ctx.moveTo(0, 452 + j * 40); ctx.lineTo(W, 452 + j * 40); ctx.stroke();
    }
  }
  // lis panggung gelap 655..720
  ctx.fillStyle = '#1E120C'; ctx.fillRect(0, 655, W, 65);
  ctx.fillStyle = 'rgba(217,155,56,0.5)'; ctx.fillRect(0, 655, W, 3);
}

// ---------- HUD ----------
function drawHUD(ctx, game) {
  ctx.fillStyle = PAL.hudBar; ctx.fillRect(0, 0, W, Y_HUD);
  ctx.fillStyle = PAL.gold; ctx.fillRect(0, Y_HUD - 2, W, 2);
  const sc = computeScore(game.scoreState());
  text(ctx, 'SCORE ' + fmtScore(sc.total), 24, 28, 'bold 24px Georgia', '#FFF3D6');
  text(ctx, distM(game.turkey.x) + 'm/300m', 300, 28, 'bold 24px Georgia', '#FFD54F');
  // hati
  let hearts = '';
  for (let i = 0; i < 3; i++) hearts += i < game.turkey.lives ? '♥' : '♡';
  text(ctx, hearts, 480, 28, 'bold 26px Georgia', '#E63946');
  text(ctx, ZONES[zoneAt(game.turkey.x)].name, 640, 28, 'bold 22px Georgia', '#FFF3D6');
  text(ctx, fmtTime(game.time), 1080, 28, 'bold 24px Georgia', '#FFF3D6');
  if (game.audio.muted) text(ctx, 'MUTE', 1200, 28, 'bold 16px Georgia', '#FFD54F', 'right');
}

// ---------- render utama ----------
export function render(ctx, game) {
  const t = game.turkey, f = game.farmer;
  const cam = game.camera;
  const time = game.time;
  const zone = zoneAt(t.x);
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#1E120C'; ctx.fillRect(0, 0, W, H);

  if (game.mode === 'title') { renderTitle(ctx, game); return; }
  if (game.mode === 'escaped' || game.mode === 'caught') { renderEnd(ctx, game); return; }

  // L0 latar
  drawBackground(ctx, cam, zone, time);
  // L1 lantai
  drawFloor(ctx, cam, zone, time);

  const sx = (wx) => wx - cam;
  ctx.save();
  if (game.shake > 0) ctx.translate((Math.random() - 0.5) * 8 * game.shake, (Math.random() - 0.5) * 6 * game.shake);

  // L2 properti belakang & cover + oven + pintu
  for (const o of OVENS) {
    if (sx(o.x) < -200 || sx(o.x) > W + 200) continue;
    drawOven(ctx, sx(o.x), o.kind, ovenPhase(o, time), time);
  }
  for (const h of HIDES) {
    if (sx(h.x) < -200 || sx(h.x) > W + 200) continue;
    drawHide(ctx, { ...h, x: sx(h.x) }, t.hidden && t.hideId === h.id, time);
  }
  for (const tr of TRAPS) {
    if (sx(tr.x) < -200 || sx(tr.x) > W + 200) continue;
    drawTrapProp(ctx, { ...tr, x: sx(tr.x) }, game.trapsUsed.has(tr.id), time);
  }
  // butcher block di bawah drop knife
  for (const k of KNIVES) {
    if (k.kind !== 'drop') continue;
    if (sx(k.x) < -200 || sx(k.x) > W + 200) continue;
    ctx.fillStyle = '#8A5A2B'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(sx(k.x) - 46, 520, 92, 45, 6); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,10,5,0.6)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(sx(k.x) - 46, Y_GROUND); ctx.lineTo(sx(k.x) + 46, Y_GROUND); ctx.stroke();
  }
  drawFreedomDoor(ctx, sx(X_FREEDOM), time);

  // L3 bidang aksi: genangan, jagung, pisau, karakter + bayangan di y=565
  for (const p of game.puddles) {
    if (sx(p.x) < -200 || sx(p.x) > W + 200) continue;
    drawPuddle(ctx, { ...p, x: sx(p.x) });
  }
  for (const c of CORN) {
    if (game.cornGot.has(c.id)) continue;
    if (sx(c.x) < -60 || sx(c.x) > W + 60) continue;
    drawCorn(ctx, sx(c.x), time * 3 + c.id);
  }
  // pisau
  for (const k of KNIVES) {
    if (sx(k.x) < -200 || sx(k.x) > W + 200) continue;
    const ph = knifePhase(k, time);
    if (k.kind === 'sweep') {
      if (ph.phase === 'TELEGRAPH') {
        ctx.strokeStyle = 'rgba(255,59,31,0.85)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(sx(k.x), 500, 78, -0.4, 1.2); ctx.stroke();
        text(ctx, '!', sx(k.x), 460, 'bold 26px Georgia', '#FF3B1F', 'center', true);
      }
      if (ph.phase === 'ACTIVE') {
        // busur tebasan merah-putih transparan
        ctx.fillStyle = 'rgba(255,59,31,0.28)';
        ctx.beginPath(); ctx.moveTo(sx(k.x) - 75, 514); ctx.arc(sx(k.x), 514, 80, 3.1416, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx(k.x), 500, 78, -0.5, 1.1); ctx.stroke();
        drawBlade(ctx, sx(k.x) + 55, 500, 1.15, 1.2);
      } else {
        // bilah diam di rak / tangan statis
        drawBlade(ctx, sx(k.x) + 40, 500, 0.9, 0.5);
      }
    } else {
      if (ph.phase === 'TELEGRAPH') {
        ctx.fillStyle = 'rgba(255,59,31,0.35)';
        ctx.beginPath(); ctx.ellipse(sx(k.x), Y_GROUND, 40, 9, 0, 0, 6.2832); ctx.fill();
        drawBlade(ctx, sx(k.x), 400, 1.0, 0);
      } else if (ph.phase === 'ACTIVE') {
        drawBlade(ctx, sx(k.x), 520, 1.0, 0);
      } else {
        drawBlade(ctx, sx(k.x), 430, 1.0, 0.15);
      }
    }
  }

  // kerucut lentera Hollis (gradien hangat transparan, TANPA bingkai hitam)
  {
    const fx = sx(f.x);
    const lg = ctx.createRadialGradient(fx, Y_GROUND - 60, 10, fx + f.dir * 200, Y_GROUND - 60, 340);
    lg.addColorStop(0, 'rgba(255,212,96,0.28)');
    lg.addColorStop(1, 'rgba(255,212,96,0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(fx, Y_GROUND - 60);
    ctx.arc(fx, Y_GROUND - 60, 340, f.dir > 0 ? -0.37 : 3.1416 - 0.37, f.dir > 0 ? 0.37 : 3.1416 + 0.37);
    ctx.closePath(); ctx.fill();
  }

  // bayangan kontak (ANTI-MELAYANG): selalu di y=565
  const tScale = Math.max(0.45, 1 - t.z / 220);
  ellipse(ctx, sx(t.x), Y_GROUND + 4, 34 * tScale, 8 * tScale, 'rgba(20,10,5,0.42)');
  ellipse(ctx, sx(f.x), Y_GROUND + 4, 40, 9, 'rgba(20,10,5,0.42)');

  // Pippin (kedip putih saat invuln)
  if (!(t.invuln > 0 && Math.floor(time * 12) % 2 === 0)) {
    drawTurkey(ctx, sx(t.x), Y_GROUND, t.z, t.dir,
      { flutter: !t.grounded && t.flutterT > 0, runPhase: t.runPhase });
  }
  // bulu flutter
  for (const fe of t.feathers) {
    ctx.save(); ctx.translate(sx(fe.x), fe.y); ctx.rotate(fe.rot);
    ctx.fillStyle = fe.col; ctx.fillRect(-6, -3, 12, 6); ctx.restore();
  }
  // Hollis
  drawFarmer(ctx, sx(f.x), f.state, f.dir, time, f.state === 'SLIPPED');

  ctx.restore();

  // L4 efek komik + HUD
  if (game.mode === 'paused') {
    ctx.fillStyle = 'rgba(26,18,14,0.72)'; ctx.fillRect(0, Y_HUD, W, H - Y_HUD);
    text(ctx, 'PAUSED', 640, 330, 'bold 64px Georgia', '#FFF3D6', 'center', true);
    text(ctx, 'P untuk lanjut', 640, 400, 'bold 24px Georgia', '#FFD54F', 'center');
  }
  drawHUD(ctx, game);
  // petunjuk konteks
  if (t.nearHide >= 0 && !t.hidden && game.mode === 'play') {
    text(ctx, 'Tahan S untuk bersembunyi', 640, 640, 'bold 20px Georgia', '#FFF3D6', 'center', true);
  }
}

function renderTitle(ctx, game) {
  // panggung 2.5D transisi lumbung (kiri) ke dapur beroven (kanan), tanpa langit kosong
  const g = ctx.createLinearGradient(0, Y_HUD, 0, 420);
  g.addColorStop(0, '#2D4C6E'); g.addColorStop(1, '#E8944A');
  ctx.fillStyle = g; ctx.fillRect(0, Y_HUD, W, 364);
  // lumbung kiri
  ctx.fillStyle = '#9E2F24'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.fillRect(40, 180, 360, 240); ctx.strokeRect(40, 180, 360, 240);
  ctx.beginPath(); ctx.moveTo(20, 180); ctx.lineTo(220, 90); ctx.lineTo(420, 180); ctx.closePath();
  ctx.fillStyle = '#7E241C'; ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5A3420'; ctx.fillRect(180, 300, 80, 120);
  // dapur kanan + oven menyala
  ctx.fillStyle = '#E8C9A1'; ctx.fillRect(820, 120, 460, 300);
  ctx.strokeStyle = 'rgba(158,62,43,0.4)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(820 + i * 80, 120); ctx.lineTo(820 + i * 80, 420); ctx.stroke(); }
  // lantai dulu, baru oven (supaya badan oven tidak tertutup lantai)
  drawFloor(ctx, 0, 0, game.time);
  drawOven(ctx, 1050, 'double', { phase: 'ACTIVE', p: 0.5 }, game.time);
  // Pippin besar di tengah depan (150px)
  ellipse(ctx, 640, Y_GROUND + 4, 60, 12, 'rgba(20,10,5,0.42)');
  drawTurkey(ctx, 640, Y_GROUND, 0, 1, { scale: 1.9, runPhase: 0 });
  // Hollis kecil di kanan menatap
  drawFarmer(ctx, 880, 'CHASE', -1, game.time, false);
  // judul raksasa 2 baris + drop shadow, zona bersih y=60..340
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 6;
  text(ctx, 'NO DINNER TODAY!', 640, 130, 'bold 92px Georgia', '#FFF3D6', 'center', true);
  text(ctx, 'THANKSGIVING TURKEY ESCAPE', 640, 205, 'bold 44px Georgia', '#FFB347', 'center', true);
  ctx.restore();
  // tombol PLAY hijau besar y=245..315
  ctx.fillStyle = '#2E9E4F'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(520, 245, 240, 70, 14); ctx.fill(); ctx.stroke();
  text(ctx, '▶ PLAY', 640, 280, 'bold 36px Georgia', '#FFFFFF', 'center');
  game.playButton = { x: 520, y: 245, w: 240, h: 70 };
  // pita gelap solid y=660..712: 1 baris kontrol
  ctx.fillStyle = 'rgba(20,12,8,0.95)'; ctx.fillRect(0, 660, W, 52);
  text(ctx, 'A/D Move · Space Jump · S/Right-Click Slide & Hide · E/Click Spill Trap', 640, 686, 'bold 22px Georgia', '#FFF3D6', 'center');
}

function renderEnd(ctx, game) {
  const escaped = game.mode === 'escaped';
  if (escaped) {
    // selebrasi padang rumput cerah
    const g = ctx.createLinearGradient(0, Y_HUD, 0, H);
    g.addColorStop(0, '#7FB3E8'); g.addColorStop(1, '#F2A72E');
    ctx.fillStyle = g; ctx.fillRect(0, Y_HUD, W, H - Y_HUD);
    ctx.fillStyle = '#FFD54F';
    ctx.beginPath(); ctx.arc(200, 150, 46, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#5E7334'; ctx.fillRect(0, 480, W, 240);
    ctx.fillStyle = '#4A5E28';
    for (let i = 0; i < 30; i++) {
      const gx = (i * 47) % W;
      ctx.beginPath(); ctx.moveTo(gx, 500); ctx.lineTo(gx + 6, 478); ctx.lineTo(gx + 12, 500); ctx.fill();
    }
    // daun confetti emas
    for (let i = 0; i < 26; i++) {
      const lx = (i * 97 + game.time * 30) % W;
      const ly = 90 + ((i * 53) % 420);
      ctx.fillStyle = ['#F2A72E', '#C0392B', '#FFD54F'][i % 3];
      ctx.save(); ctx.translate(lx, ly); ctx.rotate(game.time + i); ctx.fillRect(-6, -3, 12, 6); ctx.restore();
    }
    // Pippin besar menari di kiri
    ellipse(ctx, 320, Y_GROUND + 4, 60, 12, 'rgba(20,10,5,0.35)');
    drawTurkey(ctx, 320, Y_GROUND, 30 + Math.sin(game.time * 4) * 14, 1, { scale: 1.8, flutter: true });
    text(ctx, 'PARDONED!', 320, 640, 'bold 40px Georgia', '#FFF3D6', 'center', true);
  } else {
    // CAUGHT: latar dapur gelap
    ctx.fillStyle = '#2A1810'; ctx.fillRect(0, Y_HUD, W, H - Y_HUD);
    drawFarmer(ctx, 320, 'CHASE', 1, game.time, false);
    text(ctx, 'CAUGHT!', 320, 640, 'bold 40px Georgia', '#FF6B5E', 'center', true);
  }
  // kartu solid 100% di separuh kanan
  const sc = computeScore(game.scoreState());
  ctx.fillStyle = escaped ? '#F5E6C8' : '#3B2216';
  ctx.strokeStyle = PAL.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(580, 90, 620, 540, 16); ctx.fill(); ctx.stroke();
  const ink = escaped ? '#1A120E' : '#FFF3D6';
  const accent = escaped ? '#2E7D32' : '#E63946';
  text(ctx, escaped ? 'PARDONED!' : 'CAUGHT!', 890, 150, 'bold 52px Georgia', accent, 'center');
  if (!escaped) text(ctx, 'NO DINNER TODAY!', 890, 205, 'bold 28px Georgia', ink, 'center');
  else text(ctx, 'NO DINNER TODAY!', 890, 205, 'bold 28px Georgia', ink, 'center');
  if (escaped) {
    ctx.fillStyle = '#2E9E4F';
    ctx.beginPath(); ctx.roundRect(790, 230, 200, 52, 10); ctx.fill();
    text(ctx, 'RANK ' + rankOf(sc.total), 890, 256, 'bold 32px Georgia', '#FFFFFF', 'center');
  }
  text(ctx, fmtScore(sc.total), 890, 350, 'bold 88px Georgia', ink, 'center');
  text(ctx, 'Zones ' + sc.parts.zones + ' · Corn ' + sc.parts.corn + ' · Traps ' + sc.parts.traps, 890, 420, 'bold 22px Georgia', ink, 'center');
  text(ctx, 'Escape ' + sc.parts.escape + ' · Lives ' + sc.parts.lives + ' · Speed +' + sc.B, 890, 452, 'bold 22px Georgia', ink, 'center');
  text(ctx, 'Time ' + fmtTime(game.time) + ' · Distance ' + distM(game.turkey.x) + 'm', 890, 484, 'bold 22px Georgia', ink, 'center');
  // tombol
  ctx.fillStyle = '#2E9E4F'; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(640, 520, 220, 64, 12); ctx.fill(); ctx.stroke();
  text(ctx, '↻ PLAY AGAIN', 750, 552, 'bold 24px Georgia', '#FFFFFF', 'center');
  ctx.fillStyle = '#7A4C2A';
  ctx.beginPath(); ctx.roundRect(900, 520, 220, 64, 12); ctx.fill(); ctx.stroke();
  text(ctx, 'TITLE', 1010, 552, 'bold 24px Georgia', '#FFFFFF', 'center');
  game.againButton = { x: 640, y: 520, w: 220, h: 64 };
  game.titleButton = { x: 900, y: 520, w: 220, h: 64 };
}
