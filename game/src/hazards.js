// hazards.js — siklus deterministik 3 fase (SAFE -> TELEGRAPH -> ACTIVE)
// Oven 4.2 dtk (2.0 / 0.9 / 1.3), Sweep 3.4 dtk (1.7 / 0.8 / 0.9), Drop 3.2 dtk (1.6 / 0.8 / 0.8)
// Hitbox forgiving: 15% lebih kecil dari ukuran visual.
// Api oven 130x72 (y 493..565) -> hitbox 110x61. Sweep y 480..514 -> hitbox diperkecil.
// Drop hitbox lebar 74 -> 63.
import { OVEN_CYCLE, SWEEP_CYCLE, DROP_CYCLE, OVENS, KNIVES } from './world.js';

export function cyclePhase(t, cyc) {
  const total = cyc.safe + cyc.telegraph + cyc.active;
  const m = ((t % total) + total) % total;
  if (m < cyc.safe) return { phase: 'SAFE', p: m / cyc.safe };
  if (m < cyc.safe + cyc.telegraph) return { phase: 'TELEGRAPH', p: (m - cyc.safe) / cyc.telegraph };
  return { phase: 'ACTIVE', p: (m - cyc.safe - cyc.telegraph) / cyc.active };
}

export function ovenPhase(oven, time) {
  // Offset fase per oven supaya tidak serentak
  return cyclePhase(time + oven.id * 1.37, OVEN_CYCLE);
}
export function knifePhase(knife, time) {
  const cyc = knife.kind === 'sweep' ? SWEEP_CYCLE : DROP_CYCLE;
  return cyclePhase(time + knife.id * 1.13, cyc);
}

// Hitbox api oven (forgiving): 110 x 61, berpusat di oven.x, y 500..561
export function ovenFireBox(oven) {
  return { x: oven.x - 55, y: 500, w: 110, h: 61 };
}
// Hitbox sweep aktif: bilah y 480..514 lebar 150 -> forgiving 128 x 30
export function sweepBox(knife) {
  return { x: knife.x - 64, y: 482, w: 128, h: 30 };
}
// Hitbox drop tertancap: lebar 74 -> 63, y 500..565
export function dropBox(knife) {
  return { x: knife.x - 31, y: 500, w: 63, h: 65 };
}

export function boxHit(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

// Cek semua tabrakan hazard terhadap Pippin; return 'oven'|'knife'|null
export function checkHazards(tbox, time, sliding) {
  for (const o of OVENS) {
    if (ovenPhase(o, time).phase === 'ACTIVE' && boxHit(tbox, ovenFireBox(o))) return 'oven';
  }
  for (const k of KNIVES) {
    const ph = knifePhase(k, time).phase;
    if (ph !== 'ACTIVE') continue;
    if (k.kind === 'sweep') {
      // Slide (hitbox 40px, y 525..565) lolos: bilah berakhir y 512
      if (boxHit(tbox, sweepBox(k))) return 'knife';
    } else if (boxHit(tbox, dropBox(k))) {
      return 'knife';
    }
  }
  return null;
}
