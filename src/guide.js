import { t, tr, labelById, record, zhRecord, hallText, zhHall, onLanguage } from './i18n/locale.js';
import { showPassport } from './passport.js';
import { words } from './i18n/words.js';
import { stamped, tally } from './shift.js';
import { UPPER, chapters, bridgeLift, glassWalk, marsLounge } from './world/decks.js';
import { buildTours } from './tours.js';
import { views } from './photo.js';
import { viewingSpot } from './inspection.js';
import { onLettering } from './world/textures.js';

const $ = id => document.getElementById(id);

export function destination(h, ex, ctx) {
  if (ex) {
    const spot = viewingSpot(ex, ctx);
    if (spot) return spot;
  }
  const { museum } = ctx;
  if (h.id === 'lobby') return museum.spawn;
  if (h.id === 'ai') return { x: 0, z: 5.05, yaw: 0, pitch: .23 };
  if (h.wing) {
    const [x,z,yaw] = h.entry;
    const p = h.toWorld(x,z);
    return { x:p.x, z:p.z, yaw, pitch:h.id === 'web' ? .22 : .06 };
  }
  if (h.id === 'corridor') return { x: 0, z: 24.5, yaw: 1.45 };
  const p = h.toWorld(0, h.id === 'finale' ? 7.7 : 3.45);
  return { x: p.x, z: p.z, yaw: h.group.rotation.y };
}

export class Guide {
  constructor({ museum, player, ui, passport }, travel, dismiss, visitView) {
    this.museum = museum;
    this.passport = passport;
    this.player = player;
    this.ui = ui;
    this.travel = travel;
    this.visitView = visitView;
    this.dialog = $('guide');
    this.dialog.querySelector('.close').onclick = dismiss;
    this.dialog.oncancel = e => { e.preventDefault(); dismiss(); };
    this.dialog.onclick = e => { if (e.target === this.dialog) dismiss(); };
    this.tabs = Object.entries({halls:'Halls',all_artifacts:'All artifacts',tours:'Tours',views:'Views',passport:'Passport'}).map(([id,text]) => {
      const button = document.createElement('button');
      button.dataset.tab = text;
      button.dataset.label=id;
      button.textContent = labelById(id);
      if (text === 'Views') button.insertAdjacentHTML('afterbegin', '<svg aria-hidden="true"><use href="#camera-icon"/></svg>');
      button.onclick = () => { $('search').value = ''; this.list(text); };
      $('routes').append(button);
      return button;
    });
    onLettering(() => { if (this.dialog.open) this.map(); });
    onLanguage(() => {
      for (const button of this.tabs) button.lastChild.data = labelById(button.dataset.label);
      if (!this.dialog.open) return;
      this.list(this.tab);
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
    this.map();
    this.list('Halls');
  }

  map() {
    const {x,y,z} = this.player.rig.position;
    this.ui.drawMap(x, z, this.player.yaw, $('floorplan'), this.level, y === this.level);
  }

  list(tab) {
    this.tab = tab;
    const scenic = tab === 'Views', touring = tab === 'Tours', halls = tab === 'Halls';
    const position = this.seen.size ? t('You are in ', '当前位置 · ') + (this.here ? hallText(this.here).title : t('the passage', '通道')) :
      t('Start in the Atrium and follow the light clockwise.', '从中庭出发，顺着光带顺时针参观。');
    $('position').textContent = tr(scenic ? 'Choose a view to open the camera.' :
      touring ? 'Choose a tour. Use Next to travel between stops.' :
      this.level ? 'What We Inherited · Follow the blue line north to N1–N3.' : position);
    $('search').placeholder = tr(scenic ? 'Search scenic views' : touring ? 'Search tours and stops' : 'Search halls and artifacts');
    $('search').setAttribute('aria-label', $('search').placeholder);
    const q = $('search').value.trim().toLowerCase().replace(/^on-?calls?$/, 'on call');
    this.tabs.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.tab === tab)));
    const list = $('locations');
    list.replaceChildren();
    const matches = (...keys) => keys.some(key => key && (key + ' ' + (words[key] || '')).toLowerCase().includes(q));
    this.tours ??= buildTours(this.museum.exhibits);
    $('search').hidden = tab==='Passport';
    if (tab==='Passport' || tab==='All artifacts') {
      $('position').textContent = this.passport.seen.size+' / '+this.museum.exhibits.length+t(' artifacts viewed',' 件展品已看过');
    }
    if (tab==='Passport') return showPassport(this,list,views);
    if (halls && !q) {
      const route = this.tours.find(tour => this.level ? tour.north : tour.firstVisit);
      const start = document.createElement('button');
      start.className = 'scenic first-visit';
      start.style.setProperty('--hall', route.color);
      const image = new Image();
      image.alt = '';
      image.src = 'assets/views/' + route.image + '.jpg';
      const label = document.createElement('span'), tag = document.createElement('em'), detail = document.createElement('small');
      tag.textContent = (this.level ? t('What We Inherited · ', '我们继承了什么 · ') : t('First visit · ', '初次参观 · ')) +
        route.stops.length + t(' stops', ' 站');
      detail.textContent = tr(route.summary);
      label.append(tag, tr(route.title), detail);
      start.append(image, label);
      start.onclick = () => this.ui.visit(route.stops[0].work, route);
      const frame = document.createElement('p');
      frame.className = 'guide-frame';
      frame.textContent = t('The museum pairs documented computing history with an imagined future, told by curators in 2847.',
        '这里既有可考的计算机史，也有我们想象的未来。两段故事都由公元 2847 年的策展人讲述。');
      list.append(start);
      if (!this.level) list.append(frame);
    }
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
        for (const tour of this.tours) {
          const { stops, title, summary, image, color } = tour;
          if (!matches(title, summary, ...stops.flatMap(({ work }) => [work.title, work.hall.title, zhRecord(work).title, zhHall(work.hall).title]))) continue;
          const first = tour.shift ? stops.slice(0,-1).find(s => !stamped(s.work.id)) || stops[0] : stops[0];
          const summaryText=tr(summary)+(this.passport.completed.has(tour.id)?t(' · Completed',' · 已走完'):'');
          const label = add(image, tr(title), summaryText, color, () => this.ui.visit(first.work, tour));
          const count = document.createElement('em');
          count.textContent = (tour.shift ? tally() + ' · ' : '') + stops.length + t(' stops · ', ' 站 · ') + tr(stops.every(s => s.work.hall.level) ? 'Upper deck' :
            stops.some(s => s.work.hall.level) ? 'Both decks' : 'Main deck');
          label.prepend(count);
        }
      } else {
        for (const view of views) {
          const h = this.museum.halls.find(hall => hall.id === view.hall);
          const location = view.orbit ? labelById('station_exterior') : hallText(h).title;
          if (!matches(view.name, h?.title, h && zhHall(h).title, view.orbit ? 'Station exterior' : '', 'photo camera 拍照 相机')) continue;
          add(view.id, tr(view.name), location + ' · ' + (this.passport.photos.has('view/'+view.id) ? t('Photographed','已拍照') : labelById('photo_mode')), h?.accent || '#ffc980', () => this.visitView(h, view));
        }
      }
      if (!list.childElementCount) list.textContent = tr(touring ? 'No matching tours.' : 'No matching views.');
      list.scrollTop = 0;
      return;
    }
    for (const h of this.museum.halls) {
      if (!q && halls && h.level !== this.level) continue;
      if (q === 'ai' && h.id !== 'ai') continue;
      const tag = h.roman || ({ lobby: 'A', corridor: 'R', finale: 'C' })[h.id];
      const zh = zhHall(h), copy = hallText(h);
      const hallMatch = matches(h.title, h.short, h.subtitle, 'Hall ' + tag, zh.title, zh.short, zh.subtitle, '第 ' + tag + ' 厅');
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
        const status = !this.passport.rooms.has(h.id) ? '' : this.seen.size && h === this.here ? t(' · Here now', ' · 当前位置') : t(' · Visited', ' · 已参观');
        add(copy.title, (copy.subtitle || copy.era) + status);
        if (h.id === 'ai' && !q) {
          for (const chapter of chapters) {
            const works = this.museum.exhibits.filter(e => e.chapter === chapter);
            add(tr(chapter.title), chapter.date+t(' CE · ', ' 年 · ')+works.length+t(' artifacts', ' 件展品'), works[0], chapter);
          }
        }
      }
      if (halls && h.id === 'ai' && matches('Mars Observation Lounge')) {
        const lounge = add(labelById('mars_observation_lounge'), labelById('upper_deck_south_windows'));
        lounge.onclick = () => this.travel(h, null, marsLounge);
        lounge.classList.toggle('here', this.player.rig.position.z > 16 && this.player.rig.position.x < 5 && this.here === h);
      }
      if (!halls || q) {
        for (const ex of this.museum.exhibits) {
          if (ex.hall !== h) continue;
          const item = zhRecord(ex);
          if (!hallMatch && !matches(ex.title, ex.short, ex.date, ex.cat, ex.id, ex.chapter?.title, item.title, item.short, item.date)) continue;
          const status = this.passport.saved.has(ex.id) ? t(' · Saved',' · 已收藏') :
            this.passport.seen.has(ex.id) ? t(' · Viewed',' · 已看过') : '';
          add(record(ex).title, (tr(ex.chapter?.title) || copy.title)+status, ex);
        }
      }
    }
    if (!list.childElementCount) list.textContent = labelById('no_matches_try_another_title_or_topic');
    list.scrollTop = 0;
  }
}
