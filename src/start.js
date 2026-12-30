// Keep recovery independent of Three and of the museum's module graph. An
// import error, failed canvas allocation or lost WebGL context must not leave
// the visitor looking at a stalled loading bar.
const lighter = new URL(location.href);
lighter.searchParams.set('quality', 'low');
const interrupted = 'mase-loading';
const mobile = navigator.maxTouchPoints > 0;
const clearMarker = () => {
  if (!mobile) return;
  try { sessionStorage.removeItem(interrupted); } catch { /* storage optional */ }
};

if (mobile) {
  // A terminated Safari tab can restart without throwing a catchable error.
  // Only the browser's next load changes quality. Never force a reload.
  try {
    if (sessionStorage.getItem(interrupted)) history.replaceState(null, '', lighter);
    sessionStorage.setItem(interrupted, '1');
  } catch { /* private browsing */ }
}

const low = new URL(location.href).searchParams.get('quality') === 'low';
for (const link of document.querySelectorAll('.retry')) {
  link.href = lighter;
  if (low) link.textContent = 'Try again';
}

const timer = setTimeout(() => {
  document.getElementById('light-start').hidden = false;
}, 15000);

function fail(error) {
  clearTimeout(timer);
  clearMarker();
  console.error('Museum could not start', error);
  document.querySelector('dialog[open]')?.close();
  document.getElementById('launch-error').hidden = false;
  document.querySelector('#launch-error a').focus();
}

document.getElementById('view').addEventListener('webglcontextlost', fail, { once: true });
import('./main.js').then(museum => museum.ready).then(() => {
  clearTimeout(timer);
  clearMarker();
}, fail);
