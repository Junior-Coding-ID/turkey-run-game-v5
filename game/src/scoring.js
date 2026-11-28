// scoring.js — rumus skor final v5 (terverifikasi, JANGAN ubah angka)
// S = 300Z + 50C + 150T + E*(450 + 150L + B(t))
// B(t) = max(0, 150 - 5*max(0, ceil(t) - 50))
// Cap total 3000. Cap pra-escape 1650.
import { SCORE, timeBonus } from './world.js';

export function computeScore(s) {
  const Z = s.zoneDone, C = s.corn, T = s.traps, E = s.escaped ? 1 : 0;
  const L = s.escaped ? s.lives : 0;
  const B = s.escaped ? timeBonus(s.time) : 0;
  const total = SCORE.zone * Z + SCORE.corn * C + SCORE.trap * T
    + E * (SCORE.escape + SCORE.life * L + B);
  return { Z, C, T, E, L, B, total,
    parts: { zones: SCORE.zone * Z, corn: SCORE.corn * C, traps: SCORE.trap * T,
      escape: E * SCORE.escape, lives: E * SCORE.life * L, speed: B } };
}

export function rankOf(total) {
  if (total >= 2600) return 'S';
  if (total >= 2100) return 'A';
  if (total >= 1500) return 'B';
  return 'C';
}

export function fmtScore(n) {
  return n.toLocaleString('en-US');
}
