import { tr, onLanguage } from '../i18n/locale.js';
import * as THREE from 'three';
import { ArtifactOrbit, frameSubject } from '../inspection.js';
import { EYE_HEIGHT } from './player.js';

const $ = id => document.getElementById(id);
const levels = [.5, .75, 1, 1.25, 1.5, 2, 3, 4, 6, 8, 12, 16, 24];
const point = e => new THREE.Vector2(e.clientX, e.clientY);

// The reader, walking and photo mode share one camera and canvas. Only handle
// gestures that begin over the scene while the reader is active.
export class InspectionControls {
  constructor({ player, museum, renderer }, active) {
    this.player = player;
    this.museum = museum;
    this.canvas = renderer.domElement;
    this.active = active;
    this.pan = new THREE.Vector2();
    this.pointers = new Map();
    this.hints = new Set();
    onLanguage(() => this.hideHint());
    $('out').onclick = () => this.step(-1);
    $('in').onclick = () => this.step(1);
    $('reset').onclick = () => this.reset();
    window.addEventListener('keydown', e => this.key(e));
    window.addEventListener('blur', () => this.endDrag());
    this.canvas.addEventListener('pointerdown', e => this.down(e));
    this.canvas.addEventListener('pointermove', e => this.move(e));
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      this.canvas.addEventListener(type, e => this.pointers.delete(e.pointerId));
    }
    this.canvas.addEventListener('wheel', e => {
      if (!this.active() || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      const delta = THREE.MathUtils.clamp(e.deltaY * unit, -180, 180);
      this.zoomTo(this.zoom * Math.exp(-delta * .0025), point(e));
    }, { passive: false });
    this.canvas.addEventListener('dblclick', e => {
      if (!this.active() || e.button !== 0) return;
      e.preventDefault();
      this.zoomTo(this.zoom * 2, point(e), this.center());
    });
  }

  open(ex, spot) {
    this.endDrag();
    this.ex = ex;
    this.orbit = new ArtifactOrbit(ex, spot, this.museum);
    $('lens').style.setProperty('--accent', ex.accent);
    this.reset();
    const hint = this.orbit.fixed ? 'Zoom in to pan' : 'Drag to explore';
    if (!this.hints.has(hint)) {
      this.hints.add(hint);
      $('lens-hint').textContent = tr(hint);
      $('lens-hint').hidden = false;
      this.timer = setTimeout(() => this.hideHint(), 4000);
    }
  }

  hideHint() {
    clearTimeout(this.timer);
    $('lens-hint').hidden = true;
  }

  endDrag() {
    for (const id of this.pointers.keys()) {
      if (this.canvas.hasPointerCapture(id)) this.canvas.releasePointerCapture(id);
    }
    this.pointers.clear();
  }

  hide() {
    this.endDrag();
    this.hideHint();
    $('lens').hidden = true;
    this.canvas.classList.remove('pannable');
  }

  close() {
    this.hide();
    const camera = this.player.camera;
    camera.position.y = EYE_HEIGHT;
    camera.zoom = 1;
    camera.clearViewOffset();
    this.ex = this.orbit = null;
  }

  reset() {
    this.hideHint();
    this.orbit.reset();
    this.zoom = 1;
    this.pan.set(0, 0);
    this.frame();
  }

  frame() {
    const { eye, yaw, pitch, hall } = this.orbit;
    const { player, zoom } = this;
    // Keep the rig on the correct deck for hall culling and reflections.
    player.rig.position.set(eye.x, hall.level, eye.z);
    player.yaw = yaw;
    player.pitch = pitch;
    player.camera.position.y = eye.y - hall.level;
    player.applyLook();
    $('lens').hidden = false;
    this.view = frameSubject(this.ex, player.camera, $('panel').getBoundingClientRect(),
      $('lens').getBoundingClientRect(), zoom, this.pan, this.view);
    this.canvas.classList.toggle('pannable', !this.orbit.fixed || zoom > 1);
    const percentage = Math.round(zoom * 100) + '%';
    if ($('reset-percent').textContent !== percentage) $('reset-percent').textContent = percentage;
    $('in').disabled = zoom >= levels.at(-1);
    $('out').disabled = zoom <= levels[0];
  }

  // Expand the unobscured region into the full viewfinder with the same
  // centre ray, including off-axis framing for wall panels and panned details.
  photoFrame() {
    const { width, height, x, y } = this.view;
    const k = Math.min(innerWidth / width, innerHeight / height);
    return { zoom: this.player.camera.zoom * k, x: x*k / innerHeight, y: y*k / innerHeight };
  }

  center() {
    const { width, height, top } = this.view;
    return new THREE.Vector2(width/2, top + height/2);
  }

  step(direction) {
    const level = direction > 0 ? levels.find(n => n > this.zoom + .001)
      : levels.findLast(n => n < this.zoom - .001);
    if (level) this.zoomTo(level);
  }

  zoomTo(value, from = this.center(), to = from) {
    this.hideHint();
    const next = THREE.MathUtils.clamp(value, levels[0], levels.at(-1));
    // Keep the same point under the cursor or between both fingertips.
    const center = this.center();
    this.pan.add(from).sub(center).multiplyScalar(next / this.zoom).add(center).sub(to);
    this.zoom = next;
    this.frame();
  }

  down(e) {
    if (!this.active() || e.button !== 0 || this.pointers.size >= 2) return;
    this.canvas.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, point(e));
  }

  move(e) {
    const last = this.pointers.get(e.pointerId);
    if (!last || !this.active()) return;
    const current = point(e);
    this.pointers.set(e.pointerId, current);
    if (this.pointers.size === 2) {
      const [a, b] = this.pointers.values();
      const other = a === current ? b : a;
      const factor = Math.max(8, current.distanceTo(other)) / Math.max(8, last.distanceTo(other));
      this.zoomTo(this.zoom * factor, last.lerp(other, .5), current.clone().lerp(other, .5));
      return;
    }
    const delta = last.sub(current);
    const scale = Math.PI / (Math.max(240, this.view.width) * Math.sqrt(this.zoom));
    this.adjust(delta, scale, e.shiftKey);
  }

  adjust(delta, scale, pan) {
    if (pan || this.orbit.fixed) {
      if (this.zoom <= 1) return;
      this.pan.add(delta);
    } else {
      this.orbit.turn(delta.x * scale, delta.y * scale);
    }
    this.hideHint();
    this.frame();
  }

  key(e) {
    if (!this.active() || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.closest?.('input, select, textarea, .term, [contenteditable], #p-widget')) return;
    if (['+', '=', '-', '0'].includes(e.key)) {
      e.preventDefault();
      if (e.key === '0') this.reset();
      else this.step(e.key === '-' ? -1 : 1);
    } else if (e.key.startsWith('Arrow') && (e.target === $('p-title') || !e.target.closest?.('#reading'))) {
      e.preventDefault();
      const x = (e.key === 'ArrowRight') - (e.key === 'ArrowLeft');
      const y = (e.key === 'ArrowDown') - (e.key === 'ArrowUp');
      this.adjust(new THREE.Vector2(x, y).multiplyScalar(42), .1 / (42 * Math.sqrt(this.zoom)), e.shiftKey);
    }
  }
}
