import { msg, present } from './i18n/activities.js';
import { t } from './i18n/locale.js';

// A ticket belongs to this browser. Only the three solved station IDs are kept.
export const stations = [
  { id: 'long-patch', name: 'Relay', year: 2521, ink: '#994321' },
  { id: 'compiler-orchard', name: 'Orchard', year: 2673, ink: '#136451' },
  { id: 'common-second', name: 'Clock', year: 2816, ink: '#525193' },
];

const key = 'mase-night-shift-v1';
const stamps = new Set();
try {
  const ids = JSON.parse(localStorage.getItem(key));
  for (const s of stations) if (Array.isArray(ids) && ids.includes(s.id)) stamps.add(s.id);
} catch { /* Storage is optional. */ }

export const stamped = id => stamps.has(id);
const score = () => stamps.size + ' / ' + stations.length;
export const tally = () => score() + t(' stamps', ' 枚印章');

export function shiftTask(el, ctx, ex, prompt) {
  const view = document.createElement('section');
  view.className = 'shift-task';
  view.innerHTML = `<h3></h3><p></p><div class="shift-controls"></div>
    <p class="shift-report" role="status"></p><div class="shift-end"></div>`;
  el.append(view);
  const controls = view.querySelector('.shift-controls');
  const report = view.querySelector('.shift-report');
  const end = view.querySelector('.shift-end');
  view.querySelector('p').textContent = prompt;

  function status(message, solved = false) {
    if (solved && !stamped(ex.id)) {
      stamps.add(ex.id);
      try { localStorage.setItem(key, JSON.stringify([...stamps])); } catch { /* session only */ }
      ctx.audio.play('success');
    }
    const current = stations.find(s => s.id === ex.id);
    present(view.querySelector('h3'),msg('shift',score()));
    present(report,solved?msg('stamp',message,current.name):message);
    end.replaceChildren();
    if (!stamped(ex.id)) return;
    const next = stations.find(s => !stamped(s.id));
    const button = document.createElement('button');
    button.className = 'run';
    button.textContent = next ? 'Visit the ' + next.name.toLowerCase() : 'Collect your ticket';
    button.onclick = () => ctx.ui.visit(ctx.museum.exhibits.find(e => e.id === (next?.id || 'ticket-for-two')), ctx.ui.tour);
    end.append(button);
  }

  function button(label, action) {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = action;
    controls.append(b);
    return b;
  }
  return { controls, status, button };
}
