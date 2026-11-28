// main.js — penggerak loop requestAnimationFrame + mode deterministik ?shot=1..4 (v5)
import { W, H, DT, TIME_LIMIT, X_FREEDOM, X_START, CORN, TRAPS, OVENS, KNIVES,
  zoneCompleted, distM } from './world.js';
import { createInput } from './input.js';
import { createTurkey, updateTurkey, tryTriggerTrap, hurtTurkey, turkeyHitbox } from './turkey.js';
import { createFarmer, updateFarmer, checkSlip } from './farmer.js';
import { checkHazards, ovenPhase } from './hazards.js';
import { computeScore } from './scoring.js';
import { render } from './renderer.js';
import { createAudio } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shot = parseInt(params.get('shot') || '0', 10) || 0;

const game = {
  mode: 'title', time: 0, turkey: createTurkey(), farmer: createFarmer(),
  cornGot: new Set(), trapsUsed: new Set(), trapHits: new Set(), puddles: [],
  camera: 0, shake: 0, scoreDirty: false, audio: createAudio(),
  playButton: null, againButton: null, titleButton: null,
  scoreState() {
    return {
      zoneDone: zoneCompleted(this.turkey.x),
      corn: this.cornGot.size,
      traps: this.trapHits.size,
      escaped: this.mode === 'escaped',
      lives: this.turkey.lives,
      time: this.time,
    };
  },
  timeLeft() { return Math.max(0, TIME_LIMIT - this.time); },
  togglePause() {
    if (this.mode === 'play') this.mode = 'paused';
    else if (this.mode === 'paused') this.mode = 'play';
  },
  toggleMute() { this.audio.toggleMute(); },
  startGame() {
    this.turkey = createTurkey(); this.farmer = createFarmer();
    this.cornGot = new Set(); this.trapsUsed = new Set(); this.trapHits = new Set();
    this.puddles = []; this.time = 0; this.camera = 0; this.mode = 'play';
    this.audio.unlock(); this.audio.gobble();
  },
  gameOver(escaped) {
    this.mode = escaped ? 'escaped' : 'caught';
    if (escaped) this.audio.fanfare();
  },
  onCaughtByFarmer() {
    if (this.turkey.invuln > 0) return;
    hurtTurkey(this.turkey, this);
  },
  nearActiveOven(x) {
    for (const o of OVENS) {
      if (Math.abs(x - o.x) < 260 && ovenPhase(o, this.time).phase === 'ACTIVE') return true;
    }
    return false;
  },
  clickUI(x, y) {
    const hit = (b) => b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
    if (this.mode === 'title' && hit(this.playButton)) { this.audio.click(); this.startGame(); return true; }
    if ((this.mode === 'escaped' || this.mode === 'caught') && hit(this.againButton)) { this.audio.click(); this.startGame(); return true; }
    if ((this.mode === 'escaped' || this.mode === 'caught') && hit(this.titleButton)) { this.audio.click(); this.mode = 'title'; return true; }
    return false;
  },
  clickTrap(x, y) {
    if (this.mode !== 'play') return false;
    const wx = x + this.camera;
    for (const tr of TRAPS) {
      if (this.trapsUsed.has(tr.id)) continue;
      if (Math.abs(wx - tr.x) <= 90 && Math.abs(this.turkey.x - tr.x) <= 140) {
        return tryTriggerTrap(this.turkey, this);
      }
    }
    return false;
  },
};

const input = createInput(canvas, game);

// ---------- mode deterministik ?shot=1..4 (state override sebelum render pertama) ----------
function applyShot(n) {
  game.startGame();
  if (n === 1) { // COVER 01-kitchen-escape: t=48, x=8560, 280m, SCORE 1600
    game.time = 48;
    game.turkey.x = 8560; game.turkey.z = 105; game.turkey.grounded = false; game.turkey.vz = 120;
    game.turkey.flutterT = 0.3;
    for (let i = 0; i < 11; i++) game.cornGot.add(i);
    game.trapsUsed.add(0); game.trapsUsed.add(1); game.trapsUsed.add(2);
    game.trapHits.add(0); game.trapHits.add(1); game.trapHits.add(2);
    game.puddles.push({ x: 8240, w: 160, t: 10, kind: 'gravy', id: 2 });
    game.farmer.x = 8240; game.farmer.state = 'SLIPPED'; game.farmer.stateT = 2.0; game.farmer.dir = 1;
    game.camera = 7960;
  } else if (n === 2) { // TITLE
    game.mode = 'title'; game.time = 0;
  } else if (n === 3) { // FARMYARD 03: t=10, x=1660, 50m, SCORE 100, HIDDEN di jerami
    game.time = 10;
    game.turkey.x = 1660; game.turkey.hidden = true; game.turkey.hideId = 1;
    game.cornGot.add(0); game.cornGot.add(1);
    game.farmer.x = 1360; game.farmer.state = 'SEARCH'; game.farmer.stateT = 2.0; game.farmer.dir = 1;
    game.farmer.seenX = 1660;
    game.camera = 1000;
  } else if (n === 4) { // ESCAPED 04: t=54, x=9160, 300m, SCORE 2780, RANK S
    game.time = 54;
    game.turkey.x = X_FREEDOM; game.turkey.lives = 2;
    for (let i = 0; i < 11; i++) game.cornGot.add(i);
    game.trapHits.add(0); game.trapHits.add(1); game.trapHits.add(2);
    game.mode = 'escaped';
    game.camera = 7960;
  }
  // paksa kamera sesuai state
  if (n === 1 || n === 4) game.camera = 7960;
  if (n === 3) game.camera = 1000;
}

function step(dt) {
  if (game.mode !== 'play') return;
  game.time += dt;
  const t = game.turkey;
  // input jebakan
  if (input.trapPressed) { input.trapPressed = false; tryTriggerTrap(t, game); }
  updateTurkey(t, input, dt, game);
  updateFarmer(game.farmer, t, dt, game);
  checkSlip(game.farmer, t, game);
  // genangan: durasi 12 dtk
  for (const p of game.puddles) p.t -= dt;
  game.puddles = game.puddles.filter((p) => p.t > 0);
  // jagung
  for (const c of CORN) {
    if (game.cornGot.has(c.id)) continue;
    if (Math.abs(t.x - c.x) < 48 && t.z < 90) {
      game.cornGot.add(c.id); game.audio.corn();
    }
  }
  // hazard
  const hit = checkHazards(turkeyHitbox(t), game.time, t.sliding);
  if (hit === 'oven') { game.audio.fire(); hurtTurkey(t, game); }
  else if (hit === 'knife') { game.audio.knife(); hurtTurkey(t, game); }
  // pintu FREEDOM
  if (t.x >= X_FREEDOM && game.mode === 'play') game.gameOver(true);
  // waktu habis
  if (game.time >= TIME_LIMIT && game.mode === 'play') game.gameOver(false);
  // kamera: ikuti Pippin, clamp 0..8320
  const target = Math.max(0, Math.min(8320, t.x - 480));
  game.camera += (target - game.camera) * Math.min(1, dt * 6);
  if (game.shake > 0) game.shake -= dt;
}

let last = performance.now(), acc = 0;
function frame(now) {
  const dtMs = Math.min(100, now - last);
  last = now;
  if (shot === 0) {
    acc += dtMs / 1000;
    while (acc >= DT) { step(DT); acc -= DT; }
  }
  render(ctx, game);
  requestAnimationFrame(frame);
}

if (shot >= 1 && shot <= 4) {
  applyShot(shot);
  render(ctx, game); // render pertama deterministik
  // di mode shot, game tetap di-render statis (tanpa step) supaya screenshot stabil
  if (shot === 1 || shot === 3) {
    // biarkan animasi ringan berjalan tapi state kunci dikunci: render ulang tiap frame tanpa step
    requestAnimationFrame(function loop() { render(ctx, game); requestAnimationFrame(loop); });
  } else {
    requestAnimationFrame(function loop() { render(ctx, game); requestAnimationFrame(loop); });
  }
} else {
  requestAnimationFrame(frame);
}
