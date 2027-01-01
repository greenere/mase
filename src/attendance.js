// Deduplicate here, not on the server. No identifier, timings, positions,
// visit history or passport data go into the request.
const key = 'mase-attendance-v1';
const gap = 30 * 60 * 1000;

export function createCounter(storage, send, now = Date.now) {
  let batch = new Map(), timer, entered = false, room, disabled = false;

  function flush() {
    clearTimeout(timer);
    timer = undefined;
    const pending = batch;
    batch = new Map();
    if (disabled || !pending.size) return;
    try {
      if (storage.getItem(key) !== 'off') send(Object.fromEntries([...pending].sort()));
    } catch { /* Counting is optional, even when storage or networking fails. */ }
  }

  function record(hall, artifact) {
    if (disabled) return;
    try {
      const raw = storage.getItem(key);
      if (raw === 'off') return;
      const time = now();
      const day = new Date(time).toISOString().slice(0, 10);
      const saved = JSON.parse(raw);
      const today = saved?.day === day;
      const seen = new Set(today ? saved.seen : []);
      const fresh = !today || time - saved.last >= gap;
      if (fresh && batch.size) flush();
      const previous = fresh ? null : saved.room;
      const add = metric => {
        const pair = batch.get(metric) || [0, seen.has(metric) ? 0 : 1];
        pair[0] = Math.min(30, pair[0] + 1);
        batch.set(metric, pair);
        seen.add(metric);
      };
      if (fresh) add('visit');
      if (hall && hall !== previous) add('hall:' + hall);
      if (artifact) add('artifact:' + artifact);
      storage.setItem(key, JSON.stringify({ day, last: time, seen: [...seen], room: hall || previous }));
      if (batch.size && !timer) timer = setTimeout(flush, 12000);
    } catch {
      // A blocked or full store cannot reliably recognise repeat visits.
      batch.clear();
    }
  }

  return {
    enter() {
      if (entered) return;
      entered = true;
      record();
    },
    hall(h) {
      if (!entered || !h || h.id === room) return;
      room = h.id;
      record(room);
    },
    inspect(ex) {
      if (!entered || !ex.hall || !ex.id || ex.sign) return;
      room = ex.hall.id;
      record(room, ex.id);
    },
    enable(on, fromAnotherTab = false) {
      disabled = !on;
      if (!on) batch.clear();
      if (fromAnotherTab) return;
      try {
        if (!on) storage.setItem(key, 'off');
        else {
          storage.removeItem(key);
          if (entered) record(room);
        }
      } catch { /* Storage may have been revoked. */ }
    },
    flush,
  };
}

export function setupAttendance() {
  const { attendance, guestbook } = document.documentElement.dataset;
  if (attendance === undefined) return;
  const option = document.getElementById('count-visits');
  const url = new URL('api/attendance', guestbook || document.baseURI);
  const send = counts => {
    fetch(url, {
      method: 'POST', body: JSON.stringify(counts), keepalive: true,
      credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    }).catch(() => {});
  };
  try {
    const storage = window.localStorage;
    const counter = createCounter(storage, send);
    document.getElementById('attendance-setting').hidden = false;
    if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') {
      option.disabled = true;
      return;
    }
    const sync = () => {
      option.checked = storage.getItem(key) !== 'off';
      counter.enable(option.checked, true);
    };
    sync();
    option.onchange = () => counter.enable(option.checked);
    window.addEventListener('storage', e => {
      if (e.key === null || (e.key === key && (e.newValue === 'off' || e.oldValue === 'off'))) sync();
    });
    window.addEventListener('pagehide', counter.flush);
    document.addEventListener('visibilitychange', () => { if (document.hidden) counter.flush(); });
    return counter;
  } catch { option.disabled = true; }
}
