// input.js — kontrol terpadu keyboard + mouse (v5)
// Keyboard: A/D atau panah = lari, W/Atas/Space = lompat (tahan = flutter),
// S/Bawah = slide / duck-hide, E/F = jebakan, P = pause, M = mute.
// Mouse: tahan klik kiri = lari, klik singkat kiri = lompat, klik kanan = slide/hide,
// klik properti jebakan (<=140px) = picu jebakan, klik tombol UI.
export function createInput(canvas, game) {
  const keys = {};
  const inp = {
    keys, left: false, right: false, jumpHeld: false, jumpPressed: false,
    slideHeld: false, trapPressed: false, mouseX: 0, mouseY: 0,
    mouseRun: 0, // -1 mundur, 1 maju, 0 diam (tahan klik kiri)
    mouseDownAt: 0, mouseDownX: 0, mouseDownY: 0,
  };

  function onKey(e, down) {
    const k = e.key.toLowerCase();
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
    if (down && !keys[k]) {
      if (k === ' ' || k === 'w' || k === 'arrowup') { inp.jumpPressed = true; inp.jumpHeld = true; }
      if (k === 'e' || k === 'f') inp.trapPressed = true;
      if (k === 'p') game.togglePause();
      if (k === 'm') game.toggleMute();
      if (k === 'enter' && game.mode === 'title') game.startGame();
    }
    if (!down) {
      if (k === ' ' || k === 'w' || k === 'arrowup') inp.jumpHeld = false;
    }
    keys[k] = down;
    inp.left = !!(keys['a'] || keys['arrowleft']);
    inp.right = !!(keys['d'] || keys['arrowright']);
    inp.slideHeld = !!(keys['s'] || keys['arrowdown']);
  }
  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));

  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width),
             y: (e.clientY - r.top) * (canvas.height / r.height) };
  }
  canvas.addEventListener('mousedown', (e) => {
    const p = canvasPos(e);
    inp.mouseX = p.x; inp.mouseY = p.y;
    if (e.button === 2) { inp.slideHeld = true; return; }
    if (e.button !== 0) return;
    inp.mouseDownAt = performance.now();
    inp.mouseDownX = p.x; inp.mouseDownY = p.y;
    // Klik tombol UI dulu
    if (game.clickUI(p.x, p.y)) return;
    // Klik properti jebakan dalam jangkauan
    if (game.clickTrap(p.x, p.y)) return;
    inp.mouseRun = 1;
  });
  canvas.addEventListener('mouseup', (e) => {
    if (e.button === 2) { inp.slideHeld = !!(keys['s'] || keys['arrowdown']); return; }
    if (e.button !== 0) return;
    const held = performance.now() - inp.mouseDownAt;
    inp.mouseRun = 0;
    if (held < 220) { inp.jumpPressed = true; inp.jumpHeld = true; setTimeout(() => { inp.jumpHeld = false; }, 120); }
  });
  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(e);
    inp.mouseX = p.x; inp.mouseY = p.y;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('blur', () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    inp.left = inp.right = false; inp.jumpHeld = false; inp.slideHeld = false; inp.mouseRun = 0;
  });
  return inp;
}
