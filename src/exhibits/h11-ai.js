// Act II. The original six teaching pieces share the lantern with the later collection.
import * as THREE from 'three';
import { M, glow, neon, screenMat } from '../world/materials.js';
import { put, box, rbox, cyl, plane, torus, label, plinth, lightPool, paperStack } from '../world/props.js';
import { canvasTexture, FONT, rng } from '../world/textures.js';
import { accelerator, lastReview, crystal, legacy, rollback, fork, genealogy, exchanger, curator, ticket } from './inheritance.js';
import { observatory } from '../world/observatory.js';
import { chapters } from '../world/decks.js';
import { relay, orchard, clock } from './machine-ages.js';
import { makeLoom } from './loom.js';

export function build(hall) {
  observatory(hall);
  const sections = [
    [perceptron, samples, loom, modelCard, accelerator],
    [tokens, review, lastReview],
    [crystal, legacy, rollback, fork],
    [genealogy, exchanger, relay, orchard, curator, clock, ticket],
  ];
  sections.forEach((works, i) => {
    hall.chapter = chapters[i];
    for (const add of works) add(hall);
  });
  hall.chapter = null;
}

function loom(hall) {
  const o = new THREE.Group();
  const { cloth, update, widget } = makeLoom();
  put(o, cloth, 0, 3.06, 0);
  for (const [r, h, mat] of [[2.05,.12,M.frame],[1.92,.19,M.marbleBlack],[1.72,.26,M.frame]]) {
    put(o, cyl(r,r,h,mat,96),0,h/2);
    put(o, torus(r,.014,neon('#87dcff',1.55),6,120),0,h,0,Math.PI/2);
  }
  put(hall.group, lightPool(3.8, 0x9248ff,.46),0,.27,0,-Math.PI/2);
  hall.add({
    id: 'attention-loom', orbit: 'full', title: 'The Attention Loom', date: 'Light installation, after the Transformer, 2017 CE',
    object: o, pos: [0,0], spot: false, collide: { radius: 2.05 }, placard: { x: 1.65, z: 1.67 },
    short: 'Which object does the word “its” belong to? Threads of light trace a choice that changes with every word.',
    provenance: 'Commissioned for the upper deck, 2847 CE',
    long: [
      '“A laptop slid off a desk onto a rug. We repaired its screen.” Now read it again, ending with “drawer”. How far back did your eye travel?',
      'In a Transformer, each token can draw information from other tokens. An attention head compares a query from one position with keys at other positions. The resulting weights decide how much each position contributes to the mixture.',
      'The sculptor gave each object a colour and imagined a reader who could see the whole sentence. A real model has many heads, and its weights alone cannot tell us why it chose a word.',
    ],
    merge: true, keep: [cloth], action: 'Follow a word', widget, update,
  });
}

function perceptron(hall) {
  const o = plinth(1.25,.86,.88);
  put(o,rbox(1.1,.77,.52,.04,M.beigeDark),0,1.265,0);
  put(o,box(1.02,.67,.025,M.trim),0,1.27,.264);
  const lamps = [];
  for (let i=0; i<8; i++) {
    const x = (i-3.5)*.119;
    const lamp = glow('#ffa566', 1.7).clone();
    lamp.userData.noMerge = true;
    lamps.push(lamp);
    put(o,cyl(.036,.036,.02,lamp),x,1.41,.285,Math.PI/2);
    put(o,cyl(.041,.041,.055,M.steel),x,1.1,.30,Math.PI/2);
    put(o,box(.011,.058,.009,M.frame),x,1.1,.329,0,0,i*.87);
    put(o,box(.083,.038,.011,M.beige),x,1.24,.284);
  }
  put(o,label('THRESHOLD     /     01',.79,.08,{w:960,h:100,font:FONT.display,size:52,color:'#ffecc9'}),0,1.54,.28);
  hall.add({
    id:'perceptron', object:o, pos:[-12,10.65], rot:2.25,
    title:'The Perceptron', date:'Teaching console, after a 1950s classifier', provenance:'Reconstruction with eight indicator lamps',
    short:'An early learning machine decided yes or no. A wrong answer changed how much weight it gave to the evidence.',
    long:[
      'A museum sorter receives eight crates. Each crate has a single measurement. Which ones belong in cold storage?',
      'This console reduces the perceptron to one input with a fixed weight and a movable threshold. A reading at or above the threshold lights a lamp. Correct a mistake and the threshold moves by one. In a larger perceptron, several input weights can change together.',
      'An attendant still had to tell the machine which answers were wrong. The catalogue lists the machine as automatic.',
    ],
    action:'Train the sorter', merge:true,
    widget(el) {
      el.innerHTML = '<p>Crates 5 through 8 need cooling. Correct a mistake to adjust the threshold by one. Watch the lamps on the console.</p><pre></pre><button>Correct a mistake</button><p class="small" role="status"></p>';
      let threshold = 2;
      const button = el.querySelector('button');
      function draw() {
        lamps.forEach((m,i) => m.color.set(i+1 >= threshold ? 0xffa566 : 0x443532).multiplyScalar(1.7));
        el.querySelector('pre').textContent = 'Crate    1 2 3 4 5 6 7 8\nCooling  ' + lamps.map((_,i) => i+1 >= threshold ? '●' : '·').join(' ');
        button.textContent = threshold === 5 ? 'Reset sorter' : 'Correct a mistake';
        el.querySelector('.small').textContent = threshold === 5 ? 'All eight correct. The threshold is now 5.' : 'Threshold ' + threshold + ' · Crate ' + threshold + ' is cooling unnecessarily.';
      }
      button.onclick = () => { threshold = threshold === 5 ? 2 : threshold+1; draw(); };
      draw();
      return () => lamps.forEach(m => m.color.set(0xffa566).multiplyScalar(1.7));
    },
  });
}

function samples(hall) {
  const o = plinth(1.42,.74,.88);
  const rand = rng(11);
  const tex = canvasTexture(1050, 840, c => {
    c.textAlign = 'center';
    for (let i=0; i<80; i++) {
      c.save();
      c.translate((i%10+.5)*105, (Math.floor(i/10)+.5)*105);
      c.fillStyle = i === 26 ? '#ff8848' : '#ccddee';
      c.fillRect(-49,-49,98,98);
      c.fillStyle = '#151629';
      c.font = '78px ' + FONT.hand;
      c.rotate((rand()-.5)*.52);
      c.scale(.6+rand()*.45,1);
      c.fillText(i === 26 ? '9' : String(i%10), 0, 26);
      c.restore();
    }
  });
  put(o,box(1.29,1.05,.07,M.frame),0,1.42);
  put(o,plane(1.25,1,screenMat(tex)),0,1.42,.037);
  for (let j=0; j<4; j++) put(o,paperStack(.22,.2,.041),-.45+.3*j,.89,.19);
  hall.add({
    id:'training-set', object:o, pos:[-13.15,3.05], rot:Math.PI/2, placard: { x: -1.08, z: .3 },
    title:'The Mislabeled Nine', date:'Digit samples, teaching replica, 1990s CE',
    provenance:'Museum education collection',
    short:'A tray of handwritten numbers, sorted by column. One nine has been filed under six.',
    long:[
      'Look at the orange square. The machine was told that every example in this column was a six. Somebody turned a card upside down.',
      'Training a classifier often began with people assigning labels to examples. A few bad labels might disappear into a large collection. A whole batch scanned upside down could teach a very different lesson.',
      'The only name on the box belonged to the engineer who trained the model. The people who sorted the cards left no signatures.',
    ],
  });
}

const pieces = ['re', 'turn', 'return', 'x', ' +', ' 1', ' ', '+', '1'];
function tokens(hall) {
  const o = plinth(1.32,.82,.91);
  for (let j=0; j<3; j++) for (let i=0; i<3; i++) {
    const x = (i-1)*.385, y = 1.01+(2-j)*.21;
    put(o,rbox(.365,.2,.27,.019,[M.steel,M.beige,M.copper][j]),x,y,0);
    put(o,label(pieces[j*3+i].replace(' ','·'),.35,.14,{ font: FONT.mono, color:'#10111e',size:86,w:470,h:188,pad:8 }),x,y,.137);
  }
  hall.add({
    id:'token-tray', object:o, pos:[-8.45,-12.88], rot:.23,
    title:'The Token Tray', date:'Vocabulary blocks, 2010s CE', provenance:'Reconstructed from a programming exercise',
    short:'A machine could read “return” in one piece or two. Both spell the same instruction.',
    long:[
      'Before a language model could read a program, a tokenizer cut the text into pieces and gave each piece a number. Even the spaces mattered.',
      'These blocks represent a tiny invented vocabulary. Compare it with one that knows single characters only. The same line of code can take up very different amounts of space in a model’s working context.',
    ],
    action:'Split a line of code', merge:true,
    widget(el) {
      el.innerHTML = '<p>Compare two toy vocabularies. Each dot in a token stands for a space.</p><label>Source line<input maxlength="58" value="return x + 1"></label><div class="choices"><button>Characters</button><button>Blocks</button></div><output></output><div class="tokens"></div>';
      const input = el.querySelector('input'), buttons = el.querySelectorAll('button');
      const vocabulary = [...pieces].sort((a,b) => b.length-a.length);
      let blocks = true;
      function draw() {
        buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i === Number(blocks))));
        let line = input.value;
        const tray = el.querySelector('.tokens');
        tray.replaceChildren();
        while (line) {
          const part = (blocks && vocabulary.find(p => line.startsWith(p))) || String.fromCodePoint(line.codePointAt(0));
          const tile = document.createElement('span');
          tile.textContent = part.replaceAll(' ', '·');
          tray.append(tile);
          line = line.slice(part.length);
        }
        const n = tray.childElementCount;
        el.querySelector('output').textContent = n + (n === 1 ? ' token' : ' tokens');
      }
      input.oninput = draw;
      buttons.forEach((b,i) => b.onclick = () => { blocks = !!i; draw(); });
      draw();
    },
  });
}

function modelCard(hall) {
  const o = plinth(1.08,.72,.86);
  const tex = canvasTexture(760, 960, c => {
    c.fillStyle = '#f4ecdc'; c.fillRect(0,0,760,960);
    c.fillStyle = '#3f2d80'; c.fillRect(0,0,760,114);
    c.fillStyle = '#fff'; c.font = '46px ' + FONT.display; c.fillText('MODEL CARD    /    04',54,75);
    c.fillStyle = '#201c29'; c.font = '54px ' + FONT.serif; c.fillText('Digit recognizer',54,210);
    c.font = '31px ' + FONT.mono;
    ['USE    Mail sorting', 'INPUT  Scanned digits', 'TEST   100 of each type'].forEach((s,i) => c.fillText(s,54,310+i*55));
    for (const [i,name,n] of [[0,'Printed',98],[1,'In pencil',72],[2,'Rotated',41]]) {
      c.fillStyle = '#282433'; c.fillText(name,54,548+i*104); c.fillText(n+'%',608,548+i*104);
      c.fillStyle = '#7252bf'; c.fillRect(54,570+i*104,n*6.5,21);
    }
    c.fillStyle = '#86261d'; c.fillText('NOT FOR MEDICAL USE',54,902);
  });
  put(o,box(.81,1.02,.04,M.darkWood),0,1.38);
  put(o,plane(.76,.96,screenMat(tex,.73)),0,1.38,.021);
  put(o,box(.28,.07,.05,M.steel),0,1.86,.025);
  hall.add({
    id:'model-card', object:o, pos: [-13.12, -2.2], rot: Math.PI/2,
    title:'The Model Card', date:'Evaluation record, after a 2019 proposal', provenance:'Illustrative results from the museum’s fictional post office',
    short:'The machine read printed digits beautifully. Someone finally asked how it did with pencil.',
    long:[
      'A large number at the top of a report could hide a small disaster near the bottom. Out of a hundred rotated digits, this sorter read only forty-one correctly.',
      'A model card recorded the intended use of a trained model, how it had been evaluated and where it struggled. This one gives separate results for three kinds of mail.',
      'When the hospital next door asked to borrow the sorter to read prescriptions, the reply was already on the page.',
    ],
  });
}

function review(hall) {
  const o = plinth(1.48,.8,.9);
  const tex = canvasTexture(1280,720,c=>{
    c.fillStyle='#101120'; c.fillRect(0,0,1280,720);
    c.font='36px '+FONT.mono;
    ['PATCH 32    /    proposed by assistant', '', '  def max_item(items):', '-     return max(items)', '+     best = 0', '+     for n in items:', '+         best = max(best, n)', '+     return best', '', '  PASS   [2, 7, 1]'].forEach((s,i)=>{
      c.fillStyle = i===3?'#ff8770':i>=4?'#76ead5':'#cccaff'; c.fillText(s,64,84+i*61);
    });
  });
  put(o,box(.12,.32,.12,M.steel),0,1.06);
  put(o,rbox(1.34,.78,.085,.028,M.frame),0,1.55);
  put(o,plane(1.28,.72,screenMat(tex,1.25)),0,1.55,.044);
  for (let i=0; i<3; i++) put(o,rbox(.21,.055,.145,.014,i===2?M.copper:M.beige),.27*(i-1),.934,.238);
  hall.add({
    id:'missing-test', object:o, pos: [-2.65, -13], rot: 0,
    title:'The Missing Test', date:'AI code review station, 2020s CE', provenance:'Reconstruction of a proposed patch',
    short:'The assistant rewrote a function that found the largest number. Its own test passed. Can you break it?',
    long:[
      'At first glance the patch worked. The machine had even supplied a test. The engineer who reviewed it wondered why the largest value started at zero.',
      'A program and a test written from the same mistaken assumption can agree perfectly. Choosing a case that challenges that assumption was one way to check a machine’s work.',
      'On the Ring, The Night Shift records what happened when a whole evening of changes was waiting for review at breakfast.',
    ],
    action:'Check the AI patch', merge:true,
    widget(el) {
      el.innerHTML='<p>Find a list where this patch returns the wrong maximum.</p><pre>best = 0\nfor n in items:\n    best = max(best, n)\nreturn best</pre><div class="choices"></div><p role="status"></p>';
      for (const list of [[1,7,2],[-5,0],[-8,-3]]) {
        const button=document.createElement('button');
        button.textContent='['+list.join(', ')+']';
        button.onclick=()=>{
          el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
          const expected=Math.max(...list), actual=Math.max(0,expected);
          el.querySelector('[role=status]').textContent=actual===expected ? 'Passed. Both versions return '+actual+'. Try another list.' : 'Caught it. The patch returned 0, but the largest item is −3. Start with the first item for a nonempty list.';
        };
        el.querySelector('.choices').append(button);
      }
    },
  });
}
