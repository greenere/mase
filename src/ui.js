import { labelById, t, tr, onLanguage, hallText, record, workName, hallNumber } from './i18n/locale.js';
import { bindActivity } from './i18n/interface.js';
import { UPPER, bridgeLift, chapters, routeColor } from './world/decks.js';
import { FONT, detailTextures, onLettering } from './world/textures.js';
import { related } from './tours.js';
// HTML overlays: curator panel, hall banner, prompt and the floor-plan minimap.

const $ = (id) => document.getElementById(id);
const MAP_W = 212, MAP_H = 226;

function showDisplay(ex, visible) {
  ex.hall.labels.visible = visible;
  if (ex.caseCover) ex.caseCover.visible = visible;
}

export class UI {
  constructor(museum) {
    this.museum = museum;
    this.panelOpen = false;
    this.current = null;
    this.widgetCleanup = null;
    this.mapBase = new Map();
    onLettering(() => {
      this.mapBase.clear();
      this.mapPose = null;
    });
    onLanguage(() => {
      this.promptTarget = undefined;
      if (this.panelOpen) this.describe(this.current, this.tour);
    });
    $('panel-close').addEventListener('click', () => this.onClose?.());
    $('try').onclick = () => this.showActivity(true);
    $('story').onclick = () => this.showActivity(false);
    $('prev').onclick = () => this.previous ? this.visit(this.previous, this.tour) : this.showTours();
    $('next').onclick = () => {
      if (this.next) this.visit(this.next, this.tour);
      else if (this.tour?.lounge) this.visitLounge();
      else this.onClose();
    };
  }

  showActivity(active) {
    $('try').setAttribute('aria-pressed', String(active));
    $('story').setAttribute('aria-pressed', String(!active));
    $('p-widget').hidden = !active;
    $('p-record').hidden = active;
    $('reading').scrollTop = 0;
  }

  setNeighbors(ex) {
    const tour = this.tour;
    const works = tour ? tour.stops.map(stop => stop.work) : this.museum.exhibits.filter(item => item.hall === ex.hall);
    // A hall introduction doubles as a directory. Only accessioned objects
    // get a catalogue entry and provenance.
    $('p-meta').hidden = !!ex.sign;
    $('hall-contents').hidden = !ex.sign;
    if (ex.sign) {
      const list = $('hall-contents').querySelector('ol');
      list.replaceChildren();
      for (const work of works) {
        const item = document.createElement('li');
        const button = document.createElement('button');
        button.textContent = record(work).title;
        button.onclick = () => this.visit(work);
        item.append(button);
        list.append(item);
      }
    }
    const i = works.indexOf(ex);
    $('p-tour').hidden = !tour;
    if (tour) {
      $('p-tour').querySelector('strong').textContent = t('Tour · ', '路线 · ') + tr(tour.title);
      $('p-tour').querySelector('p').textContent = tr(tour.stops[i].note);
    }
    $('neighbors').setAttribute('aria-label', tour ? t('Stops on ', '导览站点 · ') + tr(tour.title) : labelById('artifacts_in_this_gallery'));
    this.previous = tour ? works[i-1] : ex.sign ? works.at(-1) : works.at(i-1);
    this.next = tour ? works[i+1] : works[(i+1) % works.length];
    const label = (id, hint, title) => {
      hint = tr(hint);
      $(id).title = hint + ' · ' + title;
      $(id).querySelector('small').textContent = hint;
      $(id).querySelector('strong').textContent = title;
    };
    label('prev', this.previous ? 'Previous' : 'Guide', this.previous ? record(this.previous).title : labelById('all_tours'));
    if (tour?.lounge && !this.next) {
      label('next', t('By the window', '窗边'), t('Sit by Mars', '坐看火星'));
    } else {
      label('next', tour ? this.next ? 'Next stop' : 'End tour' : i + 1 === works.length ? 'Back to first' : 'Next',
        this.next ? record(this.next).title : labelById('return_to_gallery'));
    }
    $('p-index').textContent = ex.sign ? labelById('intro') : String(i + 1).padStart(2, '0') + ' / ' + String(works.length).padStart(2, '0');
    $('neighbors').style.setProperty('--progress', (i + 1) / works.length * 100 + '%');
  }

  setPrompt(ex, touch = false) {
    if (this.promptTarget === ex && this.promptTouch === touch) return;
    this.promptTarget = ex;
    this.promptTouch = touch;
    const p = $('prompt'), c = $('crosshair'), tap = $('tap-examine');
    if (ex && !this.panelOpen) {
      const action = ex.seat || ex.lift || ex.view;
      const label = (action ? '' : t('Examine · ', '查看 · ')) + workName(ex);
      if ($('prompt-text').textContent !== label) {
        tap.textContent = action ? workName(ex) : labelById('examine');
        $('prompt-text').textContent = label;
      }
      p.classList.toggle('hidden', touch);
      tap.classList.toggle('hidden', !touch);
      c.classList.add('on');
    } else {
      p.classList.add('hidden');
      tap.classList.add('hidden');
      c.classList.remove('on');
    }
  }

  openPanel(ex, ctx, tour) {
    this.closeWidget();
    if (this.current) showDisplay(this.current, true);
    showDisplay(ex, false);
    this.releaseDetails = detailTextures(ex.model);
    this.current = ex;
    this.passport = ctx.passport;
    $('bookmark').onclick = () => {
      this.passport.toggle(ex.id);
      this.bookmark();
    };
    this.panelOpen = true;
    this.tour = tour;
    this.describe(ex, tour);
    const w = $('p-widget');
    w.replaceChildren();
    $('p-switch').hidden = !ex.widget;
    if (ex.widget) {
      const cleanup = ex.widget(w, ctx, ex);
      const unbind = bindActivity(w);
      this.widgetCleanup = () => { unbind(); cleanup?.(); };
    }
    $('panel').classList.remove('hidden');
    this.showActivity(!!ex.widget && !(tour?.lounge && ['last-review', 'ticket-for-two'].includes(ex.id)));
    $('p-title').focus({ preventScroll: true });
    this.setPrompt(null);
  }

  bookmark() {
    const el=$('bookmark');
    el.hidden=!!this.current.sign;
    const saved=this.passport.saved.has(this.current.id);
    el.setAttribute('aria-pressed', String(saved));
    el.title=saved?t('Remove bookmark','取消收藏'):t('Save to passport','收藏到护照');
    el.setAttribute('aria-label',el.title);
  }

  describe(ex, tour) {
    this.bookmark();
    const h = ex.hall;
    const copy = record(ex);
    this.setNeighbors(ex);
    const section = ex.sign ? labelById('introduction') : tr(ex.chapter?.title) || hallText(h).title;
    $('p-hall').textContent = h.num ? `${hallNumber(h.roman)} · ${section}` : hallText(h).title;
    $('ring-return').hidden = !!tour || !ex.series;
    if (ex.series) {
      this.ringStop = ex;
      $('ring-return').onclick = () => this.visit(this.museum.exhibits.find(item => item.id === 'handover'));
    }
    $('panel').style.setProperty('--hall', ex.accent || h.accent || '#7fe3ff');
    const title = $('p-title');
    const phrases = {
      '「你好，世界」罗塞塔石碑': ['「你好，世界」','罗塞塔石碑'],
      '到这了，到这了 2，到这了？？': ['到这了，','到这了 2，','到这了？？'],
      'Therac-25 放射治疗机': ['Therac-25 ', '放射治疗机'],
    }[copy.title];
    if (phrases) title.replaceChildren(...phrases.map(s => Object.assign(document.createElement('span'), {textContent:s})));
    else title.textContent = copy.title;
    $('p-date').textContent = copy.date;
    const link = $('related-work');
    const clue = !tour && related[ex.id];
    const windowSeat = !tour && ex.id === 'ticket-for-two';
    link.hidden = !clue && !windowSeat;
    if (clue || windowSeat) {
      const work = clue && this.museum.exhibits.find(item => item.id === clue[0]);
      link.querySelector('small').textContent = work
        ? t('Related object · ', '关联馆藏 · ') + work.cat : t('South windows', '南侧舷窗');
      link.querySelector('strong').textContent = work ? record(work).title : labelById('mars_observation_lounge');
      link.querySelector('span').textContent = work ? t(clue[1], clue[2]) : t('We’ve saved you a seat by the window.', '窗边给你留了座。');
      link.onclick = () => work ? this.visit(work) : this.visitLounge();
    }
    const onward = $('continue-visit');
    onward.hidden = !!tour || (!ex.seatOption && ex.id !== 'last-line' && ex.id !== 'ticket-for-two');
    onward.textContent = tr(ex.seatOption?.title ?? (ex.id === 'last-line' ? 'Take the lift to Act II' : 'Take the lift to the Glass Bridge'));
    $('p-cat').textContent = ex.cat;
    $('p-prov').textContent = copy.provenance || t('Recovered from the Late Silicon strata', '出土于硅时代晚期地层');
    const body = $('p-body');
    body.innerHTML = '';
    for (const para of copy.long || [copy.short]) {
      const p = document.createElement('p');
      if (para.startsWith('NOTE:')) { p.className = 'note'; p.innerHTML = para.slice(5).trim(); }
      else p.innerHTML = para;
      body.appendChild(p);
    }
    for (const [name, href] of [ex.source, ...(ex.references ?? [])].filter(Boolean)) {
      const ref = document.createElement('a');
      Object.assign(ref, { href, target:'_blank', rel:'noopener noreferrer',
        textContent:t('Archive · ', '查阅资料 · ') + name });
      body.append(ref);
    }
    $('try').querySelector('span').textContent = tr(ex.action || 'Try it');
  }

  closeWidget() {
    this.releaseDetails?.();
    this.releaseDetails = null;
    if (this.widgetCleanup) { try { this.widgetCleanup(); } catch { /* ignore */ } }
    this.widgetCleanup = null;
  }

  closePanel() {
    this.closeWidget();
    showDisplay(this.current, true);
    this.panelOpen = false;
    this.current = null;
    this.tour = null;
    $('panel').classList.add('hidden');
    $('p-widget').innerHTML = '';
  }

  showHall(h) {
    const b = $('hall-banner');
    if (!h) return;
    const copy = hallText(h);
    $('hb-num').textContent = h.num ? hallNumber(h.roman).toUpperCase() : (copy.kicker || '');
    $('hb-title').textContent = copy.title;
    $('hb-era').textContent = copy.era || '';
    b.style.setProperty('--hall', h.accent);
    b.classList.remove('hidden');
    // restart CSS animation
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  }

  // ---- minimap ---------------------------------------------------------------
  // Top-down, north (-z) up: world x in [-46, 46], z in [-46, 52] -> 212 x 226 canvas.
  mapXY(x, z, level) {
    return level ? [101 + x * 2.68, 147 + z * 2.68] : [(x + 46) * 2.3, (z + 46) * 2.3];
  }

  mapPoint(u, v, level) {
    return level ? [(u*MAP_W-101)/2.68, (v*MAP_H-147)/2.68] : [u*MAP_W/2.3-46, v*MAP_H/2.3-46];
  }

  drawMapBase(level) {
    const k = 3;
    const c = document.createElement('canvas');
    c.width = Math.round(MAP_W * k); c.height = Math.round(MAP_H * k);

    const g = c.getContext('2d');
    g.scale(k, k);

    const path = (pts) => {
      g.beginPath();
      pts.forEach(([x, z], i) => { const [a, b] = this.mapXY(x, z, level); if (i) g.lineTo(a, b); else g.moveTo(a, b); });
      g.closePath();
    };
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const h of this.museum.halls) {
      if (h.level !== level) continue;
      for (const poly of h.polys || []) {
        path(poly);
        g.fillStyle = (h.accent || '#7fe3ff') + (h.custom ? '22' : '40'); g.fill();
        g.strokeStyle = (h.accent || '#7fe3ff') + 'aa'; g.lineWidth = 1; g.stroke();
      }
      if (h.hole) { path(h.hole); g.fillStyle = 'rgba(4,10,18,1)'; g.fill(); g.strokeStyle = (h.accent || '#7fe3ff') + 'aa'; g.stroke(); }
      if (!h.polys?.length) continue;
      const pts = h.polys[0];
      let cx = 0, cz = 0;
      for (const [x, z] of pts) { cx += x; cz += z; }
      const [px, py] = this.mapXY(cx / pts.length, cz / pts.length, level);
      if (h.num) {
        g.fillStyle = h.accent; g.font = `600 13px ${FONT.display}`;
        g.fillText(h.roman, px, py);
      } else if (h.id !== 'corridor') {
        g.fillStyle = 'rgba(235,245,255,0.8)'; g.font = `500 9px ${FONT.display}`;
        const label = (hallText(h).short ?? hallText(h).title).toUpperCase();
        const lines = h.id === 'finale' ? label.split(' ') : [label];
        lines.forEach((line, i) => g.fillText(line, px, py + (i - (lines.length - 1) / 2) * 10));
      }
    }
    if (level) {
      const upper = this.museum.halls.find(h => h.level);
      g.beginPath();
      for (const p of upper.spur) g.lineTo(...this.mapXY(...p,level));
      g.strokeStyle = '#8cceff';
      g.stroke();
      for (let i = 1; i < upper.route.length; i++) {
        g.beginPath();
        g.moveTo(...this.mapXY(...upper.route[i-1], level));
        g.lineTo(...this.mapXY(...upper.route[i], level));
        g.strokeStyle = routeColor(i);
        g.stroke();
      }
      g.beginPath();
      g.moveTo(...this.mapXY(0,bridgeLift.z,level));
      g.lineTo(...this.mapXY(...upper.route[0],level));
      g.strokeStyle = chapters[0].color;
      g.stroke();
      for (const [i,[x,y]] of [[47,147],[75,97],[155,147],[87,181]].entries()) {
        g.font=`700 10px ${FONT.display}`;
        g.fillStyle=chapters[i].color; g.fillText('0'+(i+1),x,y);
      }
      g.font=`500 10px ${FONT.display}`;
      g.fillStyle='#c8c8ee'; g.fillText(labelById('glass_walk'),157,205);
      g.fillStyle='#ffcf9c'; g.fillText(labelById('mars_lounge'),51,205);
    }
    const [x,z] = this.mapXY(bridgeLift.x,bridgeLift.z,level);
    g.beginPath();
    g.arc(x,z,level?6:4,0,Math.PI*2);
    g.fillStyle='#132335'; g.fill();
    g.strokeStyle='#85f1ff'; g.lineWidth=1.6; g.stroke();
    this.mapBase.set(level, c);
  }

  drawMap(x, z, yaw, canvas = $('minimap'), y = 0, showPlayer = true) {
    const level = y >= UPPER/2 ? UPPER : 0;
    if (canvas === $('minimap')) {
      if ($('hide-map').checked || $('hud').classList.contains('at-window')) return;
      const prev = this.mapPose;
      if (prev && prev.level === level && Math.abs(prev.x-x) < .08 &&
          Math.abs(prev.z-z) < .08 && Math.abs(prev.yaw-yaw) < .012) return;
      this.mapPose = { x, z, yaw, level };
    }
    if (!this.mapBase.has(level)) this.drawMapBase(level);
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.scale(canvas.width / MAP_W, canvas.height / MAP_H);
    g.drawImage(this.mapBase.get(level), 0, 0, MAP_W, MAP_H);
    if (canvas === $('floorplan')) {
      const [lx, ly] = this.mapXY(bridgeLift.x,bridgeLift.z,level);
      g.save();
      g.font = `700 9px ${FONT.display}`;
      g.fillStyle = '#a9f3ff';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(labelById('lift_2'), lx + 10, ly);
      g.restore();
      for (const ex of this.museum.exhibits) {
        if (ex.hall.level !== level) continue;
        const [a, b] = this.mapXY(ex.center.x, ex.center.z, level);
        g.fillStyle = '#ffffff85';
        g.fillRect(a - 1, b - 1, 2, 2);
      }
    }
    if (!showPlayer) return;
    const [px, py] = this.mapXY(x, z, level);
    g.save();
    g.translate(px, py);
    g.rotate(-yaw);
    g.fillStyle = '#8fe8ff';
    g.shadowColor = '#8fe8ff'; g.shadowBlur = 6;
    g.beginPath(); g.moveTo(0, -7); g.lineTo(4.5, 5); g.lineTo(0, 2.5); g.lineTo(-4.5, 5); g.closePath(); g.fill();
    g.restore();
  }
}
