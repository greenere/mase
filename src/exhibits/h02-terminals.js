import { pipeline as pipelineActivity } from './activities.js';
// HALL II: The Glowing Glass (terminals, editors, the command line)
import * as THREE from 'three';
import { M, screenMat } from '../world/materials.js';
import { put, box, cyl, sph, plane, block, tube, caseOnPlinth, plinth, rbox, keyboard, crt, lcd, mouse, mug, framedPanel, label } from '../world/props.js';
import { canvasTexture, FONT, screenTexture, textTexture, drawWrapped, wrapLines } from '../world/textures.js';

export function build(hall, ctx) {
  teletype(hall);
  vtTerminal(hall);
  ide(hall);
  editorWars(hall);
  modelM(hall);
  pipeline(hall);
  floppies(hall);
  manScroll(hall);
}

function desk(w = 1.4, d = 0.7, mat = M.wood) {
  const g = new THREE.Group();
  block(g, w, 0.04, d, mat, 0, 0.72, 0);
  for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) for (const z of [-d / 2 + 0.05, d / 2 - 0.05]) block(g, 0.04, 0.72, 0.04, M.darkMetal, x, 0, z);
  return g;
}

// ---- Teletype -----------------------------------------------------------------------
function teletype(hall) {
  const o = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: 0xc9c2a8, roughness: 0.55 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x4a4b45, roughness: 0.6 });
  block(o, 0.56, 0.68, 0.5, dark, 0, 0, 0);
  put(o, rbox(0.62, 0.3, 0.55, 0.06, body), 0, 0.83, 0);
  put(o, keyboard({ w: 0.36, d: 0.16, cols: 11, rows: 4, caseMat: body, keyMat: new THREE.MeshStandardMaterial({ color: 0x2c2d2a }), tilt: 0.15 }), -0.05, 0.98, 0.17);
  // paper roll and the printed sheet rising from the platen
  put(o, cyl(0.06, 0.06, 0.4, M.paper, 24), 0, 1.04, -0.18, 0, 0, Math.PI / 2);
  const out = canvasTexture(512, 600, (g, w, h) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2a28'; g.font = `600 22px ${FONT.type}`;
    let y = 40;
    for (const l of ['LOGIN: GUEST', 'PASSWORD:', '', 'READY', '10 PRINT "HELLO"', '20 GOTO 10', 'RUN', 'HELLO', 'HELLO', 'HELLO', 'HELLO', 'HELLO', 'HELLO', 'HELLO', 'BREAK IN 10', 'READY']) { g.fillText(l, 30, y); y += 34; }
  });
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.42, 1, 8), new THREE.MeshStandardMaterial({ map: out, roughness: 0.95, side: THREE.DoubleSide }));
  const pos = sheet.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, -Math.pow((y + 0.21) / 0.42, 2) * 0.12); }
  sheet.geometry.computeVertexNormals();
  put(o, sheet, 0, 1.2, -0.12, -0.15, 0, 0);
  // paper tape reader/punch on the left
  block(o, 0.14, 0.06, 0.16, dark, -0.37, 0.92, 0.05);
  const tape = new THREE.Mesh(new THREE.PlaneGeometry(0.025, 0.5), new THREE.MeshStandardMaterial({ color: 0xe9d9a0, side: THREE.DoubleSide }));
  put(o, tape, -0.37, 0.98, 0.3, -1.2, 0, 0);
  hall.add({
    id: 'teletype', object: o, pos: [-5.6, -5.35], rot: 0.84,
    title: 'Teletype', date: 'Teleprinter terminal, after the ASR-33, 1963 CE',
    provenance: 'Recovered with 40 metres of unread paper tape',
    short: 'A typewriter wired to a computer. Its abbreviation, TTY, outlived it by seventy years.',
    long: [
      'The first interactive terminals had no screens at all. A teleprinter typed the computer\'s replies onto a roll of paper at ten characters per second, with a racket that filled the room. Programs could also be saved by punching them onto the paper tape at its side.',
      'Commands from this era were short because typing them was slow: <code>ls</code>, <code>cp</code>, <code>rm</code>. Error messages were terse for the same reason. Later systems kept the brevity long after the paper was gone.',
      'Unix, born on such machines, called every terminal a <code>tty</code>. Engineers in the 2030s, typing into glowing windows on silent glass, were still opening "ttys", and few knew why.',
    ],
    sound: 'typing',
  });
}

// ---- Green-screen terminal ------------------------------------------------------------
function vtTerminal(hall) {
  const o = desk(1.3, 0.72);
  const tex = screenTexture([
    'login: guest',
    'Password:',
    'Last login: Fri Dec 13 23:58:07 on tty02',
    '$ ls',
    'hello.c    notes    a.out',
    '$ cc hello.c',
    '$ ./a.out',
    'hello, world',
    '$ ',
  ], { size: 34 });
  const mon = crt({ tex, w: 0.46, body: new THREE.MeshStandardMaterial({ color: 0xd8d2bf, roughness: 0.55 }) });
  put(o, mon, 0, 0.74, -0.08);
  // blinking cursor on the screen
  const sw = 0.46 * 0.78, sh = 0.46 * 0.86 * 0.68;
  const cursor = put(o, plane(0.012, 0.016, new THREE.MeshBasicMaterial({ color: 0x7dffaa, toneMapped: false })), -sw / 2 + sw * (36 + 34 * 1.9) / 1024, 0.74 + mon.userData.h * 0.53 + sh / 2 - sh * (36 + 8 * 34 * 1.32 + 17) / 768, -0.08 + 0.04);
  put(o, keyboard({ w: 0.46, d: 0.17, caseMat: new THREE.MeshStandardMaterial({ color: 0xd8d2bf }), keyMat: M.putty }), 0, 0.74, 0.2);
  put(o, mug(M.whitePlastic, 'UNIX'), 0.48, 0.74, 0.1);
  hall.add({
    id: 'terminal', object: o, pos: [0, -2.95],
    title: 'The Video Terminal', date: 'Green-phosphor display terminal, c. 1978 CE',
    provenance: 'Telephone company research lab, upper strata',
    short: 'A screen and a keyboard, and nothing else. The real computer was elsewhere, down a wire.',
    long: [
      'The video terminal replaced paper with a glowing screen of 80 columns by 24 rows. It was not itself a computer: every keystroke travelled down a cable to a shared machine in another room, which sent characters back to be drawn in green or amber phosphor.',
      'The interface that grew up on these screens, the <em>command line</em>, proved astonishingly durable. A visitor from 1978 would have recognised the terminal windows open on almost every engineer\'s screen in 2030: a prompt, a blinking cursor, terse commands, terse replies.',
      'The screen shows the oldest ritual of the craft: write a file, compile it, run it, and see <code>hello, world</code>. It is, after eight centuries, still connected to something.',
    ],
    action: 'Use the terminal', widget: shellWidget,
    update(t) { cursor.visible = (t % 1.06) < 0.53; },
  });
}

const FORTUNES = [
  'Premature optimization is the root of all evil. (Donald Knuth)',
  'There are only two hard things in Computer Science: cache invalidation and naming things. (Phil Karlton)',
  'Talk is cheap. Show me the code. (Linus Torvalds)',
  'Programs must be written for people to read, and only incidentally for machines to execute. (Harold Abelson)',
  'Simplicity is prerequisite for reliability. (Edsger W. Dijkstra)',
  'Any fool can write code that a computer can understand. Good programmers write code that humans can understand. (Martin Fowler)',
  'The best performance improvement is the transition from the nonworking state to the working state. (John Ousterhout)',
  'Weeks of coding can save you hours of planning. (anonymous)',
];

// Mobile keyboards send text through input events and usually lack Escape.
// Pass the entered sequence through the same editor as the desktop keyboard.
function touchCommands(term, vim = false) {
  if (!document.body.classList.contains('touch')) return;
  const form = document.createElement('form');
  form.innerHTML = '<input aria-label="Command" placeholder="Type a command" autocomplete="off" autocapitalize="off" spellcheck="false"><button>Enter</button>';
  const field = form.querySelector('input');
  const key = key => term.dispatchEvent(new KeyboardEvent('keydown', { key }));
  const send = () => {
    for (const char of field.value) key(char);
    field.value = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    send();
    key('Enter');
    field.focus();
  };
  if (vim) {
    const escape = document.createElement('button');
    escape.type = 'button';
    escape.textContent = 'Esc';
    escape.onclick = () => { send(); key('Escape'); field.focus(); };
    form.append(escape);
  }
  term.after(form);
  term.onclick = () => field.focus();
  term.tabIndex = -1;
}

function shellWidget(el, ctx) {
  el.innerHTML = '<h3>Terminal session · tty02</h3><div class="term" tabindex="0"></div><p class="small"><span class="desktop-hint">Click the screen and type. </span>Try <code>help</code>, <code>ls</code>, <code>fortune</code> or <code>sudo</code>.</p>';
  const term = el.querySelector('.term');
  const files = {
    'hello.c': '#include <stdio.h>\n\nmain()\n{\n    printf("hello, world\\n");\n}',
    notes: 'TODO: fix the build\nTODO: write tests\nTODO: fix later',
    'a.out': '\u0000ELF\u0002\u0001\u0001 (binary file; your terminal makes a noise)',
  };
  const hist = [];
  let lines = ['tty02 · Museum of Ancient Software Engineering', 'Type `help` for a list of commands.', ''];
  let cur = '';
  const render = () => { term.textContent = lines.slice(-14).join('\n') + '\n$ ' + cur + '█'; term.scrollTop = term.scrollHeight; };
  const run = (cmd) => {
    const [c, ...args] = cmd.trim().split(/\s+/);
    const a = args.join(' ');
    if (!c) return [];
    hist.push(cmd);
    switch (c) {
      case 'help': return ['ls  cat  pwd  whoami  date  echo  man  make  fortune  history  sudo  clear  exit  vi'];
      case 'ls': return [args[0] === '-la' ? 'drwxr-xr-x  visitor  .\n-rw-r--r--  visitor  hello.c\n-rw-r--r--  visitor  notes\n-rwxr-xr-x  visitor  a.out' : 'hello.c    notes    a.out'];
      case 'cat': return files[a] ? [files[a]] : [`cat: ${a || '(stdin)'}: No such file or directory`];
      case 'pwd': return ['/home/visitor'];
      case 'whoami': return ['visitor'];
      case 'date': return ['Thu Jan  1 00:00:00 UTC 1970', '(the clock battery died some centuries ago; time has reset to the epoch)'];
      case 'echo': return [a];
      case 'man': return [a ? `No manual entry for ${a}` : 'What manual page do you want?'];
      case 'make': return [a === 'love' ? "make: *** No rule to make target 'love'.  Stop." : 'make: *** No targets specified and no makefile found.  Stop.'];
      case 'fortune': return [FORTUNES[(Math.random() * FORTUNES.length) | 0]];
      case 'history': return hist.map((h, i) => `  ${i + 1}  ${h}`);
      case 'sudo':
        if (a.startsWith('rm')) return ['Nice try. The museum\'s insurers have asked us to disable this.'];
        return ['visitor is not in the sudoers file.  This incident will be reported.'];
      case 'rm': return a.includes('-rf') ? ['rm: refusing to remove: these files are now protected archaeological deposits'] : [`rm: ${a}: Permission denied`];
      case 'clear': lines = []; return null;
      case 'exit': case 'logout': return ['logout', '', '(You cannot actually leave. This is a museum exhibit.)'];
      case 'vi': case 'vim': return ['Please use the vi exhibit in this hall. The museum accepts no responsibility for visitors who cannot get out.'];
      case 'emacs': return ['Emacs is on the plinth opposite vi. Please do not let them see each other.'];
      case 'cd': return [a ? `cd: ${a}: No such file or directory` : ''];
      case './a.out': return ['hello, world'];
      case 'cc': case 'gcc': return a ? [] : ['cc: no input files'];
      default: return [`sh: ${c}: command not found`];
    }
  };
  const onKey = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') {
      const out = run(cur);
      if (out !== null) lines.push('$ ' + cur, ...out.flatMap((o) => o.split('\n')));
      cur = '';
      ctx.audio.play('click');
    } else if (e.key === 'Backspace') cur = cur.slice(0, -1);
    else if (e.key === 'Escape') { term.blur(); return; }
    else if (e.key.length === 1) { cur += e.key; ctx.audio.play('click'); }
    else return;
    e.preventDefault();
    render();
  };
  term.addEventListener('keydown', onKey);
  touchCommands(term);
  render();
}

// ---- IDE ---------------------------------------------------------------------------
function ide(hall) {
  const o = desk(1.6, 0.75, M.whitePlastic);
  const tex = canvasTexture(1600, 900, (g, w, h) => {
    g.fillStyle = '#1e1f24'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#2b2d33'; g.fillRect(0, 0, w, 40); g.fillRect(0, 0, 260, h);
    g.fillStyle = '#17181c'; g.fillRect(0, h - 34, w, 34);
    g.fillStyle = '#2f6fd1'; g.fillRect(0, h - 34, w, 34);
    g.font = `20px ${FONT.sans}`; g.fillStyle = '#e6e6e6';
    g.fillText('main ↻  ⊗ 1  ⚠ 3        Ln 14, Col 22   Spaces: 4   UTF-8   LF', 16, h - 11);
    // file tree
    g.fillStyle = '#c8c8c8'; g.font = `19px ${FONT.sans}`;
    ['▾ src', '    App.java', '    Order.java', '    OrderService.java', '    utils', '▾ test', '    OrderTest.java', '  pom.xml', '  README.md'].forEach((t, i) => { if (i === 3) { g.fillStyle = '#3a3d45'; g.fillRect(0, 62 + i * 30 - 20, 260, 28); g.fillStyle = '#ffffff'; } else g.fillStyle = '#b8b8b8'; g.fillText(t, 14, 62 + i * 30); });
    // tabs
    g.fillStyle = '#1e1f24'; g.fillRect(262, 0, 250, 40);
    g.fillStyle = '#e6e6e6'; g.fillText('OrderService.java', 282, 27);
    g.fillStyle = '#9a9a9a'; g.fillText('Order.java', 540, 27);
    // code
    const code = [
      [['package ', '#cc7832'], ['shop.orders;', '#a9b7c6']],
      [],
      [['public class ', '#cc7832'], ['OrderService ', '#ffc66d'], ['{', '#a9b7c6']],
      [],
      [['    private final ', '#cc7832'], ['OrderRepository ', '#a9b7c6'], ['repo;', '#9876aa']],
      [],
      [['    // TODO: handle the null case properly', '#808080']],
      [['    public ', '#cc7832'], ['Order ', '#a9b7c6'], ['findOrder', '#ffc66d'], ['(', '#a9b7c6'], ['long ', '#cc7832'], ['id) {', '#a9b7c6']],
      [['        Order ', '#a9b7c6'], ['order = repo.', '#a9b7c6'], ['findById', '#ffc66d'], ['(id);', '#a9b7c6']],
      [['        if ', '#cc7832'], ['(order == ', '#a9b7c6'], ['null', '#cc7832'], [') {', '#a9b7c6']],
      [['            throw new ', '#cc7832'], ['OrderNotFoundException', '#a9b7c6'], ['(id);', '#a9b7c6']],
      [['        }', '#a9b7c6']],
      [['        return ', '#cc7832'], ['order.', '#a9b7c6'], ['getCustmer', '#ffc66d'], ['();', '#a9b7c6']],
      [['    }', '#a9b7c6']],
      [['}', '#a9b7c6']],
    ];
    g.font = `24px ${FONT.mono}`;
    code.forEach((segs, i) => {
      const y = 80 + i * 34;
      g.fillStyle = '#606366'; g.textAlign = 'right'; g.fillText(String(i + 1), 320, y); g.textAlign = 'left';
      let x = 350;
      for (const [t, c] of segs) { g.fillStyle = c; g.fillText(t, x, y); x += g.measureText(t).width; }
    });
    // red squiggle under the typo
    g.strokeStyle = '#ff5555'; g.lineWidth = 2; g.beginPath();
    const sx = 350 + g.measureText('        return order.').width;
    for (let x = 0; x < g.measureText('getCustmer').width; x += 6) g.lineTo(sx + x, 80 + 12 * 34 + 8 + (x / 6 % 2 ? 3 : -1));
    g.stroke();
    // autocomplete popup
    g.fillStyle = '#2b2d33'; g.fillRect(sx, 80 + 12 * 34 + 16, 380, 130);
    g.strokeStyle = '#45474e'; g.strokeRect(sx, 80 + 12 * 34 + 16, 380, 130);
    g.font = `21px ${FONT.mono}`;
    [['m getCustomer()', 'Customer'], ['m getCreatedAt()', 'Instant'], ['m getCurrency()', 'Currency']].forEach(([a, b], i) => {
      if (i === 0) { g.fillStyle = '#204a87'; g.fillRect(sx + 1, 80 + 12 * 34 + 17, 378, 40); }
      g.fillStyle = '#e6e6e6'; g.fillText(a, sx + 12, 80 + 12 * 34 + 44 + i * 40);
      g.fillStyle = '#8a8a8a'; g.fillText(b, sx + 260, 80 + 12 * 34 + 44 + i * 40);
    });
  });
  const mon = lcd({ tex, w: 0.62, h: 0.35, intensity: 1.15 });
  put(o, mon, -0.2, 0.74, -0.15, 0, 0.12, 0);
  const tex2 = screenTexture(['$ mvn test', '[INFO] Running OrderTest', '[ERROR] Tests run: 12, Failures: 1', '[ERROR]   OrderTest.findsOrder:42', '  expected:<Alice> but was:<null>', '[INFO] BUILD FAILURE', '$ '], { w: 900, h: 600, size: 30, bg: '#101114', fg: '#d0d0d0' });
  const mon2 = lcd({ tex: tex2, w: 0.42, h: 0.3, intensity: 1.1 });
  put(o, mon2, 0.45, 0.74, -0.1, 0, -0.35, 0);
  put(o, keyboard({ w: 0.44, d: 0.14, caseMat: M.blackPlastic, keyMat: M.greyPlastic, tilt: 0.03 }), -0.15, 0.74, 0.2);
  put(o, mouse(M.blackPlastic), 0.25, 0.74, 0.22);
  put(o, mug(M.blue), 0.6, 0.74, 0.22);
  hall.add({
    id: 'ide', object: o, pos: [5.5, -5.56], rot: -0.75,
    title: 'The Integrated Development Environment', date: 'Workstation, c. 2015 CE',
    provenance: 'Recovered from an office tower, 31st floor',
    short: 'Editor, compiler, debugger and file browser in one window. It underlined your mistakes in red and guessed the rest of your words.',
    long: [
      'By the late twentieth century, the separate tools of the trade had been merged into a single program: the <em>integrated development environment</em>. It coloured code by meaning, listed files at the side, ran tests at the touch of a key, and underlined errors as you typed.',
      'Note the popup beneath the red wavy line. The engineer has typed <code>getCustmer</code>; the IDE has offered <code>getCustomer()</code>. This feature, called autocomplete, was the first time a machine finished a programmer\'s sentences. It could only suggest names that already existed. Within a few years its descendants would suggest entire programs.',
      'Every developer chose a colour scheme. A large majority chose dark backgrounds, citing eye strain, focus, or the simple fact that they worked at night.',
    ],
  });
}

// ---- The Editor Wars ---------------------------------------------------------------
function editorWars(hall) {
  const make = (name, sub, color, lines) => {
    const o = new THREE.Group();
    put(o, cyl(0.5, 0.55, 0.9, M.plinthDark, 32), 0, 0.45, 0);
    put(o, cyl(0.52, 0.52, 0.03, M.brass, 32), 0, 0.915, 0);
    const scr = screenTexture(lines, { w: 800, h: 600, size: 28, bg: '#08090b', fg: color });
    const mon = crt({ tex: scr, w: 0.5, body: M.blackPlastic });
    put(o, mon, 0, 0.93, 0.05);
    // banner pole
    put(o, cyl(0.015, 0.015, 2.6, M.brass, 8), -0.42, 1.3, -0.2);
    const flagTex = canvasTexture(512, 820, (g, w, h) => {
      g.fillStyle = color; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(0,0,0,0.75)';
      g.font = `700 150px ${FONT.mono}`; g.textAlign = 'center';
      g.fillText(name, w / 2, 300);
      g.font = `italic 40px ${FONT.serif}`;
      drawWrapped(g, sub, w / 2, 420, w - 60, 50);
      g.beginPath(); g.moveTo(0, h); g.lineTo(w / 2, h - 120); g.lineTo(w, h); g.fillStyle = '#26262a'; g.fill();
    });
    const flag = put(o, plane(0.6, 0.96, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8, transparent: true })), -0.11, 2.1, -0.2);
    return { o, flag };
  };
  // The monitor is the exhibit. Leave the banner and plinth in the gallery.
  const detail = [[-.28, .9, -.37], [.28, 1.4, .1]];
  const vi = make('vi', 'The Modal Editor · 1976', '#4dbb78', [
    '~', '~', '~        VIM - Vi IMproved', '~', '~   type  :q<Enter>       to exit', '~   type  :help<Enter>    for help', '~', '~', '~', '~', '~', ':q',
  ]);
  const em = make('emacs', 'The Extensible Editor · 1976', '#9b7fd6', [
    'File Edit Options Buffers Tools Help', ';; This buffer is for text that is', ';; not saved, and for Lisp evaluation.', '', '(defun hello ()', '  (message "Hello, World"))', '', '', '-UU-:----F1  *scratch*  All L7', 'C-x C-c to quit',
  ]);
  hall.add({
    id: 'vi', detail, object: vi.o, pos: [-4.8, 0.42], rot: 1.32,
    title: 'vi', date: 'Modal text editor, 1976 CE · descendants to 2031',
    provenance: 'Faction relic; one of a pair',
    short: 'You could not type in it until you pressed "i". Many entered. Not all left.',
    long: [
      'Choosing a text editor was, for many ancient engineers, closer to a religious affiliation than a tool preference. The two great faiths were <em>vi</em> and <em>Emacs</em>, both born in 1976, and the <em>Editor Wars</em> between their followers ran, mostly good-naturedly, for fifty years.',
      'vi, written by Bill Joy, was <em>modal</em>: keys issued commands by default, and you pressed <code>i</code> to insert text and <code>Esc</code> to stop. Its improved successor Vim could be found on almost every server on Earth. Its devotees edited text at bewildering speed without touching a mouse.',
      'Newcomers were famous for being unable to leave it. A single question on a popular programming site, asking how to exit the Vim editor, was viewed more than a million times. The answer is <code>:q</code>.',
    ],
    action: 'Try vi', widget: vimWidget,
  });
  hall.add({
    id: 'emacs', detail, object: em.o, pos: [4.8, 0.42], rot: -1.32,
    placard: { left: true },
    title: 'Emacs', date: 'Extensible text editor, 1976 CE · GNU Emacs from 1984',
    provenance: 'Faction relic; one of a pair',
    short: 'An editor you could reprogram from inside itself. Its users read mail, played games and managed their lives within it.',
    long: [
      'Emacs, created by Richard Stallman and others at MIT, took the opposite path from vi. It had no modes; instead, commands were chords of modifier keys, such as <code>Ctrl-x Ctrl-s</code> to save. Rivals joked that its name stood for "Escape Meta Alt Control Shift".',
      'Its true power was that it was written largely in its own dialect of Lisp, and users could rewrite any part of it while it ran. Devotees extended it to read email, browse the web, organise their schedules and play Tetris. Opponents described it as a great operating system lacking only a decent text editor.',
      'The two plinths face each other. The museum has received complaints from members of both factions about the arrangement.',
    ],
  });
}

function vimWidget(el, ctx) {
  el.innerHTML = '<h3>Can you exit vim?</h3><div class="term" tabindex="0"></div><p class="small"><span class="desktop-hint">Click the screen and use the keyboard. </span>There is a way out.</p>';
  const term = el.querySelector('.term');
  let mode = 'normal', cmd = '', text = [''], msg = '', keys = 0, done = false;
  const t0 = performance.now();
  const render = () => {
    const body = text.map((l) => l).concat(Array(Math.max(0, 9 - text.length)).fill('~'));
    let status = mode === 'insert' ? '-- INSERT --' : mode === 'cmd' ? ':' + cmd : msg;
    if (!done && keys > 14 && mode !== 'cmd' && !msg) status = '(hint: press Esc, then type :q and Enter)';
    term.textContent = body.join('\n') + '\n' + status;
    term.scrollTop = term.scrollHeight;
  };
  const finish = () => {
    done = true;
    const s = ((performance.now() - t0) / 1000).toFixed(1);
    term.textContent = `You have exited vim.\n\nTime spent inside: ${s} s\nKeystrokes: ${keys}\n\nYou are free. Many were not.`;
    ctx.audio.play('success');
  };
  term.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (done || e.key === 'Tab') return;
    keys++;
    if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) { msg = 'Type  :qa!  and press <Enter> to abandon all changes and exit Vim'; render(); e.preventDefault(); return; }
    if (mode === 'insert') {
      if (e.key === 'Escape') { mode = 'normal'; msg = ''; }
      else if (e.key === 'Enter') text.push('');
      else if (e.key === 'Backspace') text[text.length - 1] = text[text.length - 1].slice(0, -1);
      else if (e.key.length === 1) text[text.length - 1] += e.key;
    } else if (mode === 'cmd') {
      if (e.key === 'Escape') { mode = 'normal'; cmd = ''; }
      else if (e.key === 'Backspace') { if (!cmd) mode = 'normal'; cmd = cmd.slice(0, -1); }
      else if (e.key === 'Enter') {
        const c = cmd.trim(); cmd = ''; mode = 'normal';
        const dirty = text.join('').length > 0;
        if (['q!', 'qa!', 'wq', 'x', 'wq!', 'x!', 'wqa', 'qa', 'q'].includes(c)) {
          if ((c === 'q' || c === 'qa') && dirty) msg = 'E37: No write since last change (add ! to override)';
          else { finish(); e.preventDefault(); return; }
        } else if (c === 'help') msg = 'E149: Sorry, no help for the museum edition';
        else if (c) msg = `E492: Not an editor command: ${c}`;
      } else if (e.key.length === 1) cmd += e.key;
    } else {
      if (e.key === 'i' || e.key === 'a' || e.key === 'o') { mode = 'insert'; msg = ''; }
      else if (e.key === ':') { mode = 'cmd'; cmd = ''; }
      else if (e.key === 'Z' && msg === 'Z') { finish(); e.preventDefault(); return; }
      else if (e.key === 'Z') msg = 'Z';
      else if (e.key === 'Escape') { msg = ''; ctx.audio.play('buzzer'); }
      else if (e.key.length === 1) msg = '';
    }
    e.preventDefault();
    render();
  });
  touchCommands(term, true);
  render();
}

// ---- The keyboard ------------------------------------------------------------------
function modelM(hall) {
  const { group, top } = caseOnPlinth(0.8, 0.5, 1.0, 0.3);
  const kb = keyboard({ w: 0.49, d: 0.21, cols: 21, rows: 6, caseMat: new THREE.MeshStandardMaterial({ color: 0xcfc8b6, roughness: 0.5 }), keyMat: new THREE.MeshStandardMaterial({ color: 0xbfb8a6, roughness: 0.6 }), tilt: 0.1 });
  put(top, kb, 0, 0.02, 0);
  // coiled cable
  const pts = [];
  for (let i = 0; i < 80; i++) { const a = i * 0.5; pts.push([0.26 + i * 0.002, 0.03 + Math.sin(a) * 0.01, -0.1 + Math.cos(a) * 0.01]); }
  tube(top, pts, 0.0025, M.blackPlastic, 160);
  hall.add({
    id: 'keyboard', object: group, pos: [6.38, 2.45], rot: -2.53,
    title: 'The Clicking Slab', date: 'Buckling-spring keyboard, after the IBM Model M, 1985 CE',
    provenance: 'Still functional. It will outlive the museum.',
    short: 'The engineer\'s only instrument. Each key had a spring that buckled with a loud, satisfying click.',
    long: [
      'For the whole of the human era, code entered the world through fingers on keys. Engineers typed for eight, ten, fourteen hours a day, and many grew devoted to particular keyboards.',
      'This type used a buckling spring under each key that snapped with an audible click, giving unmistakable feedback. The originals weighed over two kilograms and were nearly indestructible; enthusiasts were still using forty-year-old specimens in the 2020s, to the dismay of everyone sharing their office.',
      'A whole culture of <em>mechanical keyboards</em> followed, with collectors debating switch types and the sound of their keystrokes. Repetitive strain injury of the wrists was the profession\'s characteristic ailment.',
    ],
    sound: 'typing',
  });
}

// ---- The pipeline --------------------------------------------------------------------
function pipeline(hall) {
  const o = new THREE.Group();
  const stages = ['cat access.log', 'grep " 404 "', 'cut -d" " -f7', 'sort', 'uniq -c', 'sort -rn', 'head -5'];
  const y = 1.9, x0 = -4.4, step = 8.8 / (stages.length - 1);
  // main pipe
  put(o, cyl(0.06, 0.06, 8.9, M.copper, 20), 0, y, 0.28, 0, 0, Math.PI / 2);
  stages.forEach((s, i) => {
    const x = x0 + i * step;
    put(o, cyl(0.1, 0.1, 0.16, M.brass, 24), x, y, 0.28, 0, 0, Math.PI / 2);
    put(o, cyl(0.025, 0.025, 0.28, M.darkMetal, 8), x, y, 0.14, Math.PI / 2);
    const t = textTexture(s, { w: 640, h: 128, size: 50, color: '#e9e4d8', font: FONT.mono, weight: '500', bg: '#1b1c1f' });
    put(o, plane(1.05, 0.21, new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })), x, y - 0.38, 0.29);
    if (i > 0) {
      const p = textTexture('|', { w: 128, h: 128, size: 100, color: '#e3b27a', font: FONT.mono });
      put(o, plane(0.18, 0.18, new THREE.MeshBasicMaterial({ map: p, transparent: true })), x - step / 2, y + 0.22, 0.3);
    }
  });
  // output basin
  const outT = screenTexture(['   812 /favicon.ico', '   311 /wp-login.php', '    97 /old-page.html', '    41 /api/v1/users', '    12 /robots.txt'], { w: 640, h: 320, size: 34, bg: '#06120a' });
  put(o, plane(1.1, 0.55, screenMat(outT, 1.1)), 4.4 + 0.9, y - 0.05, 0.05);
  // data flowing through the pipe
  const n = 40;
  const bits = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0x9ff0ff, toneMapped: false }), n);
  // Initialise before measuring the piece so the default instance matrices
  // at deck level don't extend its inspection target down to the floor.
  for (let i = 0; i < n; i++) bits.setMatrixAt(i, new THREE.Matrix4().makeTranslation(-4.45 + i*8.9/n, y, .28));
  o.add(bits);
  const m4 = new THREE.Matrix4();
  hall.add({
    action: 'Trace the pipeline', widget: el => pipelineActivity(el, stages),
    id: 'pipeline', object: o, merge: true, pos: [-0.6, -8.21], wall: true, collide: false,
    placard: { wall: true, x: 5.4, y: 1.05, z: 0.03 },
    title: 'The Pipeline', date: 'Unix pipes, 1973 CE',
    provenance: 'Sculpture after a command typed in an estimated billion variations',
    short: 'Small programs, each doing one thing, joined end to end with a vertical bar. Text flows left to right.',
    long: [
      'In 1973, at Doug McIlroy\'s urging, Ken Thompson added <em>pipes</em> to Unix overnight. The output of one program could now flow directly into the input of the next, joined by the <code>|</code> character.',
      'This sculpture renders one such pipeline in copper. It reads a web server\'s log, keeps the lines for pages not found, cuts out the address, sorts, counts duplicates, sorts by count and keeps the top five. Seven tiny programs, none of which knew about the others, answering a question none of them was built for.',
      'The idea became a philosophy: write programs that do one thing well, and that work together, and that handle text, because text is a universal interface. Engineers composed such one-line spells daily for sixty years. The top result in the output basin was, as it so often was, a missing icon.',
    ],
    update(t) {
      for (let i = 0; i < n; i++) {
        const f = ((t * 0.12 + i / n) % 1);
        m4.makeTranslation(-4.45 + f * 8.9, y, 0.28);
        bits.setMatrixAt(i, m4);
      }
      bits.instanceMatrix.needsUpdate = true;
    },
  });
}

// ---- Floppy disks -------------------------------------------------------------------
function floppies(hall) {
  const o = new THREE.Group();
  put(o, box(1.9, 1.1, 0.14, M.darkWood), 0, 1.7, 0.07);
  put(o, box(1.8, 1.0, 0.01, new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.9 })), 0, 1.7, 0.145);
  const disk = (size, color, labelText, hard) => {
    const g = new THREE.Group();
    put(g, box(size, size, hard ? 0.0033 : 0.0015, new THREE.MeshStandardMaterial({ color, roughness: hard ? 0.4 : 0.7 })), 0, 0, 0);
    if (hard) {
      put(g, box(size * 0.55, size * 0.36, 0.0036, M.steel), size * 0.02, size * 0.31, 0);
      put(g, box(size * 0.12, size * 0.22, 0.004, new THREE.MeshStandardMaterial({ color: 0x0c0c0c })), size * 0.08, size * 0.31, 0);
    } else {
      put(g, cyl(size * 0.15, size * 0.15, 0.002, new THREE.MeshStandardMaterial({ color: 0x3b2a1e }), 24), 0, 0, 0, Math.PI / 2);
      put(g, box(size * 0.08, size * 0.3, 0.002, new THREE.MeshStandardMaterial({ color: 0x3b2a1e })), 0, -size * 0.3, 0.0002);
    }
    const lt = canvasTexture(256, 128, (c, w, h) => {
      c.fillStyle = '#f3efe4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c33'; c.fillRect(0, 0, w, 12);
      c.fillStyle = '#1b2a6b'; c.font = `24px ${FONT.hand}`;
      drawWrapped(c, labelText, 10, 46, w - 20, 28);
    });
    put(g, plane(size * 0.7, size * 0.3, new THREE.MeshStandardMaterial({ map: lt, roughness: 0.9 })), 0, hard ? -size * 0.22 : size * 0.3, 0.002);
    return g;
  };
  put(o, disk(0.2, 0x151515, 'SYSTEM DISK 1  - 1977 -', false), -0.6, 1.72, 0.16);
  put(o, disk(0.133, 0x1a1a1a, 'BACKUP!! do not erase', false), -0.05, 1.68, 0.16);
  put(o, disk(0.09, 0x1d3f7a, 'final_FINAL_v3.doc', true), 0.42, 1.68, 0.16);
  put(o, disk(0.09, 0x222222, 'thesis (real)', true), 0.68, 1.64, 0.16, 0, 0, 0.12);
  for (const [x, t] of [[-0.6, '8-inch · 1971'], [-0.05, '5¼-inch · 1976'], [0.55, '3½-inch · 1982']]) {
    const tt = textTexture(t, { w: 512, h: 64, size: 30, color: '#d8d2c4', font: FONT.serif, weight: 'italic 400' });
    put(o, plane(0.4, 0.05, new THREE.MeshBasicMaterial({ map: tt, transparent: true })), x, 1.38, 0.152);
  }
  hall.add({
    id: 'floppies', object: o, pos: [7.84, -2.45], rot: -Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: -1.35, y: 1.45, z: 0.03 },
    title: 'The Save Icon\'s Ancestors', date: 'Floppy disks, 1971 – c. 2010 CE',
    provenance: 'Shoebox deposit, suburban attic',
    short: 'Removable magnetic disks. The smallest held 1.44 megabytes. Its silhouette meant "save" for decades after it vanished.',
    long: [
      'Floppy disks carried software and documents between machines for nearly forty years. The 8-inch disk held about 80 kilobytes at first; the hard-cased 3½-inch disk of the 1980s held 1.44 megabytes, less than a single photograph from a later telephone.',
      'Programs were sold on stacks of them. Installing a large one meant feeding in disk after disk on request, and if disk 14 of 23 was bad, starting over.',
      'The 3½-inch disk became the universal icon for <em>save</em> in software interfaces, and remained so for decades after the object itself had disappeared. Children of the 2020s, shown a real one, reportedly asked why someone had 3D-printed the save icon.',
    ],
    sound: 'floppy',
  });
}

// ---- The man page scroll -----------------------------------------------------------
function manScroll(hall) {
  const o = new THREE.Group();
  const text = [
    'LS(1)              User Commands              LS(1)', '',
    'NAME', '       ls - list directory contents', '',
    'SYNOPSIS', '       ls [OPTION]... [FILE]...', '',
    'DESCRIPTION', '       List information about the FILEs (the current',
    '       directory by default). Sort entries alpha-', '       betically if none of -cftuvSUX nor --sort is', '       specified.', '',
    '       -a, --all', '              do not ignore entries starting with .', '',
    '       -A, --almost-all', '              do not list implied . and ..', '',
    '       --author', '              with -l, print the author of each file', '',
    '       -b, --escape', '              print C-style escapes for nongraphic', '              characters', '',
    '       --block-size=SIZE', '              with -l, scale sizes by SIZE when', '              printing them', '',
    '       -B, --ignore-backups', '              do not list implied entries ending', '              with ~', '',
    '       -c     with -lt: sort by, and show, ctime', '',
    '       -C     list entries by columns', '',
    '       --color[=WHEN]', '              color the output WHEN; more info below', '',
    '       -d, --directory', '              list directories themselves, not their', '              contents', '',
    '       -D, --dired', '              generate output designed for Emacs\' dired', '              mode', '',
    '       -f     do not sort, enable -aU, disable -ls', '              --color', '',
    '       ... (58 more options)', '',
    'BUGS', '       Report bugs to the appropriate list.', '',
    'SEE ALSO', '       dir(1), vdir(1), dircolors(1)',
  ];
  const tex = canvasTexture(700, 2800, (g, w, h) => {
    g.fillStyle = '#f1e9d4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#26231e'; g.font = `22px ${FONT.mono}`;
    text.forEach((l, i) => {
      g.font = /^[A-Z]{3,}/.test(l) ? `700 22px ${FONT.mono}` : `22px ${FONT.mono}`;
      g.fillText(l, 22, 60 + i * 38);
    });
  });
  const geo = new THREE.PlaneGeometry(0.9, 3.6, 1, 30);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i); pos.setZ(i, Math.sin(y * 2.2) * 0.04); }
  geo.computeVertexNormals();
  put(o, new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, side: THREE.DoubleSide })), 0, 2.5, 0.15);
  put(o, cyl(0.04, 0.04, 1.05, M.darkWood, 12), 0, 4.32, 0.15, 0, 0, Math.PI / 2);
  put(o, cyl(0.05, 0.05, 1.0, M.paper, 16), 0, 0.68, 0.17, 0, 0, Math.PI / 2);
  for (const x of [-0.45, 0.45]) put(o, cyl(0.006, 0.006, 1.6, M.darkMetal, 6), x, 5.15, 0.15);
  hall.add({
    id: 'man-page', object: o, pos: [-7.84, -2.42], rot: Math.PI / 2, wall: true, collide: false,
    placard: { wall: true, x: 0.85, y: 1.45, z: 0.03 },
    title: 'The Manual Page', date: 'man ls, first edition 1971 CE; this text c. 2020',
    provenance: 'Printed in full; abridged by the curators at option 58',
    short: 'Every command came with a manual, reached by typing "man". The page for listing files runs to some sixty options.',
    long: [
      'Unix shipped with its own documentation, divided into numbered sections and read at the terminal by typing <code>man</code> followed by a command\'s name. The format barely changed in fifty years: NAME, SYNOPSIS, DESCRIPTION, OPTIONS, BUGS, SEE ALSO.',
      'The page shown here documents <code>ls</code>, which lists the files in a directory. It is one of the simplest programs in existence, and accumulated about sixty options. Most engineers used three of them.',
      'Manual pages were precise, complete and widely avoided. The museum\'s collection of unread manuals continues in Hall VIII.',
    ],
  });
}
