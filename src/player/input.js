// Desktop (pointer lock + WASD) and touch (virtual stick + drag-to-look) input.
export class Input {
  constructor(dom, player) {
    this.dom = dom;
    this.player = player;
    this.keys = new Set();
    this.locked = false;
    this.enabled = false;
    this.touch = { active: false, stick: null, look: null, vec: { x: 0, z: 0 } };
    this.sensitivity = 0.0022;
    this.handlers = { inspect: null, map: null, sound: null, music: null, lockChange: null, tap: null };

    document.addEventListener('pointerlockchange', () => {
      this.locked = document.pointerLockElement === dom;
      this.handlers.lockChange?.(this.locked);
    });
    document.addEventListener('mousemove', (e) => {
      if (!this.enabled || !this.locked) return;
      // guard against the occasional huge delta browsers emit on lock
      if (Math.abs(e.movementX) > 300 || Math.abs(e.movementY) > 300) return;
      this.player.look(e.movementX * this.sensitivity, e.movementY * this.sensitivity);
    });
    window.addEventListener('keydown', (e) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.target.closest?.('#p-widget .term') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLButtonElement && ['Space', 'Enter'].includes(e.code)) return;
      if (this.enabled) this.keys.add(e.code);
      if (e.repeat) return;
      if (e.code === 'KeyE' || e.code === 'Enter') this.handlers.inspect?.(e);
      if (e.code === 'KeyM') this.handlers.map?.();
      if (e.code === 'KeyN') this.handlers.sound?.();
      if (e.code === 'KeyB') this.handlers.music?.();
      if (this.enabled && (e.code.startsWith('Arrow') || e.code.startsWith('Page') || e.code === 'Space')) e.preventDefault();
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    dom.addEventListener('mousedown', (e) => {
      if (this.enabled && this.locked && e.button === 0) this.handlers.inspect?.(e);
    });
    let drag;
    dom.addEventListener('pointerdown', e => {
      if (this.enabled && !this.locked && e.button === 0 && e.pointerType === 'mouse') drag = [e.clientX, e.clientY];
    });
    dom.addEventListener('pointermove', e => {
      if (drag && e.buttons && this.enabled && !this.locked) this.player.look(e.movementX * this.sensitivity, e.movementY * this.sensitivity);
    });
    dom.addEventListener('pointerup', e => {
      if (drag && this.enabled && !this.locked && Math.hypot(drag[0] - e.clientX, drag[1] - e.clientY) < 5) this.handlers.inspect?.(e);
      drag = null;
    });
    this.setupTouch();
  }

  suspend() {
    this.enabled = false;
    this.keys.clear();
    this.touch.active = false;
    this.touch.stick = this.touch.look = null;
    this.touch.vec.x = this.touch.vec.z = 0;
    document.getElementById('stick').classList.remove('on');
    document.getElementById('stick-knob').style.transform = '';
  }

  async lock() {
    try { await this.dom.requestPointerLock({ unadjustedMovement: true }); }
    catch {
      // Locked pointers can be unavailable in embedded browsers. Keep drag-to-look.
      try { await this.dom.requestPointerLock(); } catch {}
    }
  }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }

  axes() {
    const k = this.keys;
    let x = 0, z = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) z += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) z -= 1;
    if (k.has('KeyA')) x -= 1;
    if (k.has('KeyD')) x += 1;
    // arrow left/right turn instead of strafing (comfortable for keyboard-only visitors)
    if (k.has('PageUp')) this.player.look(0, -.024);
    if (k.has('PageDown')) this.player.look(0, .024);
    if (k.has('ArrowLeft')) this.player.look(-0.035, 0);
    if (k.has('ArrowRight')) this.player.look(0.035, 0);
    if (this.touch.active) { x += this.touch.vec.x; z += this.touch.vec.z; }
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }
    return { x, z, run: k.has('ShiftLeft') || k.has('ShiftRight') };
  }

  setupTouch() {
    const stickEl = document.getElementById('stick');
    const knob = document.getElementById('stick-knob');
    const t = this.touch;
    const start = (e) => {
      if (!this.enabled) return;
      for (const tp of e.changedTouches) {
        const left = tp.clientX < window.innerWidth * 0.45;
        if (left && !t.stick) {
          t.stick = { id: tp.identifier, x: tp.clientX, y: tp.clientY };
          stickEl.style.left = `${tp.clientX - 60}px`;
          stickEl.style.top = `${tp.clientY - 60}px`;
          stickEl.classList.add('on');
        } else if (!left && !t.look) {
          t.look = { id: tp.identifier, x: tp.clientX, y: tp.clientY, sx: tp.clientX, sy: tp.clientY, t: performance.now() };
        }
      }
      t.active = true;
      e.preventDefault();
    };
    const move = (e) => {
      for (const tp of e.changedTouches) {
        if (t.stick && tp.identifier === t.stick.id) {
          let dx = tp.clientX - t.stick.x, dy = tp.clientY - t.stick.y;
          const l = Math.hypot(dx, dy), m = 50;
          if (l > m) { dx *= m / l; dy *= m / l; }
          t.vec.x = dx / m; t.vec.z = -dy / m;
          knob.style.transform = `translate(${dx}px, ${dy}px)`;
        } else if (t.look && tp.identifier === t.look.id) {
          this.player.look((tp.clientX - t.look.x) * 0.005, (tp.clientY - t.look.y) * 0.005);
          t.look.x = tp.clientX; t.look.y = tp.clientY;
        }
      }
      e.preventDefault();
    };
    const end = (e) => {
      for (const tp of e.changedTouches) {
        if (t.stick && tp.identifier === t.stick.id) {
          t.stick = null; t.vec.x = 0; t.vec.z = 0;
          knob.style.transform = '';
          stickEl.classList.remove('on');
        } else if (t.look && tp.identifier === t.look.id) {
          const moved = Math.hypot(tp.clientX - t.look.sx, tp.clientY - t.look.sy);
          if (moved < 10 && performance.now() - t.look.t < 300) this.handlers.tap?.();
          t.look = null;
        }
      }
    };
    this.dom.addEventListener('touchstart', start, { passive: false });
    this.dom.addEventListener('touchmove', move, { passive: false });
    this.dom.addEventListener('touchend', end);
    this.dom.addEventListener('touchcancel', end);
  }
}
