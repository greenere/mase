import { t, record, hallText, hallNumber } from '../i18n/locale.js';
// WebXR: thumbstick locomotion, snap turning, controller rays, and an in-world
// curator panel (HTML overlays don't exist inside a headset).
import * as THREE from 'three';
import { canvasTexture, FONT, drawWrapped } from '../world/textures.js';

export class XRRig {
  constructor(renderer, player, scene, museum, findTarget) {
    this.renderer = renderer;
    this.player = player;
    this.scene = scene;
    this.museum = museum;
    this.findTarget = findTarget;
    this.controllers = [];
    this.snapReady = true;
    this.panel = null;
    this.panelFor = null;
    this.onSelectExhibit = null;

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)]);
    for (let i = 0; i < 2; i++) {
      const c = renderer.xr.getController(i);
      const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x7fe6ff, transparent: true, opacity: 0.6 }));
      line.scale.z = 4;
      c.add(line);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), new THREE.MeshBasicMaterial({ color: 0x7fe6ff }));
      c.add(dot);
      c.userData.line = line;
      c.addEventListener('connected', (e) => { c.userData.handedness = e.data.handedness; c.userData.source = e.data; });
      c.addEventListener('disconnected', () => { c.userData.source = null; });
      c.addEventListener('selectstart', () => this.select(c));
      player.rig.add(c);
      this.controllers.push(c);
    }

    renderer.xr.addEventListener('sessionstart', () => {
      player.stand();
      player.xr = true;
      player.camera.position.set(0, 0, 0);
      player.camera.rotation.set(0, 0, 0);
    });
    renderer.xr.addEventListener('sessionend', () => {
      player.stand();
      player.xr = false;
      player.camera.position.set(0, 1.65, 0);
      player.applyLook();
      this.hidePanel();
    });
  }

  rayFrom(c) {
    const o = new THREE.Vector3(), d = new THREE.Vector3(0, 0, -1);
    c.getWorldPosition(o);
    d.applyQuaternion(c.getWorldQuaternion(new THREE.Quaternion()));
    return { o, d };
  }

  select(c) {
    if (this.player.seated) return this.player.stand();
    const { o, d } = this.rayFrom(c);
    const ex = this.findTarget(o, d, 6);
    if (!ex || ex === this.panelFor) { this.hidePanel(); return; }
    if (ex.seat) { this.hidePanel(); this.player.sit(ex); return; }
    if (ex.lift) { this.hidePanel(); this.onLift(ex); return; }
    this.showPanel(ex);
    this.onSelectExhibit?.(ex);
  }

  update(dt) {
    const session = this.renderer.xr.getSession();
    if (!session) return;
    let mx = 0, mz = 0, turn = 0;
    for (const src of session.inputSources) {
      const gp = src.gamepad;
      if (!gp || gp.axes.length < 2) continue;
      const ax = gp.axes.length >= 4 ? gp.axes[2] : gp.axes[0];
      const ay = gp.axes.length >= 4 ? gp.axes[3] : gp.axes[1];
      if (src.handedness === 'right') turn = ax;
      else { mx = ax; mz = -ay; }
    }
    // snap turn with hysteresis
    if (Math.abs(turn) > 0.7 && this.snapReady) {
      this.player.yaw -= Math.sign(turn) * (Math.PI / 6);
      this.player.applyLook();
      this.snapReady = false;
    } else if (Math.abs(turn) < 0.3) this.snapReady = true;

    // move relative to where the head is looking
    const dz = Math.abs(mz) > 0.15 ? mz : 0, dx = Math.abs(mx) > 0.15 ? mx : 0;
    const fwd = new THREE.Vector3();
    this.player.camera.getWorldDirection(fwd);
    const heading = Math.atan2(-fwd.x, -fwd.z);
    this.player.update(dt, { x: dx, z: dz }, false, heading);

    // shorten each ray to whatever it points at
    for (const c of this.controllers) {
      if (!c.userData.line) continue;
      const { o, d } = this.rayFrom(c);
      const ex = this.findTarget(o, d, 6);
      c.userData.line.material.color.set(ex ? 0xffd27f : 0x7fe6ff);
    }
    if (this.panel && this.panelFor) {
      const eye = this.player.eye();
      if (eye.distanceTo(this.panel.getWorldPosition(new THREE.Vector3())) > 4) this.hidePanel();
    }
  }

  showPanel(ex) {
    this.hidePanel();
    const copy = record(ex);
    const tex = canvasTexture(1024, 1280, (g, w, h) => {
      g.fillStyle = 'rgba(16,18,22,0.96)'; g.fillRect(0, 0, w, h);
      g.fillStyle = ex.hall.accent || '#c9a227'; g.fillRect(0, 0, w, 10);
      g.fillStyle = ex.hall.accent || '#c9a227';
      g.font = `500 28px ${FONT.display}`;
      g.fillText(`${ex.hall.num ? hallNumber(ex.hall.roman).toUpperCase() + ' · ' : ''}${hallText(ex.hall).title.toUpperCase()}`, 56, 70);
      g.fillStyle = '#f4efe6';
      g.font = `500 56px ${FONT.display}`;
      let y = drawWrapped(g, copy.title, 56, 150, w - 112, 66);
      g.fillStyle = '#e3b27a';
      g.font = `500 34px ${FONT.display}`;
      g.fillText(copy.date, 56, y + 6, w - 112);
      y += 60;
      g.fillStyle = '#ddd6ca';
      g.font = `29px ${FONT.display}`;
      for (const p of copy.long || [copy.short]) {
        y = drawWrapped(g, p.replace(/^NOTE:\s*/, '').replace(/<[^>]+>/g, ''), 56, y, w - 112, 40) + 18;
        if (y > h - 80) break;
      }
      g.fillStyle = '#7d776d';
      g.font = `22px ${FONT.display}`;
      g.fillText(`${ex.cat} · ${t('pull trigger to close', '扣动扳机关闭')}`, 56, h - 36);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), new THREE.MeshBasicMaterial({
      map: tex, transparent: true, toneMapped: false, depthTest: false, depthWrite: false,
    }));
    m.renderOrder = 100;
    const eye = this.player.eye();
    const fwd = this.player.dir();
    fwd.y = 0; fwd.normalize();
    // Keep the headset pose under the visitor's control and place the text
    // beside the selected piece, on the opposite side of the gaze line.
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const side = right.dot(ex.center.clone().sub(eye)) > 0 ? -1 : 1;
    m.position.copy(eye).addScaledVector(fwd, .85).addScaledVector(right, side * .82);
    m.position.y = eye.y - 0.1;
    m.lookAt(eye.x, m.position.y, eye.z);
    this.scene.add(m);
    ex.hall.labels.visible = false;
    this.panel = m;
    this.panelFor = ex;
  }

  hidePanel() {
    if (!this.panel) return;
    this.panelFor.hall.labels.visible = true;
    this.scene.remove(this.panel);
    this.panel.material.map.dispose();
    this.panel.material.dispose();
    this.panel.geometry.dispose();
    this.panel = null;
    this.panelFor = null;
  }
}
