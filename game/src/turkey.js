// turkey.js — state & fisika Pippin (v5)
// Run, Flutter-Jump, Slide, Duck-Hide, Gravy-Spill, invulnerability, animasi pose.
import { PIPPIN, Y_GROUND, X_START, X_FREEDOM, X_END, HIDES, TRAPS, PUDDLE_W } from './world.js';

export function createTurkey() {
  return {
    x: X_START, z: 0, vz: 0, dir: 1,
    sliding: false, slideT: 0, slideCd: 0,
    hidden: false, hideId: -1, hideT: 0,
    invuln: 0, lives: PIPPIN.lives,
    grounded: true, coyote: 0, jumpBuf: 0, flutterT: 0,
    runPhase: 0, flap: 0, feathers: [],
  };
}

export function turkeyHitbox(t) {
  const h = t.sliding ? PIPPIN.slideH : PIPPIN.h;
  return { x: t.x - PIPPIN.w / 2, y: Y_GROUND - t.z - h, w: PIPPIN.w, h };
}

export function updateTurkey(t, inp, dt, game) {
  // --- input arah ---
  let move = 0;
  if (inp.right || inp.mouseRun === 1) move = 1;
  if (inp.left) move = -1;
  if (inp.mouseRun === 1 && inp.left) move = -1;
  if (move !== 0) t.dir = move;

  // --- slide cooldown ---
  if (t.slideCd > 0) t.slideCd -= dt;
  const wantSlide = inp.slideHeld && t.grounded && t.slideCd <= 0 && !t.hidden;
  if (wantSlide && !t.sliding) {
    t.sliding = true; t.slideT = PIPPIN.slideTime;
    game.audio.whoosh();
  }
  if (t.sliding) {
    t.slideT -= dt;
    t.x += t.dir * PIPPIN.slideSpeed * dt;
    if (t.slideT <= 0) { t.sliding = false; t.slideCd = PIPPIN.slideCooldown; }
  } else if (!t.hidden) {
    // --- lari ---
    const sp = move > 0 ? PIPPIN.runFwd : PIPPIN.runBack;
    if (move !== 0) {
      t.x += move * sp * dt;
      t.runPhase += dt * 11;
    }
  }

  // --- duck-hide: tahan S di dekat cover ---
  let nearHide = -1;
  if (t.grounded && !t.sliding) {
    for (const h of HIDES) {
      if (Math.abs(t.x - h.x) <= h.w / 2 + 20) { nearHide = h.id; break; }
    }
  }
  if (inp.slideHeld && nearHide >= 0 && t.grounded) {
    if (!t.hidden) { t.hidden = true; t.hideId = nearHide; t.hideT = 0; game.audio.hide(); }
    t.hideT += dt;
  } else if (t.hidden && (!inp.slideHeld || nearHide < 0)) {
    t.hidden = false; t.hideId = -1;
  }
  t.nearHide = nearHide;

  // --- lompat + flutter ---
  if (inp.jumpPressed) { t.jumpBuf = PIPPIN.jumpBuffer; inp.jumpPressed = false; }
  if (t.jumpBuf > 0) t.jumpBuf -= dt;
  if (t.coyote > 0) t.coyote -= dt;
  if (t.jumpBuf > 0 && (t.grounded || t.coyote > 0) && !t.hidden) {
    t.vz = PIPPIN.vz0; t.grounded = false; t.jumpBuf = 0; t.coyote = 0;
    t.flutterT = 0; game.audio.flap();
  }
  if (!t.grounded) {
    const falling = t.vz < 0;
    if (falling && inp.jumpHeld && t.flutterT < PIPPIN.flutterMax) {
      // Flutter: gravitasi ringan + jatuh maks 130
      t.vz = Math.max(t.vz - PIPPIN.gFlutter * dt, -PIPPIN.fallMaxFlutter);
      t.flutterT += dt;
      if (Math.random() < 0.35) {
        t.feathers.push({ x: t.x + (Math.random() - 0.5) * 40, y: Y_GROUND - t.z - 20,
          vx: (Math.random() - 0.5) * 30, vy: 20 + Math.random() * 30,
          rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 4, life: 0.9,
          col: ['#C0392B', '#E67E22', '#F1C40F'][Math.floor(Math.random() * 3)] });
      }
    } else {
      t.vz -= PIPPIN.g * dt;
    }
    t.z += t.vz * dt;
    if (t.z <= 0) { t.z = 0; t.vz = 0; t.grounded = true; t.coyote = PIPPIN.coyote; }
  } else {
    t.coyote = PIPPIN.coyote;
  }

  // --- bulu flutter ---
  for (const f of t.feathers) { f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; f.life -= dt; }
  t.feathers = t.feathers.filter((f) => f.life > 0);

  // --- invulnerability ---
  if (t.invuln > 0) t.invuln -= dt;

  // --- batas dunia ---
  if (t.x < 40) t.x = 40;
  if (t.x > X_END) t.x = X_END;
}

// Pemicu jebakan Gravy-Spill (E/F atau klik properti <=140px). Tepat 1 per zona.
export function tryTriggerTrap(t, game) {
  if (t.hidden) return false;
  for (const tr of TRAPS) {
    if (game.trapsUsed.has(tr.id)) continue;
    if (Math.abs(t.x - tr.x) <= 140) {
      game.trapsUsed.add(tr.id);
      game.puddles.push({ x: tr.x, w: PUDDLE_W, t: 12, kind: tr.kind, id: tr.id });
      game.audio.spill();
      return true;
    }
  }
  return false;
}

// Terkena hazard: -1 hati, invuln 1.5 dtk, knockback 90px ke depan
export function hurtTurkey(t, game) {
  if (t.invuln > 0 || t.hidden) return false;
  t.lives -= 1;
  t.invuln = PIPPIN.invuln;
  t.x += 90;
  game.audio.hurt();
  game.shake = 0.25;
  if (t.lives <= 0) game.gameOver(false);
  return true;
}
