// Entry point: renderer, lighting, building, player, loop.
import { galleryWarmup } from './world/warmup.js';
import { Passport } from './passport.js';
import { setupAttendance } from './attendance.js';
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { FinishShader, createBloom, Dust } from './world/finish.js';
import { graphics, density, WalkingResolution } from './world/quality.js';
import { stationEnvironment } from './world/environment.js';
import { FloorReflections } from './world/reflect.js';
import { CuratorLight } from './world/curator.js';
import { buildMaterials } from './world/materials.js';
import { FONT, setMaxAnisotropy } from './world/textures.js';
import { PLAN, Museum, buildArchitecture, AURA } from './world/museum.js';
import { Sky } from './world/space.js';
import { rayBox } from './world/geom.js';
import { Player } from './player/player.js';
import { Input } from './player/input.js';
import { XRRig } from './player/xr.js';
import { Guide, destination } from './guide.js';
import { InspectionControls } from './player/inspection-controls.js';
import { UPPER, bridgeLift, marsLounge } from './world/decks.js';
import { PhotoMode } from './photo.js';
import { StationPreview } from './arrival.js';
import { t, tr, labelById, hallText, record, onLanguage } from './i18n/locale.js';
import { setupLanguage } from './i18n/interface.js';
import { UI } from './ui.js';
import * as audio from './audio.js';
import { HALLS, buildHall } from './exhibits/index.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let isTouch = matchMedia('(pointer: coarse)').matches ||
  (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches);

// ---- renderer & scene -------------------------------------------------------------
setupLanguage();
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !graphics.mobile, powerPreference: graphics.mobile ? 'default' : 'high-performance' });
// Keep framebuffers within budget, including when a phone rotates or opens the camera.
const hdr = !graphics.low && (renderer.extensions.has('EXT_color_buffer_float') ||
  renderer.extensions.has('EXT_color_buffer_half_float'));
let state = 'loading';
const DYN = new WalkingResolution();
const pixelRatio = () => (state === 'panel' || state === 'photo' ? 1 : DYN.scale) * density(graphics, innerWidth, innerHeight, devicePixelRatio);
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
if (!hdr) {
  scene.environment = null;
} else if (params.get('env') === 'room') {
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
sun.castShadow = !graphics.low;
sun.shadow.mapSize.setScalar(graphics.mobile ? 1024 : 2048);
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
const useBloom = hdr && params.get('bloom') !== '0';
let composer = null, scenePass = null, finish = null, fxaa = null;
if (useBloom) {
  // The composer allocates half-float buffers at the renderer's pixel ratio.
  // Supplying a physical-pixel size here would apply Retina scaling twice to bloom.
  composer = new EffectComposer(renderer);
  scenePass = new RenderPass(scene, camera);
  composer.addPass(scenePass);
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
reflections.enabled = hdr && !graphics.mobile && params.get('refl') !== '0';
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
const passport = new Passport();
const attendance = setupAttendance();
const ctx = { passport, scene, museum, player, audio, ui, renderer, camera, findTarget };
const warmNearby = galleryWarmup(ctx,graphics,composer?.readBuffer ?? null,
  ()=>state==='playing' && !document.hidden && !renderer.xr.isPresenting);
const guide = new Guide(ctx, travel, dismissGuide, visitView);
const photo = new PhotoMode(ctx, closePhoto);
const preview = new StationPreview(renderer, applySize, hdr);
const inspection = new InspectionControls(ctx, () => state === 'panel');
document.body.classList.toggle('touch', isTouch);

const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

async function build() {
  // Canvas text won't reflow after a font swap. Wait for each weight,
  // even if another weight failed and needs the system fallback.
  if (document.fonts) {
    await Promise.allSettled([400, 500, 600, 700].map(weight =>
      document.fonts.load(`${weight} 32px ${FONT.display}`)));
  }
  const halls = HALLS.map((def) => museum.hall(def));
  buildArchitecture(museum);
  for (let i = 0; i < halls.length; i++) {
    $('loadmsg').textContent = t(`Excavating ${halls[i].title}…`, `正在布展 · ${hallText(halls[i]).title}…`);
    $('loadbar').style.width = `${Math.round(((i + 1) / halls.length) * 100)}%`;
    await nextFrame();
    buildHall(halls[i], ctx);
  }
  if (graphics.mobile) {
    $('loadmsg').textContent = t('Lighting the galleries…', '正在点亮展厅…');
    await nextFrame();
  }
  museum.finalize();
  const collection = () => {
    $('collection').textContent = halls.filter(h => h.num).length + t(' halls', ' 座展厅');
    const count = document.createElement('span');
    count.textContent = museum.exhibits.length + t(' artifacts', ' 件展品');
    $('collection').append(count);
  };
  collection();
  onLanguage(collection);
  CuratorLight.prepare(museum);
  // Compile for the actual render target. The screen and the HDR buffer
  // use different colour spaces and would otherwise need two shader sets.
  if (!graphics.mobile || renderer.extensions.has('KHR_parallel_shader_compile')) {
    renderer.setRenderTarget(composer?.readBuffer ?? null);
    try {
      if (graphics.mobile) {
        const lobby = halls.find(h => h.id === 'lobby');
        await renderer.compileAsync(lobby.group, camera, scene);
      } else {
        renderer.compile(scene, camera);
      }
    } finally {
      renderer.setRenderTarget(null);
    }
  }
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
    // Reject distant wall segments before transforming a ray into local space.
    const dx = origin.x - w.cx, dz = origin.z - w.cz;
    if (dx * dx + dz * dz > (bestD + w.br) ** 2) continue;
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
  if (show) preview.invalidate();
  else {
    preview.leave();
    attendance?.enter();
  }
  $('intro').classList.toggle('hidden', !show);
  $('hud').classList.toggle('hidden', show);
  introText(resume);
}

let bookmark;
let checkpointAt=0;
function remember() {
  if (state!=='playing' || ride || renderer.xr.isPresenting) return;
  const {x,y,z}=player.rig.position;
  const pose=player.seated || {x,z,level:y,yaw:player.yaw,pitch:player.pitch};
  const hall=museum.hallAt(pose.x,pose.z,pose.level);
  if (hall) passport.arrival(hall,pose);
}
window.addEventListener('pagehide',remember);
document.addEventListener('visibilitychange',()=>{ if (document.hidden) remember(); });
guide.onClear=()=>{
  bookmark=null;
  introText(beforeGuide==='paused');
  if (ui.current) ui.bookmark();
};

function introText(resume) {
  $('enter').querySelector('span').textContent = labelById(resume ? 'resume_visit' : 'enter_museum');
  const returning=!resume && bookmark;
  document.querySelector('.poster main .lede').hidden=!!returning;
  $('welcome-back').hidden=!returning;
  if (returning) {
    const name=hallText(bookmark.hall).title;
    $('welcome-back').querySelector('span').textContent=t('Welcome back. Your last visit ended at '+name+'.','欢迎回来。上次你停在了「'+name+'」。');
    $('restart-visit').textContent=t('Start in the Atrium','从中庭开始');
    $('enter').querySelector('span').textContent=t('Continue visit','继续参观');
  }
  $('epoch').textContent = resume ? t('Paused  /  ', '已暂停  /  ') + (lastHall ? hallText(lastHall).title : t('Archive', '档案馆')) : t('Orbital archive  /  2847 CE', '轨道档案馆  /  公元 2847 年');
}

function play(lock = true) {
  audio.initAudio();
  setOverlay(false);
  state = 'playing';
  input.enabled = true;
  if (lock && !isTouch) input.lock();
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur();
}

let returnTo;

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
  $('ride-name').textContent = tr(to ? 'Act II · After the Last Line' : 'Glass Bridge · The Core');
  $('ride-skip').textContent = (input.locked ? 'E · ' : '') + labelById('skip_ride');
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
  remember();
  if (ex.view) return openPhoto(ex.view);
  if (ex.seat) {
    input.suspend();
    if (player.seated) player.stand();
    else if (ex !== standAction) {
      player.sit(ex);
      if (ex.lounge) {
        const note = $('window-note');
        note.textContent = tour?.lounge
          ? t('East Basin, 2847. On Tuesdays the last ferry still waits eleven seconds.',
            '东港，2847 年。每逢周二，末班船依然会多等十一秒。')
          : t('What would you like the next visitor to remember?', '你希望下一位访客记住什么？');
        note.hidden = false;
        $('hud').classList.add('at-window');
        $('walk-hint').hidden = true;
      }
    }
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
  const viewing = arrival || destination(ex.hall, ex, ctx);
  player.vel.set(0, 0);
  syncResolution();
  $('hud').classList.add('hidden');
  passport.read(ex,tour);
  attendance?.inspect(ex);
  ui.openPanel(ex, ctx, tour);
  target = ex;
  inspection.open(ex, viewing);
  if (ex.sound) audio.play(ex.sound);
  ex.onInspect?.(ex, ctx);
  if (!isTouch) input.unlock();
}

function closePanel(lock = true) {
  inspection.close();
  ui.closePanel();
  player.place(returnTo.x, returnTo.z, returnTo.yaw, returnTo.level);
  player.look(0, -(returnTo.pitch || 0));
  target = null;
  play(lock);
  syncResolution();
}

function pause() {
  remember();
  input.suspend();
  state = 'paused';
  setOverlay(true, true);
}

let beforeGuide;
function openGuide() {
  remember();
  if (!['playing', 'paused', 'intro', 'panel'].includes(state) || $('help').open || renderer.xr.isPresenting) return;
  beforeGuide = state;
  if (state === 'panel') inspection.endDrag();
  state = 'guide';
  input.suspend();
  input.unlock();
  guide.open(seenHalls);
}

function dismissGuide() {
  guide.dialog.close();
  state = beforeGuide;
  if (state === 'playing') play();
  else if (state === 'panel') inspection.frame();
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
    inspection.close();
    ui.closePanel();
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
  const frame = ui.panelOpen && !view ? inspection.photoFrame() : null;
  if (ui.panelOpen) inspection.hide();
  remember();
  state = 'photo';
  input.suspend();
  input.unlock();
  $('hud').classList.add('hidden');
  $('walk-hint').hidden = true;
  $('panel').classList.add('hidden');
  camera.clearViewOffset();
  const {x, z} = player.rig.position;
  const room = museum.hallAt(x,z,player.rig.position.y);
  const name = view ? tr(view.name) : ui.current ? record(ui.current).title : room ? hallText(room).title : 'MASE';
  const scale = view ? (innerWidth < innerHeight ? view.portrait : view.zoom) : 1;
  syncResolution();
  const place=view?'view/'+view.id:ui.current?'art/'+ui.current.id:room?'room/'+room.id:null;
  photo.onCapture=()=>passport.photo(place);
  photo.open(name, scale, view?.orbit, frame);
}

function closePhoto() {
  photo.close();
  if (ui.panelOpen) {
    state = 'panel';
    $('panel').classList.remove('hidden');
    inspection.frame();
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
  ui.visitLounge = () => {
    const deck = museum.halls.find(h => h.id === 'ai');
    const tour = ui.tour;
    travel(deck, null, marsLounge);
    openPanel(deck.windowSeat, undefined, tour);
  };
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
    $('snd').textContent = tr(off ? 'Unmute' : 'Mute');
    $('mus').textContent = mus ? t('on', '开') : t('off', '关');
    $('opt-mute').querySelector('span').textContent = tr(off ? 'Sound off' : 'Sound on');
    $('opt-music').querySelector('span').textContent = tr(mus ? 'Music on' : 'Music off');
    for (const id of ['btn-mute', 'opt-mute']) { $(id).classList.toggle('off', off); $(id).setAttribute('aria-pressed', String(off)); }
    for (const id of ['btn-music', 'opt-music']) { $(id).classList.toggle('off', !mus || off); $(id).setAttribute('aria-pressed', String(!mus)); }
    $('opt-mute').setAttribute('aria-label', tr(off ? 'Unmute' : 'Mute'));
    $('opt-music').setAttribute('aria-label', tr(mus ? 'Disable music' : 'Enable music'));
    $('btn-mute').setAttribute('aria-label', tr(off ? 'Unmute' : 'Mute'));
  };
  const toggleMute = () => { audio.toggleMute(); syncSound(); };
  const toggleMusic = () => { audio.toggleMusic(); syncSound(); };
  input.handlers.sound = toggleMute;
  input.handlers.music = toggleMusic;
  for (const [id, fn] of [['btn-mute', toggleMute], ['opt-mute', toggleMute], ['btn-music', toggleMusic], ['opt-music', toggleMusic]]) {
    $(id).addEventListener('click', (e) => { e.stopPropagation(); fn(); e.currentTarget.blur(); });
  }
  const updateLabels = () => {
    syncSound();
    introText(state === 'paused' || (state === 'guide' && beforeGuide === 'paused'));
    $('walk-hint').textContent = isTouch
      ? t('Drag on the left to walk · Drag farther to run · Swipe on the right to look', '左侧拖动行走 · 推远一点就跑 · 右侧滑动转向')
      : t('WASD to walk · Hold Shift to run · Mouse to look · E to examine', 'WASD 移动 · 按住 Shift 跑步 · 鼠标转向 · E 查看');
  };
  updateLabels();
  onLanguage(updateLabels);
  // A phone reporting a desktop pointer or a tablet with a trackpad can
  // still enter the museum by touch. Switch before the Enter click.
  if (!isTouch) {
    const detectTouch = e => {
      if (e.pointerType !== 'touch') return;
      isTouch = true;
      document.body.classList.add('touch');
      input.unlock();
      updateLabels();
      window.removeEventListener('pointerdown', detectTouch, true);
    };
    window.addEventListener('pointerdown', detectTouch, true);
  }
  input.handlers.lockChange = (locked) => {
    if (locked && state !== 'playing') input.unlock();
    if (!locked && state === 'playing' && !isTouch && !renderer.xr.isPresenting) pause();
  };
  ui.onClose = () => closePanel();
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Escape' || e.defaultPrevented || e.isComposing || renderer.xr.isPresenting) return;
    if (state === 'riding') finishRide();
    else if (state === 'panel') closePanel();
    else if (state === 'playing' && !input.locked) pause();
  });
  $('tap-examine').addEventListener('click', () => { if (target) openPanel(target); });
  $('restart-visit').onclick=()=>{ bookmark=null; $('enter').click(); };
  $('enter').addEventListener('click', () => {
    if (state === 'intro') {
      if (bookmark) {
        const {hall,pose}=bookmark;
        player.place(pose.x,pose.z,pose.yaw,hall.level);
        player.look(0,-pose.pitch);
        bookmark=null;
      }
      const hint = $('walk-hint');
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
  // Three supplies the button text asynchronously and changes it on entry.
  const vrLabel = () => {
    const key = btn.textContent.trim();
    if (['ENTER VR', 'EXIT VR', '进入 VR', '退出 VR'].includes(key)) {
      const label = renderer.xr.isPresenting ? t('EXIT VR', '退出 VR') : t('ENTER VR', '进入 VR');
      if (key !== label) btn.textContent = label;
    }
  };
  new MutationObserver(vrLabel).observe(btn, { childList: true });
  onLanguage(vrLabel);
  vrLabel();
  $('vr-slot').appendChild(btn);
  document.body.classList.add('vr');
  renderer.xr.addEventListener('sessionstart', () => { audio.initAudio(); setOverlay(false); state = 'playing'; if (input) input.enabled = true; });
  renderer.xr.addEventListener('sessionend', () => pause());
}

// Hide halls the visitor cannot see into. Walls are opaque, so a hall is only
// visible through its own door: the door must be near and inside the view.
const frustum = new THREE.Frustum(), projView = new THREE.Matrix4();
// Test the horizontal extent of a distant doorway against the sight lines
// through both posts of the Atrium gate. Keep a margin for the frame and VR.
function throughGate(p, box) {
  const dz = p.z - PLAN.ringOut;
  if (dz < .6 || box.max.z >= PLAN.ringOut) return true;
  const width = PLAN.gate.w / 2 + PLAN.gate.t + .2;
  const near = (PLAN.ringOut - box.max.z) / dz;
  const far = (PLAN.ringOut - box.min.z) / dz;
  const l = -width - p.x, r = width - p.x;
  return box.min.x <= width + Math.max(r*near, r*far) &&
    box.max.x >= -width + Math.min(l*near, l*far);
}
function cullHalls(p, cam, here, exterior) {
  const inRoom = here && !here.custom;
  cam.updateMatrixWorld();
  projView.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projView);
  // Ordinary rooms have one opening and no windows. Keep both eyes in VR
  // and the exterior camera independent of the walking camera's frustum.
  const enclosed = inRoom && !renderer.xr.isPresenting && !frustum.intersectsBox(here.doorBox);
  sky.group.visible = !enclosed;
  // The first sunlight pass bakes the silhouette of the whole hull.
  museum.hull.visible = !enclosed || (sun.castShadow && sun.shadow.needsUpdate);
  for (const h of museum.halls) {
    let vis;
    if (enclosed) vis = h === here;
    else if (h.wing) vis = !exterior && p.y > UPPER/2 &&
      (h === here || (h.id === 'web' ? p.z < -5 : p.z < -29) &&
        (renderer.xr.isPresenting || frustum.intersectsBox(h.bounds)));
    else if (h.level) vis = !!ride || p.y > 3 || here?.id === 'finale' || here?.id === 'corridor';
    else if (h === here || h.custom) vis = true;
    // The ten enclosed galleries have opaque roofs. Their hull and tunnel
    // walls live outside these groups and stay visible from the upper deck.
    else if (p.y >= UPPER / 2 || exterior) vis = false;
    else if (here?.id === 'lobby' && !throughGate(p, h.doorBox)) vis = false;
    else if (renderer.xr.isPresenting) vis = h.doorBox.distanceToPoint(p) < 34;
    else vis = h.doorBox.distanceToPoint(p) < 40 && frustum.intersectsBox(h.doorBox);
    h.group.visible = vis;
  }
}

// ---- main loop ------------------------------------------------------------------------
let lastT = performance.now(), elapsed = 0;
const eye = new THREE.Vector3(), look = new THREE.Vector3();

function draw(cam, dt, subject = scene) {
  if (composer && !renderer.xr.isPresenting) {
    scenePass.scene = subject;
    scenePass.camera = cam;
    composer.render(dt);
  } else renderer.render(subject, cam);
}

function drawPreview(now, dt) {
  const moving = state === 'intro' && !player.reduceMotion && !document.hidden && !$('help').open;
  if (!preview.nextFrame(now, dt, moving)) return;
  if (preview.dirty) {
    const cam = preview.frameStation(museum.hull);
    cullHalls(cam.position, cam, null, true);
    AURA.eye.value.copy(cam.position);
    reflections.suspend();
    const dustVisible = dust.points.visible, intensity = curator.light.intensity;
    try {
      sky.group.visible = dust.points.visible = false;
      curator.light.intensity = 0;
      preview.drawStation(renderer, scene);
    } finally {
      sky.group.visible = true;
      dust.points.visible = dustVisible;
      curator.light.intensity = intensity;
    }
    if (!preview.foreground.parent) sky.group.add(preview.foreground);
  }
  // At this scale the surface moves a few pixels a second. Keep the
  // entrance clock independent of time inside the station.
  sky.update(preview.skyCamera.position, preview.seconds * 3.5, true);
  draw(preview.skyCamera, 0, sky.group);
}

function tick() {
  const now = performance.now();
  const frame = (now - lastT) / 1000, dt = Math.min(0.05, frame);
  lastT = now;
  adaptResolution(frame);
  const vr = renderer.xr.isPresenting;

  if (!vr && (state === 'intro' || state === 'paused')) return drawPreview(now, dt);
  if (!vr && state === 'guide') return;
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

  if (!player.seated && !$('window-note').hidden) {
    $('window-note').hidden = true;
    $('hud').classList.remove('at-window');
  }
  if (justArrived && state === 'playing') {
    const p = player.rig.position;
    if (Math.hypot(p.x-bridgeLift.x, p.z-bridgeLift.z)>1.55) justArrived = false;
  }
  if (!vr && state === 'playing') {
    player.eye(eye); player.dir(look);
    target = player.seated ? standAction : findTarget(eye, look);
    ui.setPrompt(target, isTouch);
  } else if (!vr) ui.setPrompt(null);

  // hall arrival banner
  const p = player.rig.position;
  const h = !ride && !photo.orbit && museum.hallAt(p.x, p.z, p.y);
  if (state==='playing' && (now>=checkpointAt || h!==lastHall)) {
    attendance?.hall(h);
    remember();
    checkpointAt=now+2000;
  }
  if (h && h !== lastHall) {
    lastHall = h;
    audio.setZone(h.musicZone);
    if (!(h.quiet && seenHalls.has(h))) {
      if (state !== 'loading') {
        ui.showHall(h);
        if (seenHalls.size > 0 && h.musicZone) audio.play('chime');
      }
      seenHalls.add(h);
    }
  }

  cullHalls(p, camera, h, !!photo.orbit);
  warmNearby(h,p,now);
  player.eye(eye);
  sky.update(eye, t, !!photo.orbit);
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
  else reflections.suspend();
  draw(camera, dt);
  if (!vr && state === 'photo' && photo.pending) photo.capture();
}

// The reader and viewfinder use full resolution even after a slow walk.
function syncResolution() {
  if (renderer.getPixelRatio() !== pixelRatio()) applySize();
}

function applySize() {
  if (renderer.xr.isPresenting) return;
  const width = preview.active ? preview.frame.clientWidth : innerWidth;
  const height = preview.active ? preview.frame.clientHeight : innerHeight;
  const ratio = preview.active ? density(graphics, width, height, devicePixelRatio) : pixelRatio();
  if (ratio !== renderer.getPixelRatio()) {
    renderer.setPixelRatio(ratio);
    composer?.setPixelRatio(ratio);
  }
  renderer.setSize(width, height);
  composer?.setSize(width, height);
  finish?.uniforms.uRes.value.set(canvas.width, canvas.height);
  if (fxaa) fxaa.enabled = renderer.getPixelRatio() < 1.6;
  if (!preview.active) reflections.setSize(canvas.width, canvas.height);
}

window.addEventListener('resize', () => {
  if (renderer.xr.isPresenting) return; // the headset sets its own size
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (state === 'panel') inspection.frame();
  if (state === 'photo' && photo.frame) photo.zoom();
  preview.invalidate();
  applySize();
});

function adaptResolution(frame) {
  if (!renderer.xr.isPresenting && state === 'playing' && params.get('dyn') !== '0' && DYN.sample(frame)) applySize();
}

// ---- boot ---------------------------------------------------------------------------
export const ready = (async () => {
  wireInput();
  await nextFrame();
  await build();
  player.place(museum.spawn.x, museum.spawn.z, museum.spawn.yaw);
  player.onStep = (v) => audio.footstep(v);
  xrRig = new XRRig(renderer, player, scene, museum, findTarget);
  xrRig.onLift = takeLift;
  xrRig.onSelectExhibit = ex => {
    attendance?.inspect(ex);
    if (ex.hall && ex.id) passport.read(ex);
    if (ex.sound) audio.play(ex.sound);
  };
  $('loading').classList.add('hidden');
  $('start-actions').classList.remove('hidden');
  $('station-controls').hidden = false;
  state = 'intro';
  bookmark=passport.resume(museum);
  introText(false);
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
  window.__museum = { museum, player, renderer, scene, sky, openPanel, findTarget };
})();
