import { labelById, tr } from './i18n/locale.js';
import { marsLounge, glassWalk } from './world/decks.js';

// Both exterior cameras orbit the same point just above the lower deck.
export function stationEye(azimuth, elevation, aspect) {
  // Back away on narrow screens once the zoom slider reaches its minimum.
  const radius = Math.min(162, 103 * Math.max(1, .72 / aspect));
  const distance = radius * Math.cos(elevation);
  return {
    x: distance * Math.sin(azimuth),
    y: 1.8 + radius * Math.sin(elevation),
    z: distance * Math.cos(azimuth),
  };
}

// Gallery views use walkable poses in hall-local coordinates. The exterior
// camera keeps a separate orbit and returns to the visitor's original pose.
export const views = [
  { id: 'mars', name: 'The Mars Armillary', hall: 'lobby', x: 0, z: 4, yaw: Math.PI, pitch: .24, zoom: 1, portrait: .55 },
  { id: 'loom', name: 'The Attention Loom', hall: 'ai', x: 0, z: 5.25, yaw: 0, pitch: .23, zoom: .86, portrait: .55 },
  { id: 'night-shift', name: 'The Machine Ages', hall: 'ai', x: .22, z: 13.1, yaw: 0, pitch: .16, zoom: 1, portrait: .35 },
  { id: 'internet', name: 'A City of Windows', hall: 'web', x: 0, z: 6.7, yaw: 0, pitch: .28, zoom: .94, portrait: .65 },
  { id: 'copper', name: 'Threads of Copper', hall: 'workers', x: 7.5, z: 0, yaw: Math.PI/2, pitch: .18, zoom: .97, portrait: .62 },
  { id: 'orbiter', name: 'The Missing Orbiter', hall: 'cost', x: .38, z: 3.55, yaw: Math.PI, pitch: -.08, zoom: 1.04, portrait: .48 },
  { id: 'core', name: 'The Last Light', hall: 'finale', x: 0, z: 5.9, yaw: 0, pitch: .34, zoom: .89, portrait: .65 },
  { id: 'bridge', name: 'The Glass Bridge', hall: 'finale', x: 0, z: 20.4, yaw: 0, pitch: .025, zoom: 1.05, portrait: .8 },
  { id: 'atrium', name: 'Under the Halo', hall: 'lobby', x: 0, z: 7.9, yaw: 0, pitch: .18, zoom: 1, portrait: .75 },
  { id: 'walk', name: 'The Glass Walk', hall: 'ai', ...glassWalk, zoom: .87, portrait: .65 },
  { id: 'family', name: 'The Model Family Tree', hall: 'ai', x: 6, z: 5.8, yaw: -2.035, pitch: .23, zoom: .92, portrait: .56 },
  { id: 'lounge', name: 'A Seat Above Mars', hall: 'ai', ...marsLounge, zoom: .92, portrait: .68 },
  { id: 'tongues', name: 'A Forest of Languages', hall: 'tongues', x: 0, z: 3.12, yaw: 0, pitch: .21, zoom: .94, portrait: .76 },
  { id: 'duck', name: 'The Quiet Colleague', hall: 'hunt', x: .72, z: -1.63, yaw: .6, pitch: -.29, zoom: 2.4, portrait: 1.35 },
  { id: 'desk', name: 'The Late Shift', hall: 'habitat', x: -.34, z: -1.57, yaw: -.18, pitch: -.31, zoom: 1.85, portrait: .85 },
  { id: 'orbit', name: 'The Orbital Archive', orbit: true, zoom: 1.1, portrait: .5 },
];

const $ = id => document.getElementById(id);

export class PhotoMode {
  constructor({ renderer, camera, player }, exit) {
    this.canvas = renderer.domElement;
    this.camera = camera;
    this.player = player;
    this.session = 0;
    $('photo-done').onclick = exit;
    $('photo-grid').onclick = () => {
      $('thirds').hidden = !$('thirds').hidden;
      $('photo-grid').setAttribute('aria-pressed', String(!$('thirds').hidden));
    };
    $('shutter').onclick = () => this.shoot();
    $('retake').onclick = () => this.reset();
    $('photo-zoom').oninput = () => this.zoom();
    this.canvas.addEventListener('pointerdown', e => {
      if (!this.live || e.button !== 0 || !e.isPrimary) return;
      this.drag = e.pointerId;
      this.canvas.setPointerCapture(e.pointerId);
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    this.canvas.addEventListener('pointermove', e => {
      if (this.drag !== e.pointerId || !this.live) return;
      const k = 1.25 / (innerHeight * camera.zoom);
      this.look((e.clientX - this.lastX) * k, (e.clientY - this.lastY) * k);
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });
    this.canvas.addEventListener('lostpointercapture', () => { this.drag = null; });
  }

  look(dx,dy) {
    if (!this.orbit) return this.player.look(dx,dy);
    const o = this.orbit;
    o.azimuth -= dx*1.9;
    o.elevation = Math.max(.08,Math.min(1.4,o.elevation+dy));
    const eye = stationEye(o.azimuth, o.elevation, this.camera.aspect);
    this.player.place(eye.x, eye.z, o.azimuth, eye.y - this.camera.position.y);
    this.player.look(0,o.elevation);
  }

  open(name, zoom, orbit, frame) {
    this.frame = frame;
    if (orbit) {
      const {rig,yaw,pitch} = this.player;
      zoom = Math.min(zoom, Math.max(.5, this.camera.aspect*.68));
      this.orbit = {position: rig.position.clone(), yaw, pitch, azimuth: .86, elevation: .47};
      this.look(0,0);
    }
    $('photo').hidden = false;
    $('photo-name').textContent = name;
    // Very narrow displays need a wider lens to fit both outer installations.
    $('photo-zoom').min = Math.min(.5, zoom);
    $('photo-zoom').value = zoom;
    this.zoom();
    this.reset();
  }

  zoom() {
    const factor = $('photo-zoom').valueAsNumber;
    if (this.frame) {
      // 1× is the reader's composition, even at very high magnification.
      const { zoom, x, y } = this.frame;
      this.camera.zoom = zoom * factor;
      const pixels = innerHeight * factor;
      this.camera.setViewOffset(innerWidth, innerHeight, x*pixels, y*pixels, innerWidth, innerHeight);
    } else {
      this.camera.zoom = factor;
      this.camera.updateProjectionMatrix();
    }
    $('magnification').textContent = Number(factor.toFixed(2)) + '×';
  }

  reset() {
    this.session++;
    this.live = !$('photo').hidden;
    this.pending = false;
    this.drag = null;
    $('photo-preview').hidden = $('photo-review').hidden = true;
    $('photo-preview').removeAttribute('src');
    $('save-photo').removeAttribute('href');
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = null;
    $('photo-controls').hidden = false;
    $('shutter').disabled = false;
    $('photo-tip').textContent = tr(this.orbit ? 'Drag to orbit · Adjust the zoom' : 'Drag to aim · Adjust the zoom');
    if (this.live) $('shutter').focus({ preventScroll: true });
  }

  close() {
    if (this.orbit) {
      const {position,yaw,pitch} = this.orbit;
      this.orbit = null;
      this.player.place(position.x,position.z,yaw,position.y);
      this.player.look(0,-pitch);
    }
    $('photo').hidden = true;
    this.reset();
    this.frame = null;
    this.camera.zoom = 1;
    this.camera.clearViewOffset();
  }

  key(e) {
    if (!this.live) return;
    if (e.code === 'Space' && !e.repeat && !e.target.matches('button:not(#shutter)')) {
      e.preventDefault();
      this.shoot();
    }
    if (e.target.matches('input')) return;
    const dx = (e.code === 'ArrowRight') - (e.code === 'ArrowLeft');
    const dy = (e.code === 'ArrowDown') - (e.code === 'ArrowUp');
    if (dx || dy) {
      e.preventDefault();
      this.look(dx*.03 / this.camera.zoom, dy*.03 / this.camera.zoom);
    }
  }

  shoot() {
    if (!this.live) return;
    this.live = false;
    this.pending = true;
    $('shutter').disabled = true;
    $('photo-tip').textContent = labelById('developing');
  }

  // Called directly after the compositor draws the next frame. The WebGL
  // buffer is valid here without preserving it during ordinary walkthroughs.
  capture() {
    this.pending = false;
    const session = this.session;
    const { width, height } = this.canvas;
    const ready = blob => {
      if (session !== this.session) return;
      if (!blob) {
        this.reset();
        $('photo-tip').textContent = labelById('could_not_create_the_photo_try_again');
        return;
      }
      this.url = URL.createObjectURL(blob);
      this.onCapture?.();
      $('photo-preview').src = this.url;
      $('photo-preview').hidden = $('photo-review').hidden = false;
      $('photo-controls').hidden = true;
      const save = $('save-photo');
      save.download = 'MASE-' + $('photo-name').textContent.replace(/[^\p{L}\p{N}]+/gu, '-') + '-' + Date.now() + '.png';
      save.href = this.url;
      $('photo-tip').textContent = width + ' × ' + height + ' px';
      save.focus({ preventScroll: true });
    };
    try { this.canvas.toBlob(ready, 'image/png'); }
    catch { ready(null); }
  }
}
