// A composite portrait. The calendar is drawn here, with no real account data.
import * as THREE from 'three';
import { M, glow } from '../world/materials.js';
import { box, cyl, framedPanel, put, limb, label } from '../world/props.js';
import { localizedTexture, FONT, rng } from '../world/textures.js';
import { t, onLanguage } from '../i18n/locale.js';

const letters = [
  {
    time: '08:12', sender: ['Support', '用户支持'],
    body: ['Our checkout page uses your date picker. Nobody can book a Monday. We’ve tagged this urgent. Please confirm your weekend response time.',
      '我们的结账页面用了你的日期选择器。现在所有人都订不了周一的票。我们已经标了加急。请确认你周末多久能回复。'],
  },
  {
    time: '14:26', sender: ['A stranger', '陌生人'],
    body: ['I traced it to the first day of the week. It’s Monday here, Sunday where you live. I’ve sent a patch and two tests. No need to look today.',
      '我找到原因了。我们这里一周从周一算起，你那里从周日算起。我寄来一个补丁和两个测试。今天不用看。'],
  },
  {
    time: '20:03', sender: ['Home', '家里'],
    body: ['Dad, I left the two blue tickets in your coat. Can we go again next Sunday? The lady at the pier said the ducks would still be there.',
      '爸爸，两张蓝船票放在你外套口袋里了。下个星期天还去吗？码头的阿姨说，那些鸭子还会在的。'],
  },
];

function mail(el, lamps) {
  const prompt = document.createElement('p'), tabs = document.createElement('div');
  const letter = document.createElement('output'), stamp = document.createElement('p');
  tabs.className = 'choices';
  letter.className = 'mail';
  stamp.className = 'mail-stamp';
  el.append(prompt, tabs, letter, stamp);
  const opened = new Set();
  let current;
  const buttons = letters.map(item => {
    const b = document.createElement('button');
    b.textContent = item.time;
    b.onclick = () => { opened.add(item); current = item; render(); };
    tabs.append(b);
    return b;
  });
  function render() {
    prompt.textContent = t('Sunday. Three messages. No commits.', '星期日。三封来信。零次提交。');
    buttons.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(letters[i] === current));
      lamps[i].material = letters[i] === current ? glow(0xffb469, 2) : M.red;
      b.textContent = letters[i].time + (opened.has(letters[i]) ? ' · ' + t(...letters[i].sender) : '');
    });
    letter.hidden = !current;
    if (current) letter.textContent = t(...current.body);
    stamp.hidden = opened.size !== letters.length;
    if (!stamp.hidden) stamp.textContent = t('Monday, 09:02 · Patch merged. Two people now look after the calendar.',
      '周一 09:02 · 补丁已合并。从这天起，有两个人照看这份日历。');
  }
  render();
  const unsubscribe = onLanguage(render);
  return () => {
    unsubscribe();
    lamps.forEach(lamp => lamp.material = M.red);
  };
}

export function maintainer(hall) {
  const o = new THREE.Group();
  const calendar = localizedTexture(1536, 640, (c, w, h) => {
    const random = rng(814);
    c.fillStyle = '#071920'; c.fillRect(0, 0, w, h);
    c.font = '500 58px ' + FONT.display; c.fillStyle = '#d6f5ed';
    c.fillText(t('One Sunday off', '休息了一个星期天'), 70, 107);
    c.font = '34px ' + FONT.mono; c.textAlign = 'right'; c.fillStyle = '#ffcf86';
    c.fillText(t('52 WEEKS  ·  363 ACTIVE DAYS', '52 周  ·  活跃 363 天'), w - 70, 100);
    for (let i = 0; i < 52; i++) for (let j = 0; j < 7; j++) {
      const x = 69 + i * 27, y = 185 + j * 27;
      if (i === 35 && j === 6) {
        c.lineWidth = 4; c.strokeStyle = '#ffc674'; c.strokeRect(x, y, 20, 20);
        c.beginPath(); c.moveTo(x + 10, y + 29); c.lineTo(x + 10, y + 72); c.stroke();
      } else {
        c.fillStyle = ['#276459','#429675','#58cd9b','#91f3c5'][Math.floor(random() * 4)];
        c.fillRect(x, y, 20, 20);
      }
    }
    c.fillStyle = '#ffcf86'; c.textAlign = 'center'; c.font = '500 32px ' + FONT.display;
    c.fillText(t('No activity recorded', '没有记录到活动'), 1024, 463);
  });
  put(o, framedPanel(2.46, 1.025, calendar, { frame: M.darkWood, emissive: true, intensity: .87 }), 0, 1.64);
  for (const s of [-1, 1]) put(o, box(2.55, .019, .07, M.brass), 0, 1.64 + .55*s);
  const lamps = [];
  letters.forEach(({time},i) => {
    const env = put(o, new THREE.Group(), (i-1)*.69, 1.255, .041, 0, 0, (i-1)*.046);
    put(env, box(.51,.215,.015,M.paper));
    for (const s of [-1,1]) limb(env,[s*.251,.105,.011],[0,-.018,.011],.004,M.brass,6);
    const lamp = put(env, cyl(.028,.028,.012,M.red,24),0,-.013,.014,Math.PI/2);
    lamps.push(lamp);
    put(env, label(time,.157,.055,{font:FONT.mono,w:256,h:80,size:56,pad:8,color:'#402918'}), -.144,-.064,.014);
  });
  hall.add({
    id:'maintainer', object:o, pos:[4.67,3.804], rot:Math.PI, wall:true, collide:false,
    merge:true, keep:lamps, placard:{x:1.7,y:1.59},
    title:'The Unpaid Maintainer', date:'Contribution calendar and three letters, c. 2020s CE',
    provenance:'Museum portrait of open-source work. The correspondence is fictional.',
    short:'Only one Sunday was blank. We found three letters about that day.',
    long:[
      'Only one Sunday was blank. We found three letters about that day.',
      'A program might borrow a small piece of code from a stranger. A package manager fetched it, along with the pieces it depended on. Several layers down, the person doing the work might never meet anyone using it.',
      'An open-source licence gave people permission to use, change and share code under its terms. Someone still had to read the mail, reproduce the fault and decide whether a fix would break somebody else’s program. Some maintainers were paid. Others waited for their children to fall asleep.',
      'The calendar recorded activity in the repository. It took us eight centuries to think of asking the child.',
    ],
    action:'Open Sunday’s mail',
    widget: el => mail(el, lamps),
  });
}
