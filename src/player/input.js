// Desktop (pointer lock + WASD) and touch (virtual stick + drag-to-look) input.
export class Input {
  constructor(dom, player) {
    this.dom = dom;
    this.player = player;
    this.keys = new Set();
    this.locked = false;
    this.enabled = false;
    this.touch = { stick: null, look: null, vec: { x: 0, z: 0 } };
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
    window.addEventListener('blur', () => this.reset());
    window.addEventListener('resize', () => this.resetTouch());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.reset();
    });
    dom.addEventListener('mousedown', (e) => {
      if (this.enabled && this.locked && e.button === 0) this.handlers.inspect?.(e);
    });
    let drag;
    dom.addEventListener('pointerdown', e => {
      if (this.enabled && !this.locked && e.button === 0 && e.pointerType === 'mouse') drag = [e.clientX, e.clientY];
    });
    dom.addEventListener('pointermove', e => {
      if (drag && e.pointerType === 'mouse' && e.buttons && this.enabled && !this.locked) this.player.look(e.movementX * this.sensitivity, e.movementY * this.sensitivity);
    });
    dom.addEventListener('pointerup', e => {
      if (e.pointerType !== 'mouse') return;
      if (drag && this.enabled && !this.locked && Math.hypot(drag[0] - e.clientX, drag[1] - e.clientY) < 5) this.handlers.inspect?.(e);
      drag = null;
    });
    this.setupTouch();
  }

  suspend() {
    this.enabled = false;
    this.reset();
  }

  reset() {
    this.keys.clear();
    this.resetTouch();
  }

  resetTouch() {
    this.touch.look = null;
    this.releaseStick();
  }

  releaseStick() {
    this.touch.stick = null;
    this.touch.vec.x = this.touch.vec.z = 0;
    document.getElementById('stick').classList.remove('on', 'running');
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
    x += this.touch.vec.x; z += this.touch.vec.z;
    const len = Math.hypot(x, z);
    if (len > 1) { x /= len; z /= len; }
    return { x, z, run: this.touch.stick?.run || k.has('ShiftLeft') || k.has('ShiftRight') };
  }

  setupTouch() {
    const pad = document.getElementById('stick');
    const knob = document.getElementById('stick-knob');
    const t = this.touch;

    const steer = (x, y) => {
      const stick = t.stick;
      let dx = x - stick.x, dy = y - stick.y;
      // Start running beyond the pad, then slow down inside it. The gap
      // keeps small thumb movements at the rim from changing speed.
      stick.run = Math.hypot(dx, dy) > stick.radius + (stick.run ? 0 : 8);
      pad.classList.toggle('running', stick.run);
      // Leave a little room for thumb jitter. Pressing a letter should
      // walk straight even when the finger misses its centre slightly.
      if (Math.abs(dx) < Math.max(5, Math.abs(dy) * .32)) dx = 0;
      if (Math.abs(dy) < Math.max(5, Math.abs(dx) * .32)) dy = 0;
      const range = stick.radius * .62;
      const length = Math.max(range, Math.hypot(dx, dy));
      t.vec.x = dx / length;
      t.vec.z = -dy / length;
      knob.style.transform = `translate(${t.vec.x * range}px, ${-t.vec.z * range}px)`;
    };

    this.dom.addEventListener('pointerdown', e => {
      if (!this.enabled || e.pointerType === 'mouse') return;
      const { pointerId: id, clientX: x, clientY: y } = e;
      if (x < innerWidth / 2) {
        if (t.stick) return;
        const rect = pad.getBoundingClientRect();
        const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        const inside = rect.width > 0 && Math.hypot(x - cx, y - cy) <= rect.width / 2;
        // A press on WASD moves immediately. Elsewhere, start the drag
        // under the thumb so a touch alone never moves the visitor.
        t.stick = { id, x: inside ? cx : x, y: inside ? cy : y, radius: rect.width / 2 || 64, run: false };
        pad.classList.add('on');
        steer(x, y);
        document.getElementById('walk-hint').hidden = true;
      } else {
        if (t.look) return;
        t.look = { id, x, y, sx: x, sy: y, time: performance.now(), dragged: false };
      }
      this.dom.setPointerCapture(id);
    });

    this.dom.addEventListener('pointermove', e => {
      const { pointerId: id, clientX: x, clientY: y } = e;
      if (t.stick?.id === id) steer(x, y);
      if (t.look?.id === id) {
        const look = t.look;
        this.player.look((x - look.x) * .005, (y - look.y) * .005);
        look.x = x; look.y = y;
        if (Math.hypot(x - look.sx, y - look.sy) >= 10) look.dragged = true;
      }
    });

    const end = e => {
      if (t.stick?.id === e.pointerId) this.releaseStick();
      if (t.look?.id !== e.pointerId) return;
      const look = t.look;
      t.look = null;
      if (e.type === 'pointerup' && !look.dragged && performance.now() - look.time < 300 &&
          Math.hypot(e.clientX - look.sx, e.clientY - look.sy) < 10) this.handlers.tap?.();
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) this.dom.addEventListener(type, end);
  }
}
