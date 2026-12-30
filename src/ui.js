import { UPPER, bridgeLift, chapters, routeColor } from './world/decks.js';
// HTML overlays: curator panel, hall banner, prompt and the floor-plan minimap.

const $ = (id) => document.getElementById(id);
const MAP_W = 212, MAP_H = 226;

export class UI {
  constructor(museum) {
    this.museum = museum;
    this.panelOpen = false;
    this.current = null;
    this.widgetCleanup = null;
    this.mapBase = new Map();
    $('panel-close').addEventListener('click', () => this.onClose?.());
    $('try').onclick = () => this.showActivity(true);
    $('story').onclick = () => this.showActivity(false);
    $('prev').onclick = () => this.previous ? this.visit(this.previous, this.tour) : this.showTours();
    $('next').onclick = () => this.next ? this.visit(this.next, this.tour) : this.onClose();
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
        button.textContent = work.title;
        button.onclick = () => this.visit(work);
        item.append(button);
        list.append(item);
      }
    }
    const i = works.indexOf(ex);
    $('p-tour').hidden = !tour;
    if (tour) {
      $('p-tour').querySelector('strong').textContent = 'Tour · ' + tour.title;
      $('p-tour').querySelector('p').textContent = tour.stops[i].note;
    }
    $('neighbors').setAttribute('aria-label', tour ? 'Stops on ' + tour.title : 'Artifacts in this gallery');
    this.previous = tour ? works[i-1] : ex.sign ? works.at(-1) : works.at(i-1);
    this.next = tour ? works[i+1] : works[(i+1) % works.length];
    const label = (id, hint, title) => {
      $(id).title = hint + ' · ' + title;
      $(id).querySelector('small').textContent = hint;
      $(id).querySelector('strong').textContent = title;
    };
    label('prev', this.previous ? 'Previous' : 'Guide', this.previous?.title || 'All tours');
    label('next', tour ? this.next ? 'Next stop' : 'End tour' : i + 1 === works.length ? 'Back to first' : 'Next',
      this.next?.title || 'Return to gallery');
    $('p-index').textContent = ex.sign ? 'Intro' : String(i + 1).padStart(2, '0') + ' / ' + String(works.length).padStart(2, '0');
    $('neighbors').style.setProperty('--progress', (i + 1) / works.length * 100 + '%');
  }

  setPrompt(ex, touch = false) {
    const p = $('prompt'), c = $('crosshair'), tap = $('tap-examine');
    if (ex && !this.panelOpen) {
      const action = ex.seat || ex.lift || ex.view;
      const label = action ? ex.title : 'Examine · ' + ex.title;
      if ($('prompt-text').textContent !== label) {
        tap.textContent = action ? ex.title : 'Examine';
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
    if (this.current) this.current.hall.labels.visible = true;
    ex.hall.labels.visible = false;
    this.current = ex;
    this.panelOpen = true;
    const h = ex.hall;
    this.tour = tour;
    this.setNeighbors(ex);
    const section = ex.sign ? 'Introduction' : ex.chapter?.title || h.title;
    $('p-hall').textContent = h.num ? `Hall ${h.roman} · ${section}` : h.title;
    $('ring-return').hidden = !!tour || !ex.series;
    if (ex.series) {
      this.ringStop = ex;
      $('ring-return').onclick = () => this.visit(this.museum.exhibits.find(item => item.id === 'handover'));
    }
    $('panel').style.setProperty('--hall', ex.accent || h.accent || '#7fe3ff');
    $('p-title').textContent = ex.title;
    $('p-date').textContent = ex.date;
    const onward = $('continue-visit');
    onward.hidden = !!tour || (!ex.seatOption && ex.id !== 'last-line' && ex.id !== 'ticket-for-two');
    onward.textContent = ex.seatOption?.title ?? (ex.id === 'last-line' ? 'Take the lift to Act II' : 'Take the lift to the Glass Bridge');
    // Use the start of the catalogue date for the lead. Keep the reader controls consistent.
    const year = Number(ex.date?.match(/\b(?:18|19|20)\d{2}(?=s?\b)/)?.[0]);
    $('panel').dataset.era = year < 1960 ? 'print' : year < 1985 ? 'terminal' : 'digital';
    $('p-cat').textContent = ex.cat;
    $('p-prov').textContent = ex.provenance || 'Recovered from the Late Silicon strata';
    const body = $('p-body');
    body.innerHTML = '';
    for (const para of ex.long || [ex.short]) {
      const p = document.createElement('p');
      if (para.startsWith('NOTE:')) { p.className = 'note'; p.innerHTML = para.slice(5).trim(); }
      else p.innerHTML = para;
      body.appendChild(p);
    }
    const w = $('p-widget');
    w.innerHTML = '';
    $('p-switch').hidden = !ex.widget;
    $('try').querySelector('span').textContent = ex.action || 'Try it';
    if (ex.widget) this.widgetCleanup = ex.widget(w, ctx, ex) || null;
    $('panel').classList.remove('hidden');
    this.showActivity(!!ex.widget);
    $('p-title').focus({ preventScroll: true });
    this.setPrompt(null);
  }

  closeWidget() {
    if (this.widgetCleanup) { try { this.widgetCleanup(); } catch { /* ignore */ } }
    this.widgetCleanup = null;
  }

  closePanel() {
    this.closeWidget();
    this.current.hall.labels.visible = true;
    this.panelOpen = false;
    this.current = null;
    this.tour = null;
    $('panel').classList.add('hidden');
    $('p-widget').innerHTML = '';
  }

  showHall(h) {
    const b = $('hall-banner');
    if (!h) return;
    $('hb-num').textContent = h.num ? `HALL ${h.roman}` : (h.kicker || '');
    $('hb-title').textContent = h.title;
    $('hb-era').textContent = h.era || '';
    b.style.setProperty('--hall', h.accent);
    b.classList.remove('hidden');
    // restart CSS animation
    b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  }

  // ---- minimap ---------------------------------------------------------------
  // Top-down, north (-z) up: world x in [-46, 46], z in [-46, 52] -> 212 x 226 canvas.
  mapXY(x, z, level) {
    return level ? [106 + x * 4.46, 91 + z * 4.46] : [(x + 46) * 2.3, (z + 46) * 2.3];
  }

  mapPoint(u, v, level) {
    return level ? [(u*MAP_W-106)/4.46, (v*MAP_H-91)/4.46] : [u*MAP_W/2.3-46, v*MAP_H/2.3-46];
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
        g.fillStyle = h.accent; g.font = '600 13px "Avenir Next", Helvetica, Arial, sans-serif';
        g.fillText(h.roman, px, py);
      } else if (h.id !== 'corridor') {
        g.fillStyle = 'rgba(235,245,255,0.8)'; g.font = '9px "Avenir Next", Helvetica, Arial, sans-serif';
        g.fillText((h.short ?? h.title).toUpperCase(), px, py);
      }
    }
    if (level) {
      const upper = this.museum.halls.find(h => h.level);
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
      for (const [i,[x,y]] of [[22,91],[106,10],[190,91],[86,151]].entries()) {
        g.font='bold 10px Menlo, monospace';
        g.fillStyle=chapters[i].color; g.fillText('0'+(i+1),x,y);
      }
      g.font='10px Helvetica, sans-serif';
      g.fillStyle='#c8c8ee'; g.fillText('Glass Walk',159,180);
      g.fillStyle='#ffcf9c'; g.fillText('Mars lounge',66,188);
    }
    const [x,z] = this.mapXY(bridgeLift.x,bridgeLift.z,level);
    g.beginPath();
    g.arc(x,z,level?6:4,0,Math.PI*2);
    g.fillStyle='#132335'; g.fill();
    g.strokeStyle='#85f1ff'; g.lineWidth=1.6; g.stroke();
    this.mapBase.set(level, c);
  }

  drawMap(x, z, yaw, canvas = $('minimap'), y = 0, showPlayer = true) {
    if (canvas === $('minimap') && $('hide-map').checked) return;
    const level = y >= UPPER/2 ? UPPER : 0;
    if (!this.mapBase.has(level)) this.drawMapBase(level);
    const g = canvas.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.scale(canvas.width / MAP_W, canvas.height / MAP_H);
    g.drawImage(this.mapBase.get(level), 0, 0, MAP_W, MAP_H);
    if (canvas === $('floorplan')) {
      const [lx, ly] = this.mapXY(bridgeLift.x,bridgeLift.z,level);
      g.save();
      g.font = 'bold 9px Helvetica, sans-serif';
      g.fillStyle = '#a9f3ff';
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText('Lift', lx + 10, ly);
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
