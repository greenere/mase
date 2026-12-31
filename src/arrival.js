import * as THREE from 'three';
import { stationEye } from './photo.js';
import { graphics } from './world/quality.js';

// The entrance looks across the Atrium, with Mars rising beyond the sails.
// Keep the loading still in assets/arrival.jpg aligned with this view.
const home = { azimuth: 5.73, elevation: .39 };
const skyHeading = 1.06;

// Sample the static hull once. Keep its outermost vertex at each height
// and bearing so a drag needn't project every rivet on every frame.
function outline(hull) {
  const samples = new Map(), point = new THREE.Vector3();
  const sectors = 128;
  hull.traverse(object => {
    if (!object.isMesh) return;
    const vertices = object.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      point.fromBufferAttribute(vertices, i).applyMatrix4(object.matrixWorld);
      const bearing = Math.floor((.5 + Math.atan2(point.x, point.z) / (2 * Math.PI)) * sectors) % sectors;
      const key = Math.round(point.y * 2) * sectors + bearing;
      const prev = samples.get(key);
      if (!prev) samples.set(key, point.clone());
      else if (point.lengthSq() > prev.lengthSq()) prev.copy(point);
    }
  });
  return [...samples.values()];
}

// Leave room for the title and caption even when the north wing swings
// into the foreground. The original framing is the closest approach.
const projection = new THREE.Matrix4(), point = new THREE.Vector3();
function frameHull(camera, samples, elevation) {
  const offset = .045 - .1 * (1 - THREE.MathUtils.smoothstep(elevation, .08, home.elevation));
  camera.updateMatrixWorld();
  camera.zoom = .825;
  camera.setViewOffset(4, 3, 0, offset * 3, 4, 3);
  projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  let width = 0, above = 0, below = 0;
  for (const v of samples) {
    point.copy(v).applyMatrix4(projection);
    width = Math.max(width, Math.abs(point.x));
    above = Math.max(above, point.y);
    below = Math.max(below, -point.y);
  }
  // Scale around the optical axis. Account for the vertical lens shift.
  const shift = 2 * offset;
  camera.zoom *= Math.min(1, .695 / width, (.60 - shift) / (above - shift), (.55 + shift) / (below + shift));
  camera.updateProjectionMatrix();
}

export class StationPreview {
  constructor(renderer, resize, hdr) {
    this.canvas = renderer.domElement;
    this.resize = resize;
    this.dirty = true;
    this.seconds = 0;
    this.lastDraw = -Infinity;
    this.frame = document.getElementById('station-frame');
    this.turn = document.getElementById('station-turn');
    this.reset = document.getElementById('station-reset');
    this.camera = new THREE.PerspectiveCamera(70, 4/3, .05, 240);
    this.skyCamera = new THREE.PerspectiveCamera();
    // Only a changed viewpoint needs a new render of the museum. Composite
    // the transparent hull over the moving sky before bloom and tone mapping.
    this.target = new THREE.WebGLRenderTarget(1, 1, {
      type: hdr ? THREE.HalfFloatType : THREE.UnsignedByteType,
    });
    this.foreground = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      uniforms: { station: { value: this.target.texture } },
      transparent: true, premultipliedAlpha: true, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: `uniform sampler2D station;
        varying vec2 vUv;
        void main() {
          gl_FragColor = texture2D(station, vUv);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.foreground.frustumCulled = false;
    this.foreground.renderOrder = 1;
    this.turn.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      this.turn.setPointerCapture(e.pointerId);
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, scale: Math.PI / this.turn.clientWidth };
      this.moved = false;
    });
    this.turn.addEventListener('pointermove', e => {
      const d = this.drag;
      if (d?.id !== e.pointerId) return;
      const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!this.moved && Math.hypot(dx, dy) < 4) return;
      this.moved = true;
      this.rotate(dx * d.scale, dy * d.scale);
      d.x = e.clientX;
      d.y = e.clientY;
    });
    this.turn.addEventListener('lostpointercapture', e => {
      if (this.drag?.id === e.pointerId) this.drag = null;
    });
    // Single taps and keyboard activation offer a non-dragging alternative.
    this.turn.addEventListener('click', e => {
      if (!e.detail || !this.moved) this.rotate(Math.PI / 6, 0);
    });
    this.turn.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '0' || e.key === 'Home') this.restore();
      else if (e.key.startsWith('Arrow')) {
        this.rotate(((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')) * .12,
          ((e.key === 'ArrowDown') - (e.key === 'ArrowUp')) * .08);
      } else return;
      e.preventDefault();
    });
    this.reset.addEventListener('click', () => this.restore());
  }

  rotate(dx, dy) {
    this.pose ??= { ...home };
    this.pose.azimuth -= dx;
    this.pose.elevation = THREE.MathUtils.clamp(this.pose.elevation + dy, .08, 1.4);
    this.reset.hidden = false;
    this.turn.firstElementChild.hidden = true;
    this.dirty = true;
  }

  restore() {
    this.pose = null;
    this.invalidate();
    this.reset.hidden = true;
    this.turn.firstElementChild.hidden = false;
    this.turn.focus({ preventScroll: true });
  }

  leave() {
    this.dirty = false;
    if (this.drag && this.turn.hasPointerCapture(this.drag.id)) this.turn.releasePointerCapture(this.drag.id);
    this.drag = null;
    if (this.active) {
      this.target.dispose();
      this.foreground.removeFromParent();
      document.body.prepend(this.canvas);
      this.resize();
    }
  }

  get active() {
    return this.canvas.parentNode === this.frame;
  }

  invalidate() {
    this.dirty = true;
  }

  // Pointer input goes through immediately. Only the much slower background
  // animation is rate limited. A reset changes the camera, never the clock.
  nextFrame(now, dt, moving) {
    if (moving) this.seconds += dt;
    if (!this.dirty && (!moving || now - this.lastDraw < 1000 / (graphics.mobile ? 12 : 20))) return false;
    this.lastDraw = now;
    return true;
  }

  frameStation(hull) {
    this.dirty = false;
    const { azimuth, elevation } = this.pose ?? home;
    const camera = this.camera;
    camera.position.copy(stationEye(azimuth, elevation, camera.aspect));
    camera.rotation.set(-elevation, azimuth, 0, 'YXZ');
    this.samples ??= outline(hull);
    frameHull(camera, this.samples, elevation);
    if (!this.active) {
      this.frame.append(this.canvas);
      this.resize();
    }
    // A separate sky heading keeps Mars behind the right sail without
    // moving the planet as seen from the windows or the photo viewfinder.
    this.skyCamera.copy(camera);
    this.skyCamera.rotation.y -= skyHeading;
    return camera;
  }

  drawStation(renderer, scene) {
    this.target.setSize(this.canvas.width, this.canvas.height);
    const background = scene.background, alpha = renderer.getClearAlpha();
    const target = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(this.target);
      renderer.setClearAlpha(0);
      scene.background = null;
      renderer.render(scene, this.camera);
    } finally {
      scene.background = background;
      renderer.setClearAlpha(alpha);
      renderer.setRenderTarget(target);
    }
  }
}
