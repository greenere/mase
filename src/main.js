// Entry point: renderer, lighting, building, player, loop.
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { FinishShader, createBloom, Dust } from './world/finish.js';
import { stationEnvironment } from './world/environment.js';
import { FloorReflections } from './world/reflect.js';
import { CuratorLight } from './world/curator.js';
import { buildMaterials } from './world/materials.js';
import { setMaxAnisotropy } from './world/textures.js';
import { Museum, buildArchitecture, AURA } from './world/museum.js';
import { Sky } from './world/space.js';
import { rayBox } from './world/geom.js';
import { Player, EYE_HEIGHT } from './player/player.js';
import { Input } from './player/input.js';
import { XRRig } from './player/xr.js';
import { Guide, destination } from './guide.js';
import { frameSubject } from './inspection.js';
import { UPPER, bridgeLift } from './world/decks.js';
import { PhotoMode } from './photo.js';
import { UI } from './ui.js';
import * as audio from './audio.js';
import { HALLS, buildHall } from './exhibits/index.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const isTouch = matchMedia('(hover: none)').matches && 'ontouchstart' in window;

// ---- renderer & scene -------------------------------------------------------------
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
// Render at the display's full sharpness, within a budget of about seven million pixels.
// Browser zoom changes devicePixelRatio, so it is read again on every resize.
// Dynamic resolution scales that down when frames run slow (see adaptResolution).
let state = 'loading';
const DYN = { scale: 1, ceiling: 1, sum: 0, n: 0, good: 0 };
const pixelRatio = () => (state === 'panel' || state === 'photo' ? 1 : DYN.scale) * Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(7.5e6 / (window.innerWidth * window.innerHeight)));
renderer.setPixelRatio(pixelRatio());
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.85;
renderer.xr.enabled = true;
renderer.xr.setReferenceSpaceType('local-floor');
setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);

// reflections: the station's own lit interior (environment.js); ?env=room for the old studio
if (params.get('env') === 'room') {
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.38;
} else {
  scene.environment = stationEnvironment(renderer);
  scene.environmentIntensity = Number(params.get('envk')) || 1.6;
}

scene.add(new THREE.HemisphereLight(0xfff8ed, 0x8693a8, 1.26));
const sun = new THREE.DirectionalLight(0xffefda, 1.15);
sun.position.set(62, 120, 36);
// One static sunlight map for the exterior. Only the moving curator lamp
// needs to redraw the exhibits' shadows on subsequent frames.
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-72,right:72,top:52,bottom:-52,near:42,far:240});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = .047;
sun.shadow.bias = -.00016;
sun.shadow.autoUpdate = false;
sun.shadow.needsUpdate = true;
scene.add(sun);

const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.05, 240);

// What is outside the windows
const sky = new Sky(renderer);
scene.add(sky.group);

// Post-processing on flat screens (WebXR renders straight to the headset, without it):
// bloom, tone mapping, edge smoothing, then the camera finish. The HDR targets are not
// multisampled: the composer gives every pass one, and resolving them all costs more than
// the rest of the frame. FXAA smooths edges instead, below Retina density only.
const useBloom = params.get('bloom') !== '0';
let composer = null, finish = null, fxaa = null;
if (useBloom) {
  const pr = renderer.getPixelRatio();
  const rt = new THREE.WebGLRenderTarget(window.innerWidth * pr, window.innerHeight * pr, { type: THREE.HalfFloatType });
  composer = new EffectComposer(renderer, rt);
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(createBloom(window.innerWidth, window.innerHeight));
  composer.addPass(new OutputPass());
  fxaa = new FXAAPass();
  composer.addPass(fxaa);
  finish = new ShaderPass(FinishShader);
  finish.uniforms.uRes.value.set(canvas.width, canvas.height);
  composer.addPass(finish);
  fxaa.enabled = renderer.getPixelRatio() < 1.6;
}

// Polished decks mirror the light strips (flat screens only; ?refl=0 turns it off)
const reflections = new FloorReflections(renderer, scene);
reflections.enabled = params.get('refl') !== '0';
reflections.setSize(canvas.width, canvas.height);

// A soft spotlight, with a real shadow, that fades up on the exhibit you approach
const curator = new CuratorLight(scene, renderer);

// Dust in the air around the visitor
const dust = new Dust();
scene.add(dust.points);

// ---- museum ---------------------------------------------------------------------
buildMaterials();
const museum = new Museum(scene);
const player = new Player(camera, museum);
scene.add(player.rig);
const ui = new UI(museum);
const ctx = { scene, museum, player, audio, ui, renderer, camera, findTarget };
const guide = new Guide(ctx, travel, dismissGuide, visitView);
const photo = new PhotoMode(ctx, closePhoto);
document.body.classList.toggle('touch', isTouch);

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

async function build() {
  // Canvas placards are painted only once. Load the same face used on the entrance first.
  try { await document.fonts.load('500 32px "Chakra Petch"'); }
  catch { /* offline visitors can still use the system fallback */ }
  const halls = HALLS.map((def) => museum.hall(def));
  buildArchitecture(museum);
  for (let i = 0; i < halls.length; i++) {
    $('loadmsg').textContent = `Excavating ${halls[i].title}…`;
    $('loadbar').style.width = `${Math.round(((i + 1) / halls.length) * 100)}%`;
    await nextFrame();
    buildHall(halls[i], ctx);
  }
  museum.finalize();
  $('collection').textContent = halls.filter(h => h.num).length + ' halls';
  const count = document.createElement('span');
  count.textContent = museum.exhibits.length + ' artifacts';
  $('collection').append(count);
  CuratorLight.prepare(museum);
  // pre-compile shaders so the first steps don't stutter
  renderer.compile(scene, camera);
}

// ---- inspection raycast -------------------------------------------------------------
function findTarget(origin, dir, maxDist = 6) {
  let best = null, bestD = Infinity;
  for (const ex of museum.targets) {
    if (!ex.hit || ex.center.distanceToSquared(origin) > 196) continue;
    for (const b of [ex.hit, ex.hitPlacard]) {
      if (!b) continue;
      let d = rayBox(b, origin, dir, ex.reach || maxDist);
      if (d < 0) continue;
      if (d === 0) d = maxDist * 0.95; // standing inside the box
      if (d < bestD) { bestD = d; best = ex; }
    }
  }
  const display = museum.orbitDisplay;
  if (display && !renderer.xr.isPresenting) {
    const d = rayBox(display.hit, origin, dir, maxDist);
    if (d >= 0 && d < bestD) { best = display; bestD = d; }
  }
  for (const port of museum.lifts) {
    // Walk straight through both landings. Look back or down to call the
    // platform again after arriving, without covering the view with a prompt.
    const d = rayBox(port.hit, origin, dir, Math.min(maxDist, 3.3));
    if (d < 0 || d >= bestD || (justArrived && d === 0 && dir.z < .2 && dir.y > -.45)) continue;
    best = port;
    bestD = d;
  }
  for (const seat of museum.seats) {
    if (Math.abs(origin.y-seat.level) > 3) continue;
    const d = rayBox(seat.hit, origin, dir, Math.min(maxDist, 4.4));
    // A stool or desk chair sits inside its host's much larger hit box.
    if (d < 0 || (d >= bestD && best !== seat.host)) continue;
    best = seat;
    bestD = d;
  }
  if (!best) return null;
  for (const w of museum.occluders) {
    if (w === best.hit) continue;
    const d = rayBox(w, origin, dir, bestD);
    if (d >= 0 && d < bestD) return null;
  }
  return best;
}

// ---- state machine ---------------------------------------------------------------
let target = null;
let input = null;
let xrRig = null;
let lastHall = null;
const seenHalls = new Set();

function setOverlay(show, resume = false) {
  $('intro').classList.toggle('hidden', !show);
  $('hud').classList.toggle('hidden', show);
  $('enter').querySelector('span').textContent = resume ? 'Resume visit' : 'Enter museum';
  $('epoch').textContent = resume ? 'Paused  /  ' + (lastHall?.title || 'Archive') : 'Orbital archive  /  2847 CE';
}

function play(lock = true) {
  audio.initAudio();
  setOverlay(false);
  state = 'playing';
  input.enabled = true;
  if (lock && !isTouch) input.lock();
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
}

let returnTo, viewing;
const pan = new THREE.Vector2();
// Fine steps for objects and larger ones for text on long scrolls and friezes.
const levels = [.5, .75, 1, 1.25, 1.5, 2, 3, 4, 6, 8, 12, 16, 24];
let zoom = 1;
function changeZoom(direction) {
  const previous = zoom;
  zoom = direction ? levels[levels.indexOf(zoom) + direction] ?? zoom : 1;
  pan.multiplyScalar(zoom / previous);
  if (zoom <= 1) pan.set(0, 0);
  $('reset').textContent = Math.round(zoom * 100) + '%';
  $('in').disabled = zoom === levels.at(-1);
  $('out').disabled = zoom === levels[0];
  frameArtifact();
}
function frameArtifact() {
  // Photo mode may have turned the camera away from the original subject.
  player.yaw = viewing.yaw;
  // Keep vertical lines parallel on boards. The off-axis projection below
  // centres even the highest wall panels without tilting their text.
  player.pitch = ui.current.wall && !ui.current.detail ? 0 : viewing.pitch || 0;
  player.applyLook();
  frameSubject(ui.current, camera, $('panel').getBoundingClientRect(), $('lens').getBoundingClientRect(), zoom, pan);
  canvas.classList.toggle('pannable', zoom > 1);
}

let ride, justArrived = false;
function takeLift(port) {
  if (state !== 'playing') return;
  const { x, z, yaw } = bridgeLift;
  const to = port.level ? 0 : UPPER;
  ride = { port, to, start: performance.now() };
  state = 'riding';
  target = null;
  input.suspend();
  player.vel.set(0, 0);
  player.place(x, z, yaw, port.level);
  $('walk-hint').hidden = true;
  $('hud').classList.add('hidden');
  if (renderer.xr.isPresenting || player.reduceMotion) return finishRide();
  port.cab.position.set(x, port.level, z);
  $('ride').style.setProperty('--lift', port.color);
  $('ride-name').textContent = to ? 'Act II · After the Last Line' : 'Glass Bridge · The Core';
  $('ride-skip').textContent = input.locked ? 'E · Skip ride' : 'Skip ride';
  $('ride').hidden = false;
  audio.play('chime');
}

function finishRide() {
  if (!ride) return;
  const { port, to } = ride;
  const { x, z, yaw } = bridgeLift;
  port.cab.position.set(x, UPPER, z);
  $('ride').hidden = true;
  player.place(x, z, yaw, to);
  justArrived = true;
  ride = null;
  play(false);
}

const standAction = { seat: true, title: 'Stand up' };

function openPanel(ex, arrival, tour) {
  if (!ex) return;
  if (ex.view) return openPhoto(ex.view);
  if (ex.seat) {
    input.suspend();
    if (player.seated) player.stand();
    else if (ex !== standAction) player.sit(ex);
    target = null;
    input.enabled = true;
    return;
  }
  player.stand();
  if (ex.lift) return takeLift(ex);
  state = 'panel';
  input.suspend();
  const { x, z } = player.rig.position;
  returnTo = arrival ? { ...arrival, level: ex.hall.level } :
    { x, z, level: player.rig.position.y, yaw: player.yaw, pitch: player.pitch };
  viewing = arrival || destination(ex.hall, ex, ctx);
  player.vel.set(0, 0);
  player.place(viewing.x, viewing.z, viewing.yaw, ex.hall.level);
  camera.position.y = EYE_HEIGHT;
  syncResolution();
  $('hud').classList.add('hidden');
  ui.openPanel(ex, ctx, tour);
  target = ex;
  $('lens').hidden = false;
  changeZoom(0);
  if (ex.sound) audio.play(ex.sound);
  ex.onInspect?.(ex, ctx);
  if (!isTouch) input.unlock();
}

function closePanel(lock = true) {
  $('lens').hidden = true;
  ui.closePanel();
  player.place(returnTo.x, returnTo.z, returnTo.yaw, returnTo.level);
  player.look(0, -(returnTo.pitch || 0));
  target = null;
  canvas.classList.remove('pannable');
  camera.zoom = 1;
  camera.clearViewOffset();
  play(lock);
  syncResolution();
}

function pause() {
  input.suspend();
  state = 'paused';
  setOverlay(true, true);
}

let beforeGuide;
function openGuide() {
  if (!['playing', 'paused', 'intro', 'panel'].includes(state) || $('help').open || renderer.xr.isPresenting) return;
  beforeGuide = state;
  state = 'guide';
  input.suspend();
  input.unlock();
  guide.open(seenHalls);
}

function dismissGuide() {
  guide.dialog.close();
  state = beforeGuide;
  if (state === 'playing') play();
  else if (state === 'panel') frameArtifact();
}

function visitView(h, view) {
  if (view.orbit) {
    guide.dialog.close();
    state = beforeGuide;
    if (state === 'paused' || state === 'intro') play(false);
    return openPhoto(view);
  }
  const p = h.toWorld(view.x, view.z);
  travel(h, null, { x: p.x, z: p.z, yaw: h.group.rotation.y + view.yaw, pitch: view.pitch }, { view });
}

function travel(h, ex, p = destination(h, ex, ctx), { view, tour } = {}) {
  player.stand();
  if (guide.dialog.open) guide.dialog.close();
  if (ui.panelOpen) {
    $('lens').hidden = true;
    ui.closePanel();
    canvas.classList.remove('pannable');
    camera.zoom = 1;
    camera.clearViewOffset();
  }
  player.vel.set(0, 0);
  player.place(p.x, p.z, p.yaw, h.level);
  player.look(0, -(p.pitch || 0));
  target = null;
  play(!ex && !view);
  if (!ex && !view) syncResolution();
  if (ex) openPanel(ex, p, tour);
  if (view) openPhoto(view);
}

function openPhoto(view) {
  if (!['playing', 'panel'].includes(state) || renderer.xr.isPresenting) return;
  state = 'photo';
  canvas.classList.remove('pannable');
  input.suspend();
  input.unlock();
  $('hud').classList.add('hidden');
  $('walk-hint').hidden = true;
  $('panel').classList.add('hidden');
  $('lens').hidden = true;
  camera.clearViewOffset();
  const {x, z} = player.rig.position;
  const name = view?.name || ui.current?.title || museum.hallAt(x,z,player.rig.position.y)?.title || 'MASE';
  if (ui.panelOpen) {
    player.pitch = viewing.pitch || 0;
    player.applyLook();
  }
  const scale = view ? (innerWidth < innerHeight ? view.portrait : view.zoom) : camera.zoom;
  syncResolution();
  photo.open(name, scale, view?.orbit);
}

function closePhoto() {
  photo.close();
  if (ui.panelOpen) {
    state = 'panel';
    $('panel').classList.remove('hidden');
    $('lens').hidden = false;
    frameArtifact();
    $('artifact-camera').focus({ preventScroll: true });
  } else play();
  syncResolution();
}

function wireInput() {
  input = new Input(canvas, player);
  $('ride-skip').onclick = finishRide;
  // With pointer lock, the skip button cannot receive the click. Handle
  // it before the usual mousedown listener can open the next exhibit.
  canvas.addEventListener('mousedown', e => {
    if (ride && input.locked && e.button === 0) {
      e.stopImmediatePropagation();
      finishRide();
    }
  }, true);
  $('continue-visit').onclick = () => {
    if (state !== 'panel') return;
    if (ui.current.seatOption) {
      const seat = ui.current.seatOption;
      closePanel();
      openPanel(seat);
    } else if (ui.current.id === 'last-line') {
      closePanel(false);
      takeLift(museum.lifts.find(p => !p.level));
    } else if (ui.current.id === 'ticket-for-two') {
      closePanel(false);
      takeLift(museum.lifts.find(p => p.level === UPPER));
    }
  };
  input.handlers.inspect = () => {
    if (state === 'riding') return finishRide();
    if (state === 'panel') closePanel();
    else if (state === 'playing' && target) openPanel(target);
  };
  input.handlers.tap = () => { if (state === 'playing' && target) openPanel(target); };
  input.handlers.map = () => state === 'guide' ? dismissGuide() : openGuide();
  ui.visit = (ex, tour) => travel(ex.hall, ex, undefined, { tour });
  ui.showTours = openGuide;
  $('p-guide').onclick = $('map-open').onclick = $('browse').onclick = openGuide;
  $('pause').onclick = pause;
  $('camera-open').onclick = $('artifact-camera').onclick = () => openPhoto();
  window.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
    if (state === 'photo') {
      if (!e.repeat && (e.code === 'KeyP' || e.code === 'Escape')) {
        e.preventDefault();
        closePhoto();
      } else photo.key(e);
    } else if (e.code === 'KeyP' && !e.repeat && !e.target.closest?.('input, textarea, .term')) openPhoto();
  });
  $('help-open').onclick = () => $('help').showModal();
  $('help').querySelector('.close').onclick = () => $('help').close();
  $('hide-map').onchange = e => document.body.classList.toggle('no-map', e.target.checked);
  const motion = $('motion');
  motion.checked = matchMedia('(prefers-reduced-motion: reduce)').matches;
  motion.onchange = () => {
    player.reduceMotion = motion.checked;
    dust.points.visible = !motion.checked;
    document.body.classList.toggle('reduce', motion.checked);
  };
  motion.onchange();
  // mute (N, the speaker button, or the chip on the title card) and music (B, the note)
  const syncSound = () => {
    const off = audio.isMuted(), mus = audio.musicEnabled();
    $('snd').textContent = off ? 'Unmute' : 'Mute';
    $('mus').textContent = mus ? 'on' : 'off';
    $('opt-mute').querySelector('span').textContent = off ? 'Sound off' : 'Sound on';
    $('opt-music').querySelector('span').textContent = mus ? 'Music on' : 'Music off';
    for (const id of ['btn-mute', 'opt-mute']) { $(id).classList.toggle('off', off); $(id).setAttribute('aria-pressed', String(off)); }
    for (const id of ['btn-music', 'opt-music']) { $(id).classList.toggle('off', !mus || off); $(id).setAttribute('aria-pressed', String(!mus)); }
    $('opt-mute').setAttribute('aria-label', off ? 'Unmute' : 'Mute');
    $('opt-music').setAttribute('aria-label', mus ? 'Disable music' : 'Enable music');
    $('btn-mute').setAttribute('aria-label', off ? 'Unmute' : 'Mute');
  };
  const toggleMute = () => { audio.toggleMute(); syncSound(); };
  const toggleMusic = () => { audio.toggleMusic(); syncSound(); };
  input.handlers.sound = toggleMute;
  input.handlers.music = toggleMusic;
  for (const [id, fn] of [['btn-mute', toggleMute], ['opt-mute', toggleMute], ['btn-music', toggleMusic], ['opt-music', toggleMusic]]) {
    $(id).addEventListener('click', (e) => { e.stopPropagation(); fn(); e.currentTarget.blur(); });
  }
  syncSound();
  input.handlers.lockChange = (locked) => {
    if (locked && state !== 'playing') input.unlock();
    if (!locked && state === 'playing' && !isTouch && !renderer.xr.isPresenting) pause();
  };
  ui.onClose = () => closePanel();
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || e.defaultPrevented || renderer.xr.isPresenting) return;
    if (state === 'riding') finishRide();
    else if (state === 'panel') closePanel();
    else if (state === 'playing' && !input.locked) pause();
  });
  $('tap-examine').addEventListener('click', () => { if (target) openPanel(target); });
  $('in').onclick = () => changeZoom(1);
  $('out').onclick = () => changeZoom(-1);
  $('reset').onclick = () => changeZoom(0);
  // Pan inside a magnified image without moving the visitor or aiming the
  // camera past the edge of the piece. A form or terminal keeps its own keys.
  let drag;
  canvas.addEventListener('pointerdown', e => {
    if (state !== 'panel' || zoom <= 1 || !e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', e => {
    if (state !== 'panel' || drag?.id !== e.pointerId) return;
    pan.x += drag.x - e.clientX;
    pan.y += drag.y - e.clientY;
    drag.x = e.clientX;
    drag.y = e.clientY;
    frameArtifact();
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  window.addEventListener('keydown', e => {
    if (state !== 'panel' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey ||
        e.target.closest?.('input, select, textarea, .term, [contenteditable]')) return;
    if (['+', '=', '-', '0'].includes(e.key)) {
      e.preventDefault();
      changeZoom(e.key === '0' ? 0 : e.key === '-' ? -1 : 1);
    } else if (zoom > 1 && e.key.startsWith('Arrow') && (e.target === $('p-title') || !e.target.closest?.('#reading'))) {
      e.preventDefault();
      pan.x += 42 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft'));
      pan.y += 42 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'));
      frameArtifact();
    }
  });
  $('enter').addEventListener('click', () => {
    if (state === 'intro') {
      const hint = $('walk-hint');
      hint.textContent = isTouch ? 'Left thumb to walk · Right thumb to look' : 'WASD to walk · Mouse to look · E to examine';
      hint.hidden = false;
      setTimeout(() => { hint.hidden = true; }, 7000);
    }
    play();
  });
}

async function setupVR() {
  if (!navigator.xr) return;
  let ok = false;
  try { ok = await navigator.xr.isSessionSupported('immersive-vr'); } catch { ok = false; }
  if (!ok) return;
  const btn = VRButton.createButton(renderer, { optionalFeatures: ['local-floor', 'bounded-floor'] });
  $('vr-slot').appendChild(btn);
  document.body.classList.add('vr');
  renderer.xr.addEventListener('sessionstart', () => { audio.initAudio(); setOverlay(false); state = 'playing'; if (input) input.enabled = true; });
  renderer.xr.addEventListener('sessionend', () => pause());
}

// Hide halls the visitor cannot see into. Walls are opaque, so a hall is only
// visible through its own door: the door must be near and inside the view.
const frustum = new THREE.Frustum(), projView = new THREE.Matrix4();
function cullHalls(p, cam) {
  const here = museum.hallAt(p.x, p.z, p.y);
  const inRoom = here && !here.custom;
  cam.updateMatrixWorld();
  projView.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projView);
  const ownDoorSeen = !inRoom || frustum.intersectsBox(here.doorBox);
  for (const h of museum.halls) {
    let vis;
    if (h.level) vis = p.y > 3 || here?.id === 'finale' || here?.id === 'lobby' || here?.id === 'corridor';
    else if (h === here || h.custom) vis = true;
    else if (renderer.xr.isPresenting) vis = h.doorBox.distanceToPoint(p) < 34;
    else vis = ownDoorSeen && h.doorBox.distanceToPoint(p) < 40 && frustum.intersectsBox(h.doorBox);
    h.group.visible = vis;
  }
}

// ---- main loop ------------------------------------------------------------------------
let lastT = performance.now(), elapsed = 0;
const eye = new THREE.Vector3(), look = new THREE.Vector3();

function tick() {
  const now = performance.now();
  const frame = (now - lastT) / 1000, dt = Math.min(0.05, frame);
  lastT = now;
  adaptResolution(frame);
  const vr = renderer.xr.isPresenting;

  if (!vr && (state === 'intro' || state === 'paused' || (state === 'guide' && beforeGuide !== 'playing'))) return;
  if (state === 'photo' && photo.url) return;
  // Freeze ambient animation without stopping input, inspection or the lift.
  const motionDt = player.reduceMotion ? 0 : dt;
  elapsed += motionDt;
  const t = elapsed;
  if (ride) {
    const k = Math.min(1, (now - ride.start) / 4100);
    const y = THREE.MathUtils.lerp(ride.port.level, ride.to, k*k*(3 - 2*k));
    const { x, z, yaw } = bridgeLift;
    ride.port.cab.position.set(x, y, z);
    player.place(x, z, yaw, y);
    $('ride').style.setProperty('--travel', Math.abs(y - ride.port.level) / UPPER);
    if (k === 1) finishRide();
  }
  if (vr) xrRig.update(dt);
  else if (state === 'playing') {
    const a = input.axes();
    player.update(dt, a, a.run);
  }

  if (justArrived && state === 'playing') {
    const p = player.rig.position;
    if (Math.hypot(p.x-bridgeLift.x, p.z-bridgeLift.z)>1.55) justArrived = false;
  }
  if (!vr && state === 'playing') {
    player.eye(eye); player.dir(look);
    target = player.seated ? standAction : findTarget(eye, look);
    if (target && !$('walk-hint').hidden) $('walk-hint').hidden = true;
    ui.setPrompt(target, isTouch);
  } else if (!vr) ui.setPrompt(null);

  // hall arrival banner
  const p = player.rig.position;
  const h = !ride && !photo.orbit && museum.hallAt(p.x, p.z, p.y);
  if (h && h !== lastHall) {
    lastHall = h;
    audio.setZone(h.id);
    if (!(h.quiet && seenHalls.has(h))) {
      if (state !== 'loading') { ui.showHall(h); if (seenHalls.size > 0) audio.play('chime'); }
      seenHalls.add(h);
    }
  }

  cullHalls(p, camera);
  player.eye(eye);
  sky.update(eye, t);
  AURA.eye.value.copy(eye);
  dust.update(eye, t, camera, canvas.height);
  curator.update(dt, eye, museum, target);
  if (finish) finish.uniforms.uTime.value = t;

  for (const ex of museum.updaters) {
    if (ex.always || (ex.hall?.group.visible !== false && ex.center?.distanceToSquared(p) < 900)) {
      ex.update(t, motionDt, ex, ctx);
    }
  }
  if (state === 'playing' && !vr) ui.drawMap(p.x, p.z, player.yaw, undefined, p.y);
  if (!vr && !photo.orbit && p.y < UPPER) reflections.render(camera, 1);
  if (composer && !vr) composer.render(dt);
  else renderer.render(scene, camera);
  if (!vr && state === 'photo' && photo.pending) photo.capture();
}

// The reader and viewfinder use full resolution even after a slow walk.
function syncResolution() {
  if (renderer.getPixelRatio() !== pixelRatio()) applySize();
}

function applySize() {
  renderer.setPixelRatio(pixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer?.setPixelRatio(renderer.getPixelRatio());
  composer?.setSize(window.innerWidth, window.innerHeight);
  finish?.uniforms.uRes.value.set(canvas.width, canvas.height);
  if (fxaa) fxaa.enabled = renderer.getPixelRatio() < 1.6;
  reflections.setSize(canvas.width, canvas.height);
}

window.addEventListener('resize', () => {
  if (renderer.xr.isPresenting) return; // the headset sets its own size
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (state === 'panel') frameArtifact();
  applySize();
});

// Dynamic resolution: when frames run slow, render fewer pixels (down to 60% of the
// display's density), so motion stays smooth and only the picture softens. It climbs back
// when there is headroom, but never to a level that has already proved too slow.
function adaptResolution(frame) {
  if (renderer.xr.isPresenting || state !== 'playing' || frame > 0.25 || params.get('dyn') === '0') return;
  DYN.sum += frame; DYN.n++;
  if (DYN.sum < 1.5) return;
  const avg = DYN.sum / DYN.n;
  DYN.sum = 0; DYN.n = 0;
  let next = DYN.scale;
  if (avg > 1 / 45) {
    DYN.ceiling = Math.min(DYN.ceiling, DYN.scale * 0.97);
    next = Math.max(0.6, DYN.scale * 0.85);
    DYN.good = 0;
  } else if (avg < 1 / 56 && ++DYN.good >= 3) {
    next = Math.min(DYN.ceiling, DYN.scale * 1.1);
    DYN.good = 0;
  }
  if (Math.abs(next - DYN.scale) > 0.02) { DYN.scale = next; applySize(); }
}

// ---- boot ---------------------------------------------------------------------------
(async () => {
  wireInput();
  await nextFrame();
  await build();
  player.place(museum.spawn.x, museum.spawn.z, museum.spawn.yaw);
  player.onStep = (v) => audio.footstep(v);
  xrRig = new XRRig(renderer, player, scene, museum, findTarget);
  xrRig.onLift = takeLift;
  xrRig.onSelectExhibit = (ex) => { if (ex.sound) audio.play(ex.sound); };
  $('loading').classList.add('hidden');
  $('start-actions').classList.remove('hidden');
  state = 'intro';
  setupVR();
  // ?at=x,z,yaw  jumps straight in (handy for screenshots and sharing a spot)
  if (params.has('at')) {
    const [x, z, yaw = 0] = params.get('at').split(',').map(Number);
    player.place(x, z, yaw, params.get('deck') === 'upper' ? UPPER : 0);
    if (params.has('pitch')) player.look(0, -Number(params.get('pitch')));
    setOverlay(false);
    state = 'playing';
    input.enabled = true;
  }
  renderer.setAnimationLoop(tick);
  window.__museum = { museum, player, renderer, scene, openPanel, findTarget };
})();
