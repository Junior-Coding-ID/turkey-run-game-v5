// farmer.js — mesin state AI Farmer Hollis (v5)
// PATROL 115 | SEARCH 125 (2.6 dtk) | CHASE 205 | CORNER_SURGE 230 | SLIPPED 0 (2.2 dtk)
// Pandang 340 px, kerucut lentera 42 derajat. Aktif saat x_Pippin >= 240.
import { HOLLIS, Y_GROUND, X_FREEDOM } from './world.js';

export function createFarmer() {
  return {
    x: HOLLIS.startX, dir: 1, state: 'PATROL', stateT: 0,
    patrolTarget: 320, slipped: false, slipT: 0, seenX: 0,
  };
}

function canSee(f, t, game) {
  if (t.hidden) return false;
  const dx = t.x - f.x;
  if (Math.abs(dx) > HOLLIS.viewDist) return false;
  if (Math.sign(dx) !== 0 && Math.sign(dx) !== f.dir && Math.abs(dx) > 60) return false;
  return true;
}

export function updateFarmer(f, t, dt, game) {
  // SLIPPED: diam 2.2 dtk
  if (f.state === 'SLIPPED') {
    f.stateT -= dt;
    if (f.stateT <= 0) { f.state = 'SEARCH'; f.stateT = HOLLIS.searchTime; }
    return;
  }

  const active = t.x >= HOLLIS.activateX;
  const sees = active && canSee(f, t, game);
  const dist = Math.abs(t.x - f.x);

  // Transisi state
  if (sees) {
    f.seenX = t.x;
    const nearOven = game.nearActiveOven(t.x);
    const endCorridor = (t.x >= 5560 && t.x < 6160) || (t.x >= 8560);
    const farBehind = f.x < t.x - 460;
    if (nearOven || endCorridor || farBehind) {
      if (f.state !== 'CORNER_SURGE') { f.state = 'CORNER_SURGE'; }
    } else if (f.state !== 'CHASE') {
      f.state = 'CHASE';
    }
  } else if (f.state === 'CHASE' || f.state === 'CORNER_SURGE') {
    // Kehilangan pandang -> SEARCH di posisi terakhir terlihat
    if (t.hidden || dist > HOLLIS.viewDist) {
      f.state = 'SEARCH'; f.stateT = HOLLIS.searchTime;
    }
  }

  if (f.state === 'SEARCH') {
    f.stateT -= dt;
    // Bergerak pelan ke posisi terakhir terlihat
    const d = f.seenX - f.x;
    if (Math.abs(d) > 20) {
      f.dir = Math.sign(d);
      f.x += f.dir * HOLLIS.search * dt;
    }
    if (f.stateT <= 0) { f.state = 'PATROL'; f.patrolTarget = f.x + 260 * f.dir; }
    return;
  }

  if (f.state === 'CHASE' || f.state === 'CORNER_SURGE') {
    const sp = f.state === 'CORNER_SURGE' ? HOLLIS.surge : HOLLIS.chase;
    // CORNER_SURGE kembali ke CHASE saat jarak <= 300
    if (f.state === 'CORNER_SURGE' && dist <= 300 && !game.nearActiveOven(t.x)) {
      f.state = 'CHASE';
    }
    const d = t.x - f.x;
    f.dir = d >= 0 ? 1 : -1;
    f.x += f.dir * sp * dt;
    // Tangkap: sentuh Pippin (bukan saat hidden)
    if (dist < 52 && !t.hidden) {
      game.onCaughtByFarmer();
    }
    return;
  }

  // PATROL: mondar-mandir pelan
  if (f.x >= f.patrolTarget) f.dir = -1;
  if (f.x <= Math.max(40, f.patrolTarget - 520)) f.dir = 1;
  f.x += f.dir * HOLLIS.patrol * dt;
  if (f.x < 40) { f.x = 40; f.dir = 1; }
  if (f.x > X_FREEDOM) { f.x = X_FREEDOM; f.dir = -1; }
}

// Hollis menginjak genangan -> SLIPPED! stun 2.2 dtk, skor +150 (1x per zona)
export function checkSlip(f, t, game) {
  if (f.state === 'SLIPPED') return;
  for (const p of game.puddles) {
    if (Math.abs(f.x - p.x) <= p.w / 2) {
      f.state = 'SLIPPED'; f.stateT = HOLLIS.slipTime; f.slipT = 0;
      game.trapHits.add(p.id);
      game.audio.slip();
      game.scoreDirty = true;
      return;
    }
  }
}
