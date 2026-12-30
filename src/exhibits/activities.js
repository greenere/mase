import { t, record, onLanguage } from '../i18n/locale.js';

// Small, local demonstrations. Each visit starts fresh. Keep user text out of HTML.
function choices(el, labels, select, initial = 0) {
  const row = el.querySelector('.choices');
  const buttons = labels.map((label, i) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => choose(i);
    row.append(button);
    return button;
  });
  function choose(i) {
    buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    select(i);
  }
  choose(initial);
}

export function ringTour(el, { museum, ui }) {
  const items = museum.exhibits.filter(e => e.series === 'The Long Handover');
  const years = ['1952', '1966', '1981', 'c. 1997', '2020', 'c. 2021', 'c. 2023', '2023–25', 'c. 2025', 'c. 2031'];
  el.innerHTML = '<div class="ring-tour"><div class="ring-map choices" role="group" aria-label="Choose a stop"></div>' +
    '<div aria-live="polite"><div class="micro"></div><h4></h4><button class="run">Visit artifact</button></div></div><p class="stop-caption"></p>';
  let selected = Math.max(0, items.indexOf(ui.ringStop));
  function render() {
    const item = items[selected], copy = record(item), year = years[selected];
    el.querySelector('.micro').textContent = t(year + ' CE', year.replace('c. ', '约 ') + ' 年');
    el.querySelector('h4').textContent = copy.title;
    el.querySelector('.stop-caption').textContent = copy.short;
    el.querySelector('.run').onclick = () => ui.visit(item);
    el.querySelectorAll('.ring-map button').forEach((b, i) => {
      b.title = record(items[i]).title;
      b.setAttribute('aria-label', (i + 1) + ' · ' + b.title);
    });
  }
  choices(el, items.map((_, i) => i + 1), i => { selected = i; render(); }, selected);
  el.querySelectorAll('.ring-map button').forEach((b, i) => {
    const a = (i + 1) * Math.PI * 2 / (items.length + 1);
    b.style.left = (50 - 40 * Math.sin(a)) + '%';
    b.style.top = (50 + 40 * Math.cos(a)) + '%';
  });
  return onLanguage(render);
}

export function greetings(el) {
  el.innerHTML = '<label>Write a greeting<input maxlength="42" value="Hello, World!" /></label>' +
    '<div class="choices"></div><pre></pre><h3>Output</h3><output translate="no"></output>';
  const input = el.querySelector('input');
  choices(el, ['C', 'Lisp', 'COBOL', 'Python', 'JavaScript'], i => {
    input.oninput = () => {
      const s = input.value, quoted = JSON.stringify(s);
      const snippets = [
        'printf("%s\\n", ' + quoted + ');',
        '(write-line ' + quoted + ')',
        "DISPLAY '" + s.replaceAll("'", "''") + "'.",
        'print(' + quoted + ')',
        'console.log(' + quoted + ');',
      ];
      el.querySelector('pre').textContent = snippets[i];
      el.querySelector('output').textContent = s;
    };
    input.oninput();
  });
}

export function coreMemory(el) {
  el.innerHTML = '<p>Store the letter <b>A</b> in eight magnetic cores. Switch on a ring to add its value. You need 65.</p>' +
    '<div class="cores"></div><pre aria-live="polite"></pre><p class="small"></p>';
  let byte = 0;
  const bits = Array.from({length: 8}, (_, i) => {
    const b = document.createElement('button'), weight = 128 >> i;
    b.textContent = weight;
    b.onclick = () => { byte ^= weight; read(); };
    el.querySelector('.cores').append(b);
    return b;
  });
  function read() {
    bits.forEach((bit, i) => bit.setAttribute('aria-pressed', String(!!(byte & (128 >> i)))));
    const ascii = byte === 32 ? 'Space' : byte > 32 && byte < 127 ? String.fromCharCode(byte) : '—';
    el.querySelector('pre').textContent = byte.toString(2).padStart(8, '0') + '   =   ' + byte + '   →   ' + ascii;
    el.querySelector('p.small').textContent = byte === 65 ? 'You stored A. Switch one more ring to make a lowercase a.' :
      byte === 97 ? 'Lowercase a. Only the ring marked 32 separates it from A.' : 'Printable ASCII characters run from 32 to 126.';
  }
  read();
}

export function pipeline(el, stages) {
  const requests = ['/cat', '/index', '/dog', '/cat', '/bird', '/index', '/dog', '/cat'];
  const log = requests.map((p, i) => 'host - - [12:0' + i + ' UTC] "GET ' + p + ' HTTP/1.0" ' + (p === '/index' ? 200 : 404) + ' 12');
  const missing = log.filter(line => line.includes(' 404 '));
  const paths = missing.map(line => line.split(' ')[6]);
  const sorted = [...paths].sort();
  const counts = [...new Set(sorted)].map(p => sorted.filter(s => s === p).length + ' ' + p);
  const ranked = [...counts].sort().reverse();
  const output = [log, missing, paths, sorted, counts, ranked, ranked.slice(0, 5)];
  const hints = ['Read the server log.', 'Keep requests for missing pages.', 'Extract the path from field seven.',
    'Group identical paths together.', 'Count each group.', 'Put the most frequent first.', 'Keep up to five. The most requested missing page was /cat.'];
  el.innerHTML = '<h3></h3><p></p><div class="steps"><button>Back</button><button class="run"></button></div><pre tabindex="0"></pre>';
  const [back, next] = el.querySelectorAll('button');
  function step(i) {
    el.querySelector('h3').textContent = 'Stage ' + (i + 1) + ' of ' + stages.length;
    el.querySelector('p').textContent = hints[i];
    el.querySelector('pre').textContent = '$ ' + stages[i] + '\n\n' + output[i].join('\n');
    back.disabled = !i;
    back.onclick = () => step(i - 1);
    next.textContent = i === stages.length - 1 ? 'Start again' : 'Pipe to ' + stages[i + 1].split(' ')[0];
    next.onclick = () => step((i + 1) % stages.length);
  }
  step(0);
}

export function tabWidth(el, ctx, ex) {
  el.innerHTML = '<p>Change how wide the editor draws a tab. Can you balance the scale?</p>' +
    '<div class="choices"></div><pre>if (ready) {\n\trun()   // one tab\n    save()  // four spaces\n}</pre><p class="small" role="status"></p>';
  choices(el, ['2 columns', '4 columns', '8 columns'], i => {
    ex.tabWidth = [2, 4, 8][i];
    el.querySelector('pre').style.tabSize = ex.tabWidth;
    el.querySelector('.small').textContent = i === 1 ? 'They line up. The file still holds one tab and four spaces.' : 'Only the run() line moves. The spaces keep their width.';
  });
  return () => { delete ex.tabWidth; };
}

export function midnight(el, setClock) {
  el.innerHTML = '<p>Choose how to store the year, then take the clock through midnight.</p>' +
    '<div class="choices"></div><pre class="clock" aria-live="polite"></pre><button></button><p class="small"></p>';
  let after = false;
  choices(el, ['Two digits', 'Four digits'], i => {
    const run = el.querySelector(':scope > button');
    function draw() {
      const year = after ? (i ? '2000' : '1900') : '1999';
      setClock(i * 2 + Number(after));
      el.querySelector('pre').textContent = year + (after ? '-01-01 00:00:00' : '-12-31 23:59:59');
      run.textContent = after ? 'Rewind' : 'Advance one second';
      el.querySelector('.small').textContent = i ? 'The full year survives the rollover.' :
        after ? 'The clock put 19 before 00. Switch to four digits to repair it.' : 'The program stores 99 and assumes every year begins with 19.';
    }
    run.onclick = () => { after = !after; draw(); };
    draw();
  });
  return () => setClock(null);
}

export function resolveConflict(el) {
  el.innerHTML = '<p>Checkout takes 45 seconds. Choose which lines to keep from the tablet and test the merge.</p>' +
    '<div class="choices"></div><pre></pre><button>Test checkout</button><p role="status" class="small"></p>';
  const lines = ['const TIMEOUT_SECONDS = 30;', 'const TIMEOUT_SECONDS = 60; // per Dave'];
  const verdicts = ['Timed out. The customer still needed 15 seconds.', 'Passed. Checkout finished with 15 seconds to spare.',
    'SyntaxError. TIMEOUT_SECONDS is declared twice. The test never ran.'];
  const result = el.querySelector('.small');
  choices(el, ['Current', 'Incoming', 'Both'], i => {
    el.querySelector('pre').textContent = lines[i] || lines.join('\n');
    result.textContent = '';
    el.querySelector(':scope > button').onclick = () => { result.textContent = verdicts[i]; };
  });
}

export function flakyTest(el, ctx, ex) {
  el.innerHTML = '<p>Run the same checkout test a few times. Watch the flask as the page takes longer to load.</p>' +
    '<div class="choices"></div><button>Run test</button><pre role="status"></pre><p class="small"></p>';
  const times = [380, 620, 530, 250, 480, 710];
  choices(el, ['Sleep 500 ms', 'Wait for button'], i => {
    let n = 0;
    const log = el.querySelector('pre');
    log.textContent = 'test_checkout_flow';
    ex.result = null;
    el.querySelector('.small').textContent = i ? 'Click as soon as the button appears, up to a 2 second limit.' : 'Click after half a second, ready or not.';
    el.querySelector(':scope > button').onclick = () => {
      const time = times[n % times.length];
      ex.result = time <= (i ? 2000 : 500);
      const row = '#' + (++n) + '  ' + (ex.result ? 'PASS' : 'FAIL') + '  ·  Ready at ' + time + ' ms';
      log.textContent = [row, ...log.textContent.split('\n')].slice(0, 5).join('\n');
    };
  });
  return () => { delete ex.result; };
}

export function kanban(el) {
  el.innerHTML = '<p>Tap a note to advance it. Only three tasks can be in progress at once.</p>' +
    '<p role="status" class="small"></p><div class="board"></div><button>Reset board</button>';
  const columns = ['To do', 'In progress', 'Review', 'Done'];
  const lanes = columns.map(name => {
    const lane = document.createElement('div');
    lane.textContent = name;
    el.querySelector('.board').append(lane);
    return lane;
  });
  const status = el.querySelector('.small');
  const tasks = ['Update docs', 'Fix the build', 'Login page', 'Dark mode', 'Search API'];
  const cards = tasks.map(name => {
    const card = document.createElement('button');
    card.textContent = name;
    card.onclick = () => {
      const i = lanes.indexOf(card.parentElement);
      if (!i && lanes[1].childElementCount >= 3) {
        status.textContent = 'Column full. Move a task into review first.';
        return;
      }
      place(card, i + 1);
      status.textContent = lanes[3].childElementCount === cards.length ? 'All five shipped. Even dark mode.' : name + ' moved to ' + columns[i + 1] + '.';
      (card.disabled ? el.querySelector('.board button:enabled') || reset : card).focus({preventScroll: true});
    };
    return card;
  });
  function place(card, i) {
    lanes[i].append(card);
    card.disabled = i === 3;
    card.setAttribute('aria-label', tasks[cards.indexOf(card)] + (card.disabled ? ' done' : ' to ' + columns[i + 1]));
  }
  const reset = el.querySelector(':scope > button');
  reset.onclick = () => {
    cards.forEach((card, i) => place(card, [0, 1, 1, 1, 2][i]));
    status.textContent = '';
  };
  reset.onclick();
}

export function centerDiv(el) {
  el.innerHTML = '<p>Can you center the div on both axes?</p><div class="preview"><span>div</span></div>' +
    '<div class="steps"><button>Horizontal</button><button>Vertical</button></div><pre></pre><p role="status" class="small"></p>';
  const box = el.querySelector('.preview');
  const flags = [false, false];
  function draw() {
    box.style.justifyContent = flags[0] ? 'center' : 'flex-start';
    box.style.alignItems = flags[1] ? 'center' : 'flex-start';
    el.querySelector('pre').textContent = 'display: flex;\njustify-content: ' + box.style.justifyContent + ';\nalign-items: ' + box.style.alignItems + ';';
    el.querySelector('.small').textContent = flags.every(Boolean) ? 'Centered. The ancient question has an answer.' : '';
  }
  el.querySelectorAll('button').forEach((b, i) => {
    b.setAttribute('aria-pressed', 'false');
    b.onclick = () => { flags[i] = !flags[i]; b.setAttribute('aria-pressed', String(flags[i])); draw(); };
  });
  draw();
}

export function uptime(el) {
  el.innerHTML = '<p>How long can the service go down in a year? Set a promise and simulate one outage.</p>' +
    '<div class="choices"></div><label>Outage · <output></output><input type="range" min="0" max="120" value="10"></label>' +
    '<progress max="1" aria-label="Annual downtime used"></progress><p role="status"></p>';
  const slider = el.querySelector('input'), bar = el.querySelector('progress');
  choices(el, ['99%', '99.9%', '99.99%', '99.999%', '99.9999%'], i => {
    const budget = 365 * 24 * 60 / 10 ** (i + 2);
    slider.oninput = () => {
      const minutes = slider.valueAsNumber;
      el.querySelector('output').textContent = minutes + ' min';
      bar.value = minutes / budget;
      bar.classList.toggle('over', minutes > budget);
      const duration = budget < 1 ? (budget * 60).toFixed(1) + ' seconds' : budget.toFixed(2) + ' minutes';
      el.querySelector('[role=status]').textContent = 'Allowed per year · ' + duration + '. ' +
        (minutes > budget ? 'Promise broken.' : (100 - minutes / budget * 100).toFixed(1) + '% of your budget remains.');
    };
    slider.oninput();
  }, 3);
}
