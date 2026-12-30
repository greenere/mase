import { stamped, tally } from './shift.js';
import { UPPER, chapters, bridgeLift, glassWalk, marsLounge } from './world/decks.js';
import { buildTours } from './tours.js';
import { views } from './photo.js';
import { viewingSpot } from './inspection.js';

const $ = id => document.getElementById(id);

export function destination(h, ex, ctx) {
  if (ex) {
    const spot = viewingSpot(ex, ctx);
    if (spot) return spot;
  }
  const { museum } = ctx;
  if (h.id === 'lobby') return museum.spawn;
  if (h.id === 'ai') return { x: 0, z: 5.05, yaw: 0, pitch: .23 };
  if (h.id === 'corridor') return { x: 0, z: 24.5, yaw: 1.45 };
  const p = h.toWorld(0, h.id === 'finale' ? 7.7 : 3.45);
  return { x: p.x, z: p.z, yaw: h.group.rotation.y };
}

export class Guide {
  constructor({ museum, player, ui }, travel, dismiss, visitView) {
    this.museum = museum;
    this.player = player;
    this.ui = ui;
    this.travel = travel;
    this.visitView = visitView;
    this.dialog = $('guide');
    this.dialog.querySelector('.close').onclick = dismiss;
    this.dialog.oncancel = e => { e.preventDefault(); dismiss(); };
    this.dialog.onclick = e => { if (e.target === this.dialog) dismiss(); };
    this.tabs = ['Halls', 'All artifacts', 'Tours', 'Views'].map(text => {
      const button = document.createElement('button');
      button.textContent = text;
      if (text === 'Views') button.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true"><use href="#camera-icon"/></svg>');
      button.onclick = () => { $('search').value = ''; this.list(text); };
      $('routes').append(button);
      return button;
    });
    $('main-deck').onclick = () => this.deck(0);
    $('upper-deck').onclick = () => this.deck(UPPER);
    $('search').oninput = () => this.list(this.tab);
    $('floorplan').onclick = e => {
      const rect = e.currentTarget.getBoundingClientRect();
      const [x,z] = ui.mapPoint((e.clientX-rect.left)/rect.width, (e.clientY-rect.top)/rect.height, this.level);
      const h = museum.hallAt(x, z, this.level);
      if (Math.hypot(x-bridgeLift.x, z-bridgeLift.z) < 1.8) {
        const room = museum.halls.find(hall => hall.id === (this.level ? 'ai' : 'finale'));
        return travel(room, null, { ...bridgeLift, yaw: Math.PI, pitch: -.3 });
      }
      if (h?.level) {
        if (z > 16) return travel(h, null, x > 3 ? glassWalk : marsLounge);
        const nearby = museum.exhibits.find(ex => ex.hall === h && Math.hypot(x-ex.center.x, z-ex.center.z) < 1.5);
        travel(h, nearby);
      } else if (h) travel(h);
    };
  }

  open(seen) {
    this.seen = seen;
    const { x, y, z } = this.player.rig.position;
    this.here = this.museum.hallAt(x, z, y);
    this.position = seen.size ? 'You are in ' + (this.here?.title || 'the passage') : 'Start in the Atrium and follow the light clockwise.';
    $('search').value = '';
    this.dialog.showModal();
    this.deck(y);
    if (this.ui.tour) this.list('Tours');
  }

  deck(level) {
    this.level = level;
    $('main-deck').setAttribute('aria-pressed', String(!level));
    $('upper-deck').setAttribute('aria-pressed', String(!!level));
    $('search').value = '';
    const {x,y,z} = this.player.rig.position;
    this.ui.drawMap(x, z, this.player.yaw, $('floorplan'), level, y === level);
    this.list('Halls');
  }

  list(tab) {
    this.tab = tab;
    const scenic = tab === 'Views', touring = tab === 'Tours', halls = tab === 'Halls';
    $('position').textContent = scenic ? 'Choose a view to open the camera.' :
      touring ? 'Choose a tour. Use Next to travel between stops.' :
      this.level ? 'Follow the coloured line clockwise through four chapters.' : this.position;
    $('search').placeholder = scenic ? 'Search scenic views' : touring ? 'Search tours and stops' : 'Search halls and artifacts';
    $('search').setAttribute('aria-label', $('search').placeholder);
    const q = $('search').value.trim().toLowerCase().replace(/^on-?calls?$/, 'on call');
    this.tabs.forEach(button => button.setAttribute('aria-pressed', String(button.textContent === tab)));
    const list = $('locations');
    list.replaceChildren();
    if (touring || scenic) {
      const add = (id, title, detail, color, action) => {
        const b = document.createElement('button');
        b.className = 'scenic';
        b.style.setProperty('--hall', color);
        const image = document.createElement('img'), label = document.createElement('span');
        image.alt = '';
        image.src = 'assets/views/' + id + '.jpg';
        const caption = document.createElement('small');
        caption.textContent = detail;
        label.append(title, caption);
        b.append(image, label);
        b.onclick = action;
        list.append(b);
        return label;
      };
      if (touring) {
        this.tours ??= buildTours(this.museum.exhibits);
        for (const tour of this.tours) {
          const { stops, title, summary, image, color } = tour;
          if (![title, summary, ...stops.map(({ work }) => work.title + ' ' + work.hall.title)].join(' ').toLowerCase().includes(q)) continue;
          const first = tour.shift ? stops.slice(0,-1).find(s => !stamped(s.work.id)) || stops[0] : stops[0];
          const label = add(image, title, summary, color, () => this.ui.visit(first.work, tour));
          const count = document.createElement('em');
          count.textContent = (tour.shift ? tally() + ' · ' : '') + stops.length + ' stops · ' + (stops.every(s => s.work.hall.level) ? 'Upper deck' :
            stops.some(s => s.work.hall.level) ? 'Both decks' : 'Main deck');
          label.prepend(count);
        }
      } else {
        for (const view of views) {
          const h = this.museum.halls.find(hall => hall.id === view.hall);
          const location = view.orbit ? 'Station exterior' : h.title;
          if (![view.name, location, 'photo camera'].join(' ').toLowerCase().includes(q)) continue;
          add(view.id, view.name, location + ' · Photo mode', h?.accent || '#ffc980', () => this.visitView(h, view));
        }
      }
      if (!list.childElementCount) list.textContent = touring ? 'No matching tours.' : 'No matching views.';
      list.scrollTop = 0;
      return;
    }
    for (const h of this.museum.halls) {
      if (!q && halls && h.level !== this.level) continue;
      if (q === 'ai' && h.id !== 'ai') continue;
      const tag = h.roman || ({ lobby: 'A', corridor: 'R', finale: 'C' })[h.id];
      const hallMatch = [h.title, h.short, h.subtitle, 'Hall ' + tag].join(' ').toLowerCase().includes(q);
      const add = (title, detail, ex, chapter) => {
        const button = document.createElement('button');
        button.style.setProperty('--hall', chapter?.color || h.accent);
        button.classList.toggle('here', !chapter && this.seen.size > 0 && h === this.here);
        const number = document.createElement('b'), label = document.createElement('span'), meta = document.createElement('small');
        number.textContent = chapter ? '0'+(chapters.indexOf(chapter)+1) : tag;
        label.textContent = title;
        meta.textContent = detail;
        label.append(meta);
        button.append(number, label);
        button.onclick = () => this.travel(h, ex);
        list.append(button);
        return button;
      };
      if (halls && hallMatch) {
        const status = !this.seen.has(h) ? '' : h === this.here ? ' · Here now' : ' · Visited';
        add(h.title, (h.subtitle || h.era) + status);
        if (h.level && !q) {
          for (const chapter of chapters) {
            const works = this.museum.exhibits.filter(e => e.chapter === chapter);
            add(chapter.title, chapter.date+' CE · '+works.length+' artifacts', works[0], chapter);
          }
        }
      }
      if (halls && h.level && 'mars observation lounge'.includes(q)) {
        const lounge = add('Mars Observation Lounge', 'Upper deck · South windows');
        lounge.onclick = () => this.travel(h, null, marsLounge);
        lounge.classList.toggle('here', this.player.rig.position.z > 16 && this.player.rig.position.x < 5 && this.here === h);
      }
      if (!halls || q) {
        for (const ex of this.museum.exhibits) {
          if (ex.hall !== h) continue;
          if (!hallMatch && ![ex.title, ex.short, ex.date, ex.cat, ex.id, ex.chapter?.title].join(' ').toLowerCase().includes(q)) continue;
          add(ex.title, ex.chapter?.title || h.title, ex);
        }
      }
    }
    if (!list.childElementCount) list.textContent = 'No matches. Try another title or topic.';
    list.scrollTop = 0;
  }
}
