// world.js — konstanta final terkunci + definisi statis 3 zona (v5 "NO DINNER TODAY!")
// Semua angka di sini adalah otoritas desain FINAL LOCK v5. Jangan ubah tanpa koordinasi.
export const W = 1280, H = 720;
export const Y_GROUND = 565;          // garis pijak tunggal
export const Y_HUD = 56;              // HUD bar 0..56, gameplay di bawahnya
export const X_START = 160;
export const X_FREEDOM = 9160;        // pintu FREEDOM
export const X_END = 9600;            // ujung ruang selebrasi
export const PX_PER_M = 30;
export const TIME_LIMIT = 90;         // detik
export const DT = 1 / 60;

// Fisika Pippin
export const PIPPIN = {
  w: 76, h: 82, slideH: 40,
  runFwd: 235, runBack: 190,
  vz0: 620, g: 1600, gFlutter: 450, fallMaxFlutter: 130, flutterMax: 0.55,
  slideSpeed: 320, slideTime: 0.36, slideCooldown: 1.10,
  invuln: 1.5, knockback: 90,
  coyote: 0.10, jumpBuffer: 0.12,
  lives: 3,
};

// Farmer Hollis
export const HOLLIS = {
  w: 88, h: 126,
  startX: 40, activateX: 240,
  viewDist: 340, coneDeg: 42,
  patrol: 115, search: 125, chase: 205, surge: 230,
  searchTime: 2.6, slipTime: 2.2,
};

// Hazard timing (detik)
export const OVEN_CYCLE = { safe: 2.0, telegraph: 0.9, active: 1.3 }; // total 4.2
export const SWEEP_CYCLE = { safe: 1.7, telegraph: 0.8, active: 0.9 }; // total 3.4
export const DROP_CYCLE = { safe: 1.6, telegraph: 0.8, active: 0.8 };  // total 3.2
export const PUDDLE_W = 160, PUDDLE_H = 34, PUDDLE_TIME = 12;

// Skor: S = 300Z + 50C + 150T + E*(450 + 150L + B(t)); B(t)=max(0,150-5*max(0,ceil(t)-50))
export const SCORE = { zone: 300, corn: 50, trap: 150, escape: 450, life: 150 };
export function timeBonus(t) {
  if (t <= 50) return 150;
  return Math.max(0, 150 - 5 * Math.max(0, Math.ceil(t) - 50));
}

export const ZONES = [
  { id: 0, name: '1-1 HARVEST FARMYARD', x0: 0, x1: 3160,
    skyTop: '#2D4C6E', skyBot: '#E8944A', wall: '#9E2F24', floor: '#8C5A34',
    grass: '#5E7334', leaf: '#F2A72E', label: 'HARVEST FARMYARD' },
  { id: 1, name: '1-2 BARN & PANTRY', x0: 3160, x1: 6160,
    skyTop: '#3B2216', skyBot: '#5A3220', wall: '#3B2216', floor: '#7A4C2A',
    grass: '#4A3423', leaf: '#FFD275', label: 'BARN & PANTRY' },
  { id: 2, name: '1-3 ROASTING KITCHEN', x0: 6160, x1: 9160,
    skyTop: '#E8C9A1', skyBot: '#C98A5A', wall: '#E8C9A1', floor: '#F0D9B5',
    grass: '#9E3E2B', leaf: '#C86A32', label: 'ROASTING KITCHEN' },
];
export const CHECKPOINTS = [3160, 6160];
export function zoneAt(x) {
  if (x < 3160) return 0;
  if (x < 6160) return 1;
  return 2;
}
export function zoneCompleted(x) { // Z = jumlah checkpoint terlewati (maks 3 saat keluar pintu)
  let z = 0;
  if (x >= 3160) z = 1;
  if (x >= 6160) z = 2;
  if (x >= X_FREEDOM) z = 3;
  return z;
}

// 12 Jagung Emas (4/zona)
export const CORN = [
  { id: 0, x: 620 }, { id: 1, x: 1180 }, { id: 2, x: 2160 }, { id: 3, x: 2860 },
  { id: 4, x: 3620 }, { id: 5, x: 4280 }, { id: 6, x: 5040 }, { id: 7, x: 5820 },
  { id: 8, x: 6640 }, { id: 9, x: 7280 }, { id: 10, x: 7820 }, { id: 11, x: 8990 },
];

// 8 tempat sembunyi: 3 jerami (Z1), 3 peti/tong (Z2), 2 meja (Z3)
export const HIDES = [
  { id: 0, x: 920, kind: 'hay', w: 150 }, { id: 1, x: 1660, kind: 'hay', w: 150 },
  { id: 2, x: 2680, kind: 'hay', w: 150 },
  { id: 3, x: 3880, kind: 'crate', w: 130 }, { id: 4, x: 4820, kind: 'crate', w: 130 },
  { id: 5, x: 5580, kind: 'crate', w: 130 },
  { id: 6, x: 6940, kind: 'table', w: 190 }, { id: 7, x: 7640, kind: 'table', w: 190 },
];

// 5 Oven 450°F — hitbox api 130x72 di lantai (y 493..565)
export const OVENS = [
  { id: 0, x: 1980, kind: 'smoker' },
  { id: 1, x: 4120, kind: 'stove' }, { id: 2, x: 5360, kind: 'stove' },
  { id: 3, x: 7460, kind: 'double' }, { id: 4, x: 8560, kind: 'double' },
];

// 6 Carving Knife: 3 Drop, 3 Sweep
export const KNIVES = [
  { id: 0, x: 2360, kind: 'drop' },
  { id: 1, x: 4560, kind: 'sweep' }, { id: 2, x: 5700, kind: 'drop' },
  { id: 3, x: 7140, kind: 'drop' },
  { id: 4, x: 7860, kind: 'sweep' }, { id: 5, x: 8860, kind: 'sweep' },
];

// 3 jebakan Gravy-Spill, tepat 1 per zona
export const TRAPS = [
  { id: 0, x: 2520, kind: 'flour', label: 'Karung Tepung Putih' },
  { id: 1, x: 4980, kind: 'sauce', label: 'Tong Saus' },
  { id: 2, x: 8240, kind: 'gravy', label: 'Panci Gravy Tembaga' },
];

// Palet umum
export const PAL = {
  ink: '#1A120E', gold: '#D99B38', hudBar: '#2A1810',
  cream: '#FFF3D6', flour: '#FFF7E6', copper: '#C86A32',
  steel: '#E9F0F5', bladeShine: '#FFFFFF', flame0: '#FF3B1F', flame1: '#FFD54F',
  night: '#17324D', freedomGreen: '#3E9B4F', playGreen: '#2E9E4F',
};

export function distM(x) {
  return Math.min(300, Math.max(0, Math.floor((x - X_START) / PX_PER_M)));
}
export function fmtTime(t) {
  const s = Math.max(0, Math.floor(t));
  return '00:' + String(s).padStart(2, '0');
}
