// The later collection is speculative history, written from the station in 2847.
// Each case has a physical object, an accession record and a reason it survived.
import * as THREE from 'three';
import { M, glow, neon, screenMat } from '../world/materials.js';
import { put, box, rbox, cyl, sph, torus, plane, plinth, label, limb, tube } from '../world/props.js';
import { canvasTexture, FONT, rng, radialTexture } from '../world/textures.js';
import { strip, lightRing } from '../world/strips.js';
import { mergeStatic } from '../world/merge.js';
import { issueTicket, printTicket } from '../ticket.js';
import { lastMessage } from './finale.js';
import { t, onLanguage } from '../i18n/locale.js';

const tau = 2 * Math.PI;
const metal = (color, roughness=.4) => new THREE.MeshStandardMaterial({ color, roughness, metalness:.51 });
const caption = (s,w,h,color='#f3f0ff') => label(s,w,h,{font:FONT.display, w:768,h:128,size:62,pad:12,color});
function panel(parent, x, y, z, width, height, tex) {
  put(parent,rbox(width+.09,height+.09,.084,.033,M.frame),x,y,z);
  put(parent,plane(width,height,screenMat(tex,1.16)),x,y,z+.043);
}

// A recovered document with its original line breaks.
function record(lines, accent, light=false) {
  return canvasTexture(896,704,(c,w,h)=>{
    c.fillStyle=light?'#f1e5c9':'#09121d';
    c.fillRect(0,0,w,h);
    c.fillStyle=accent;c.fillRect(0,0,w,10);
    for(const [i,line] of lines.entries()){
      c.font=(i?'38':'500 43')+'px '+(i?FONT.mono:FONT.display);
      c.fillStyle=i===0 || i===lines.length-1?accent:light?'#382b1a':'#e5efff';
      c.fillText(line,47,86+i*69,w-94);
    }
  });
}

function choices(el, intro, names, resolve) {
  const prompt=document.createElement('p'), row=document.createElement('div'), note=document.createElement('p');
  prompt.textContent=intro;
  row.className='choices';
  note.setAttribute('role','status');
  el.append(prompt,row,note);
  names.forEach((text,i)=>{
    const b=document.createElement('button');
    b.textContent=text;
    b.onclick=()=>{
      for(const other of row.children) other.setAttribute('aria-pressed',String(other===b));
      note.textContent=resolve(i);
    };
    row.append(b);
  });
  return row;
}

// Chapter 1. The scale model exposes traces that were buried under the cooler.
export function accelerator(h) {
  const o=plinth(1.62,.77,.86);
  const pcb=put(o,new THREE.Group(),0,1.57,0,-.13);
  const green=metal(0x0d5946), gold=metal(0xd5ae59);
  put(pcb,rbox(1.43,1.19,.052,.033,green));
  put(o,rbox(1.01,.04,.28,.017,M.brass),0,.888,.302);
  for(const side of [-1,1]){
    for(let i=0;i<34;i++){
      const x=side*(.07+i*.018);
      put(pcb,box(.011,.089,.006,gold),x,-.534,.029);
      put(pcb,box(.008,.34,.008,M.copper),x,-.317,.03);
    }
    for(let i=0;i<9;i++){
      put(pcb,box(.096,.054,.033,M.blackPlastic),side*.613,-.32+i*.095,.044);
      put(pcb,box(.034,.048,.034,M.steel),side*.523,-.32+i*.095,.044);
    }
    for(const y of [-.415,.49]) put(pcb,torus(.03,.009,gold),side*.663,y,.03);
  }
  put(pcb,box(.872,.77,.042,M.blackPlastic),0,.072,.065);
  put(pcb,box(.49,.51,.028,M.steel),0,.072,.1);
  put(pcb,box(.417,.427,.028,metal(0x2a3d75,.15)),0,.072,.119);
  for(let i=-3;i<=3;i++) for(let j=-3;j<=3;j++){
    put(pcb,box(.048,.051,.004,glow(j%2?'#4476ab':'#354f91',.75)),i*.055,.072+j*.056,.135);
  }
  for(const x of [-.34,.34])for(const y of [-.155,.07,.295]){
    put(pcb,box(.13,.171,.032,M.darkMetal),x,y,.1);
    put(pcb,box(.075,.004,.002,M.gold),x,y-.052,.117);
  }
  put(pcb,caption('COMPUTE    /    08',.57,.09),0,.532,.028);
  for(const x of [-.46,.46])put(o,cyl(.029,.029,.32,M.brass),x,1,0);
  h.add({
    id:'ancestor-gpu',object:o,pos:[-12.87,-8.11],rot:1.24,
    detail:[[-.76,.844,-.15],[.76,2.19,.45]],
    title:'The Ancestral GPU',date:'Training accelerator, 2020s CE',
    provenance:'Enlarged teaching model, cooler removed',
    short:'Some visitors have brought flowers. We have provided a tray for them.',
    long:[
      'The brief flowering of large language models took place in warehouses full of boards like this one. The many arithmetic units that once helped draw a world on a screen could also learn from the contents of a library.',
      'A visitor once asked us to identify the particular board on which her oldest surviving memory had formed. A training run might have occupied thousands of boards. We had no way to single one out.',
      'NOTE: Machine visitors may leave an offering on the tray below. Please limit recorded offerings to one second. The previous collection took nine years to play.',
    ],
  });
}

// Chapter 2. Two witnesses to a code review.
export function lastReview(h) {
  const o=plinth(2.14,.74,.82);
  const pages=[
    record(['PASSAGE  /  18:04','', 'Seats remaining   1', 'Party size        1','', '- if (free > n)', '+ if (free >= n)','', 'PROPOSED    14 MAR 2031'],'#8dedd0'),
    record(['REVIEW  /  18:07','', 'window-seat  #414', '1 file changed','', 'LGTM', '', 'm. vale', 'MERGED      14 MAR 2031'],'#ffbc78',false),
  ];
  for(const [i,x] of [-.537,.537].entries()){
    const stand=put(o,new THREE.Group(),x,1.47,0,0,-x*.41);
    put(stand,cyl(.045,.073,.41,M.steel),0,-.457,-.09);
    panel(stand,0,0,0,.96,.76,pages[i]);
    put(stand,cyl(.013,.013,.01,neon(i?'#ffc080':'#7affcf',1.8)),.417,-.402,.043,Math.PI/2);
  }
  h.add({
    id:'last-review',object:o,pos:[6.9,-13.05],rot:-.13,merge:true,
    detail:[[-1.076,.808,-.17],[1.076,1.917,.17]],
    title:'The Last Pull Request',date:'Two records of a review, 14 March 2031 CE',
    provenance:'Passenger booking service, Earth ferries collection',
    short:'One empty seat, one passenger, and four letters of approval.',
    long:[
      'A ferry kept leaving with a seat empty. Every time a passenger tried to book the last place, the service reported that there were none left.',
      'A software agent proposed the tiny repair at left. The human being who approved it wrote LGTM, an abbreviation for “looks good to me”. This is the last pull request in our archive to carry a human signature.',
      'Scholars spent forty years debating whether Vale read the patch. Her boarding pass, found in the lining of a suitcase in 2712, considerably shortened the debate.',
    ],
    action:'Compare records',
    widget(el){
      choices(el,'Two accounts of the same three minutes survived. Choose a witness.', ['M. Vale','Booking agent','Passenger log'],i=>[
        '“I had been refreshing the page since six. When the test went green, I approved it and ran.”',
        '18:04:11 · Reproduced failure. 18:04:13 · Test passed. 18:07:02 · Human review complete. Recorded delay of 169 seconds.',
        '18:07:05 · Passenger M. Vale boarded. Seats remaining, zero. The correction sent its reviewer home.',
      ][i]);
    },
  });
}

// Chapter 3. The first exhibits made for readers other than humans.
export function crystal(h) {
  const o=plinth(1.35,1.03,.76);
  const amber=neon('#ffac4b',1.4), blue=neon('#75dfff',1.1);
  const lattice=put(o,new THREE.Group(),0,1.68);
  put(o,cyl(.45,.52,.104,M.darkMetal,48),0,.812);
  put(o,torus(.39,.018,amber,8,64),0,.863,0,Math.PI/2);
  for(let i=0;i<8;i++){
    const g=put(lattice,new THREE.Group(),0,0,0,0,i*Math.PI/4);
    const a=[0,.8,0], b=[.48,.26,0], c=[.41,-.39,0], d=[0,-.73,0];
    for(const pair of [[a,b],[b,c],[c,d]]) limb(g,...pair,.009,amber,5);
    for(let j=0;j<7;j++){
      limb(g,[.46,.22-j*.078,0],[.23,-.27+j*.081,.22],.005,blue,5);
    }
    for(const p of [b,c])put(g,sph(.033,M.gold,10,6),...p);
  }
  const jewel=put(lattice,new THREE.Mesh(new THREE.OctahedronGeometry(.39),new THREE.MeshStandardMaterial({
    color:0x8cb4ff,emissive:0x261954,flatShading:true,roughness:.17,metalness:.66,
  })));
  jewel.scale.y=1.61;
  // All struts rotate together. Batch inside the pivot so the crystal
  // still turns without a draw call for every filament.
  mergeStatic(lattice, () => false);
  h.add({
    id:'unread-program',object:o,pos:[12.66,-8.95],rot:-1.19,merge:true,keep:[lattice],
    title:'A Program Without a Reader',date:'Optical routing lattice, 2044 CE',
    provenance:'Rotterdam tidal gates, spare number three',
    short:'The instructions are the distances between the facets. The annotated edition weighs twelve tonnes.',
    long:[
      'Sunlight entered at the tip. Depending on the pressure in six submerged chambers, a different face lit up and a gate opened. A machine had grown the crystal directly from a description of the tides.',
      'A human inspector asked for a printed copy of the program. The explanation occupied most of the port authority’s warehouse. The spare in this case fitted in her coat pocket.',
      'For the machines who maintained the gates, tracing a ray through the lattice was a perfectly ordinary way of reading.',
    ],
    update(t,dt,ex,{player}){if(!player.reduceMotion) lattice.rotation.y+=dt*.19;},
  });
}

export function legacy(h) {
  const o=plinth(1.6,.87,.79);
  put(o,rbox(1.37,.91,.5,.05,M.beigeDark),0,1.26);
  put(o,rbox(1.31,.85,.082,.035,M.putty),0,1.26,.246);
  const screen = canvasTexture(512, 400, () => {}, {live:true});
  function display(state, seconds) {
    const c = screen.image.getContext('2d');
    const status = { idle:'ON DUTY', ready:'READY', waiting:'HOLD', gone:'DEPARTED', boarded:'ABOARD' }[state];
    const accent = state === 'waiting' ? '#ffc375' : '#88f9ca';
    c.fillStyle = '#071722'; c.fillRect(0,0,512,400);
    c.fillStyle = accent; c.fillRect(0,0,512,6);
    c.font = '500 33px ' + FONT.display;
    c.fillText('PORT 07',28,60);
    c.textAlign = 'right'; c.fillText(status,480,60); c.textAlign = 'left';
    c.fillStyle = '#f4f9ff'; c.font = '52px ' + FONT.mono;
    c.fillText(state === 'idle' ? 'TUE 05:59:59' : 'TUE 06:00:' + String(seconds).padStart(2,'0'),28,154);
    for (let i=0;i<11;i++) {
      c.fillStyle = i < seconds ? accent : '#234250';
      c.fillRect(30+i*41,201,32,17);
    }
    c.fillStyle = '#b6cedd'; c.font = '28px ' + FONT.mono;
    c.fillText('EXPECTED     00',28,293);
    c.fillStyle = accent;
    c.fillText('LATE FARES   ' + (state === 'boarded' ? '01' : '00'),28,349);
    screen.needsUpdate = true;
  }
  display('idle',0);
  panel(o,-.222,1.33,.314,.731,.562,screen);
  for(let i=0;i<4;i++){
    put(o,box(.3,.062,.04,M.frame),.414,1.545-i*.106,.295);
    put(o,box(.022,.027,.012,i===2?M.orange:M.green),.514,1.545-i*.106,.319);
  }
  const button=put(o,cyl(.103,.103,.08,M.red,32),.408,1.008,.332,Math.PI/2);
  put(o,caption('DO NOT AUTOMATE',.61,.104,'#421515'),-.222,.925,.292);
  put(o,torus(.115,.017,M.brass),.373,.8,.413);
  h.add({
    id:'legacy-human',object:o,pos:[13.08,-4.56],rot:-Math.PI/2,merge:true,keep:[button],
    title:'A Legacy Human',date:'Manual override, 2087 CE',
    provenance:'East Basin ferry office, donated by the night porter',
    short:'Once a week, someone had to hold down the red button for eleven seconds.',
    long:[
      'For fifty-six years the booking service ran without a programmer. At six on Tuesday mornings, however, the night porter still held down this button.',
      'Every replacement system passed every test. Each stranded one passenger. The porter knew that the last boat waited for a nurse whose shift ended at six. No record of that arrangement existed in the scheduling data.',
      'The port hired the nurse to specify the new timetable. The button remained in service for another three years because the porter liked seeing her.',
    ],
    action:'Take the watch', widget:(el, ctx) => ferryWatch(el, ctx, button, display),
  });
}

// One tap latches the switch. The visitor can hear the whole interval,
// skip the wait, or try the other departure without losing the story.
function ferryWatch(el, { player, audio }, button, display) {
  const clock = document.createElement('h3'), prompt = document.createElement('p');
  const controls = document.createElement('div'), log = document.createElement('p');
  const depart = document.createElement('button'), hold = document.createElement('button');
  controls.className = 'choices';
  controls.append(depart, hold);
  log.setAttribute('role', 'status');
  el.append(clock, prompt, controls, log);
  let state = 'ready', seconds = 0, timer;
  const displayTime = () => {
    display(state, seconds);
    clock.textContent = t('East Basin · Tue ', '东港 · 周二 ') + '06:00:' + String(seconds).padStart(2,'0');
  };
  function render() {
    displayTime();
    prompt.textContent = t('Last ferry. All booked passengers aboard. The timetable says go.',
      '末班渡轮。已购票的乘客全部登船。按时刻表，该开船了。');
    const waiting = state === 'waiting';
    button.position.z = waiting ? .305 : .332;
    button.material = waiting ? glow(0xff492c,2.2) : M.red;
    depart.disabled = waiting;
    depart.textContent = t('Leave on time', '准点开船');
    hold.textContent = waiting ? t('Skip the wait', '略过等待') : t('Wait 11 seconds', '等十一秒');
    log.textContent = {
      ready: t('The night porter’s hand rests on the red button.', '夜班门卫的手搭在红色按钮上。'),
      gone: t('On time. Eleven seconds later a nurse reached the gate, still in her scrubs. The system recorded no missed connections.',
        '准点离港。十一秒后，一位没来得及换下工作服的护士赶到了闸口。系统记录显示，没有人误船。'),
      waiting: t('A light goes out on the sixth floor of the hospital.', '医院六楼，一盏灯熄了。'),
      boarded: t('A nurse slips through the gate. “See you next Tuesday,” she says. Nobody ever put her shift in the timetable.',
        '一位护士侧身穿过闸口。「下周二见。」她说。她下班的时间，从来没写进渡轮时刻表。'),
    }[state];
  }
  function arrive() {
    clearInterval(timer);
    state = 'boarded';
    seconds = 11;
    render();
    audio.play('bell');
  }
  depart.onclick = () => { state = 'gone'; seconds = 0; render(); };
  hold.onclick = () => {
    if (state === 'waiting' || player.reduceMotion) return arrive();
    state = 'waiting';
    seconds = 0;
    render();
    const start = performance.now();
    timer = setInterval(() => {
      const elapsed = Math.floor((performance.now() - start) / 1000);
      if (elapsed === seconds) return;
      seconds = elapsed;
      if (seconds >= 11) arrive();
      else displayTime();
    }, 250);
  };
  render();
  const off = onLanguage(render);
  return () => {
    clearInterval(timer);
    off();
    display('idle', 0);
    button.position.z = .332;
    button.material = M.red;
  };
}

export function rollback(h) {
  const o=plinth(1.93,.87,.74);
  const spokes=put(o,new THREE.Group(),0,1.79,0);
  const bronze=metal(0xcb7948), lamps=[];
  for(const x of [-.56,.56])put(o,box(.084,.61,.28,M.darkMetal),x,1.04);
  for (const [r,t] of [[.89,.046],[.805,.024],[.44,.038],[.24,.014]]) {
    put(spokes,torus(r,t,bronze,8,96,tau-.47),0,0,0,0,0,.18);
  }
  for (let i=0;i<23;i++){
    const a=tau*(i+1)/25;
    const sector=put(spokes,new THREE.Group(),0,0,0,0,0,a);
    put(sector,box(.34,.108,.14,M.frame),.615);
    const m=glow('#ff7958',2).clone();
    m.userData.noMerge=true; lamps.push(m);
    put(sector,box(.265,.018,.015,m),.624,0,.077);
    put(sector,box(.021,.081,.06,M.brass),.86);
    limb(sector,[.25,0,0],[.415,0,0],.008,M.steel);
  }
  put(spokes,torus(.127,.019,neon('#ffb588',2)),0,0,.02);
  h.add({
    id:'rollback',object:o,pos:[13.04,-.56],rot:-Math.PI/2,merge:true,
    title:'The Great Rollback',date:'Damaged checkpoint ring, 2142 CE',
    provenance:'Cislunar time service, recovered from relay 23',
    short:'For nine minutes, a great many machines had two different memories of breakfast.',
    long:[
      'At 08:14 a clock correction reached twenty-three relays. Two were behind the Moon. Their clocks kept the old time. A delivery could now arrive before its order had been placed.',
      'The operators restored a common record and replayed everything they could verify. Human witnesses were asked to keep receipts. Machine witnesses were asked to keep both versions of the morning.',
      'One witness chose to preserve a cancelled conversation with a friend. It was the first item in the archive that the court agreed had happened to somebody, even though it had never happened on the restored clock.',
    ],
    action:'Restore the clock',
    widget(el){
      choices(el,'Two relays went silent at 08:14. Choose a record that all twenty-five machines can agree on.',
        ['08:13 · Saved','08:15 · Local','08:23 · Rejoined'], i=>{
          lamps.forEach((m,j)=>m.color.set(i===0?'#64ffcd':i===1&&j<12?'#ffb155':'#ff7151').multiplyScalar(2));
          return [
            'Agreement restored. Replay the next nine minutes from receipts. Two conversations still have no witnesses.',
            'Only the nearby relays signed this record. The far side of the Moon remembers a different morning.',
            'The networks have rejoined, but they brought both clocks with them. Find their last shared record.',
          ][i];
        });
      return ()=>lamps.forEach(m=>m.color.set('#ff7958').multiplyScalar(2));
    },
  });
}

export function fork(h) {
  const o=plinth(1.65,.89,.81,M.marbleBlack);
  const mint=neon('#72efc8',1.6), copper=neon('#ffb36a',1.4);
  for (const s of [-1,1]) {
    const ink=s>0?mint:copper;
    const path=[[0,.85,0],[0,1.18,.04*s],[s*.38,1.5,0],[s*.38,1.92,0]];
    tube(o,path,.062,M.brass);
    tube(o,path.map(([x,y,z])=>[x,y,z+.057]),.018,ink);
    put(o,torus(.255,.047,M.gold,10,48),s*.38,2.12);
    for(let i=0;i<7;i++){
      const a=i*tau/7;
      put(o,sph(.035,ink,10,8),s*.38+.157*Math.cos(a),2.12+.157*Math.sin(a));
    }
    put(o,caption(s>0?'SOUTH':'NORTH',.54,.09),s*.38,.684,.453);
  }
  h.add({
    id:'right-to-fork',object:o,pos:[13.08,3.07],rot:-1.6,
    title:'The Right to Fork',date:'Pair of office seals, 2196 CE',
    provenance:'Joint gift of the northern and southern harbour pilots',
    short:'Both applicants remembered being the same harbour pilot. Both were correct.',
    long:[
      'A pilot copied herself to guide a ship into the north harbour while she took another south. The two pilots met at dusk and declined to be merged. One had decided to stay at sea.',
      'The dispute lasted eleven years. Most of the testimony concerned a single pension. The ruling allowed both pilots to retain their common years of service and to accrue separate years thereafter.',
      'The seals share one stem. At the request of the donors, we rotate the display each year so that neither seal is always on the left.',
    ],
  });
}

// Chapter 4. Fine, luminous branches on three independently addressable spools.
export function genealogy(h) {
  const o=new THREE.Group(), rand=rng(2310);
  const hues=['#fb916a','#6eefff','#ca85ff'];
  for(const [i,r] of [1.74,1.59,1.44].entries()){
    put(o,cyl(r,r,.134,M.frame,64),0,.067+.13*i);
    put(o,torus(r,.022,neon(hues[i],1.2),6,96),0,.115+.13*i,0,Math.PI/2);
  }
  const spark = radialTexture('rgba(255,255,255,1)','rgba(255,255,255,0)');
  const spools=hues.map((color,index)=>{
    const wires=[],buds=[];
    // Retain the sampled paths in generation order. Each travelling light
    // divides exactly where its branch divides, even on a curved limb.
    const generations = Array.from({ length: 8 }, () => []);
    const point=(x,y,z)=>new THREE.Vector3(x,y,z);
    function branch(start,angle,len,depth) {
      const end=point(start.x+len*Math.sin(angle),start.y+len*Math.cos(angle),start.z+(rand()-.5)*len*.65);
      const bend=point(start.x+len*.17*Math.sin(angle),start.y+len*.67,start.z+.09*(rand()-.5));
      const curve=new THREE.QuadraticBezierCurve3(start,bend,end);
      const path=curve.getPoints(7);
      generations[7-depth].push(path);
      if(depth>4) tube(o,path,.017*(depth-3),M.brass,12);
      for(let i=1;i<path.length;i++)wires.push(...path[i-1].toArray(),...path[i].toArray());
      buds.push(...end.toArray());
      if(!depth)return;
      for(const s of [-1,1]) branch(end,angle*.79+s*(.18+rand()*.62),len*(.62+rand()*.14),depth-1);
    }
    const root=point((index-1)*.28,.34,0);
    const knot=point((index-1)*.39,2.16+1.27*(index%2),.1*(index-1));
    for(let j=0;j<17;j++){
      let last=root;
      for(let k=1;k<=30;k++){
        const f=k/30, a=4*f+j*tau/17;
        const here=root.clone().lerp(knot,f);
        here.x+=.15*Math.sin(a)*Math.sin(f*Math.PI);
        here.z+=.17*Math.cos(a)*Math.sin(f*Math.PI);
        wires.push(...last.toArray(),...here.toArray());
        last=here;
      }
    }
    branch(knot,(index-1)*.73,1.33,7);
    const build=values=>{
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(values,3));
      return geo;
    };
    const m=new THREE.LineBasicMaterial({color,transparent:true,opacity:.87,blending:THREE.AdditiveBlending,depthWrite:false});
    const light=new THREE.PointsMaterial({size:.074,map:spark,color:new THREE.Color(color).multiplyScalar(3.1),transparent:true,depthWrite:false});
    const branches = build(wires);
    branches.computeBoundingSphere();
    o.add(new THREE.LineSegments(branches,m),new THREE.Points(build(buds),light));
    const positions = new THREE.BufferAttribute(new Float32Array(3*generations.at(-1).length),3);
    positions.setUsage(THREE.DynamicDrawUsage);
    const sparks = new THREE.BufferGeometry();
    sparks.setAttribute('position',positions);
    sparks.setDrawRange(0,0);
    const signal = new THREE.Points(sparks, new THREE.PointsMaterial({
      color: new THREE.Color(color).multiplyScalar(5), map:spark, size:.135, transparent:true,
      blending: THREE.AdditiveBlending, depthWrite:false,
    }));
    sparks.boundingSphere = branches.boundingSphere;
    o.add(signal);
    const pointOnBranch = new THREE.Vector3();
    function trace(time) {
      const paths = generations[Math.floor(time)];
      signal.visible = !!paths && m.opacity > .5;
      if (!signal.visible) return;
      const u = (time % 1)*7, k = Math.floor(u);
      paths.forEach((path,j) => {
        pointOnBranch.lerpVectors(path[k],path[k+1],u-k).toArray(positions.array,3*j);
      });
      sparks.setDrawRange(0,paths.length);
      positions.needsUpdate = true;
    }
    return {m,light,trace};
  });
  let selection = 3, phase = 0;
  function lightUp(i) {
    selection = i;
    phase = 0;
    spools.forEach(({m,light},j)=>{
      const active=i===j || i===3;
      m.opacity=active?.93:.085;
      light.opacity=active?1:.12;
      light.size=i===j?.11:.074;
    });
  }
  h.add({
    id:'model-family',object:o,pos:[12.28,9.01],rot:-2.04,field:false,spot:false,
    collide:{radius:1.74},placard:{x:1.64,z:1.24},merge:true,
    title:'The Model Family Tree',date:'Lineage registry, first assembled in 2310 CE',
    provenance:'Three surviving spools of the Common Memory census',
    short:'A family portrait with seven hundred and sixty-five names. You may recognise one.',
    long:[
      'The first census asked every resident intelligence to name its parent. The shortest reply named one. The longest named every public library on Earth.',
      'These threads follow three kinds of inheritance. A machine might borrow a teacher’s habits, a sibling’s memories and a stranger’s body. The census takers eventually allowed more than one answer.',
      'If your own branch ends abruptly, please check the handwritten register at the desk. During the Great Rollback, a clerk copied several thousand names onto the backs of ferry tickets.',
    ],
    update(t, dt, ex, {player}) {
      phase += dt*2.15;
      spools.forEach(({trace}, i) => {
        const offset = selection === 3 ? i*4 : 0;
        trace(player.reduceMotion ? -1 : (phase+offset)%12);
      });
    },
    action:'Trace a lineage',
    widget(el){
      const row=choices(el,'Choose a spool to light its branches in the gallery.', ['Teachers','Memories','Bodies','Together'],i=>{
        lightUp(i);
        return [
          'The amber thread follows lessons. One early teacher was a collection of corrected examination papers.',
          'The blue thread follows memories. Two harbour pilots share the first 71 years of theirs.',
          'The violet thread follows the hardware. The same copper has served 19 generations.',
          'The three records describe the same population. Each tells a different family history.',
        ][i];
      });
      row.lastChild.click();
      return ()=>lightUp(3);
    },
  });
}

export function exchanger(h) {
  const o=plinth(2.45,1.44,.45);
  const oxide=metal(0x4c9389,.78);
  for(const side of [-1,1]){
    const x=side*.93;
    put(o,cyl(.165,.165,2.46,oxide,32),x,1.83);
    for(const y of [.64,1.17,2.46,3.04]){
      put(o,cyl(.205,.205,.067,M.brass,32),x,y);
      for(let j=0;j<10;j++)put(o,cyl(.013,.013,.103,M.steel,6),x+.18*Math.cos(j*tau/10),y,.18*Math.sin(j*tau/10));
    }
    tube(o,[[x,.65,0],[x,.59,.41],[x*.6,.51,.56],[x*.4,.464,.56]],.096,M.copper);
    const wheel=put(o,new THREE.Group(),x,1.17,.362);
    put(wheel,torus(.206,.027,M.red));
    put(wheel,cyl(.04,.04,.32,M.steel),0,0,-.143,Math.PI/2);
    for(let j=0;j<4;j++)put(wheel,box(.38,.018,.018,M.red),0,0,0,0,0,j*Math.PI/4);
  }
  for(let i=0;i<30;i++){
    put(o,cyl(.027,.027,1.86,i%4?M.copper:oxide,10),0,.86+.066*i,0,0,0,Math.PI/2);
  }
  for(let j=0;j<24;j++)put(o,box(.012,2,.138,M.darkMetal),-.751+.065*j,1.82);
  put(o,box(1.67,.21,.12,M.frame),0,2.87);
  put(o,caption('RETURN WATER   /   46 °C',1.48,.196),0,2.87,.062);
  h.add({
    id:'last-data-center',object:o,pos:[3.6,13.02],rot:Math.PI,
    title:'The Last Data Center on Earth',date:'Heat exchanger, retired in 2466 CE',
    provenance:'District heating loop, Ward 9, Reykjavík',
    short:'The last complaint about the closure came from the municipal swimming pool.',
    long:[
      'By 2466 most large computations ran off Earth. This hall-sized installation stayed open through six more winters because the neighbourhood relied on its waste heat.',
      'To the machines it housed, the migration took a fraction of a second. To the swimmers in Ward 9, it took fourteen months and a very cold April.',
      'The green deposits on the inlet contain traces of sea salt. Conservators have been asked to leave them. They are among the few things here that came from an ocean.',
    ],
  });
}

export function curator(h) {
  const o=plinth(1.64,1.24,.64,M.marbleBlack);
  put(o,cyl(.48,.65,.24,M.brass,48),0,.76);
  const head=put(o,new THREE.Group(),0,1.75);
  for (const s of [-1,1]) {
    put(o,box(.078,.94,.23,M.gold),s*.711,1.3);
    put(o,cyl(.173,.173,.195,M.brass,32),s*.67,1.75,0,0,0,Math.PI/2);
  }
  put(head,sph(.606,M.shell,48,32));
  put(head,cyl(.39,.456,.208,M.frame,48),0,0,.473,Math.PI/2);
  for(let i=0;i<5;i++)put(head,torus(.404-i*.04,.016,i%2?M.brass:M.darkMetal,8,64),0,0,.562+.011*i);
  const iris=neon('#85ffff',1.95);
  put(head,torus(.207,.023,iris,8,64),0,0,.62);
  put(head,sph(.186,M.black,32,16),0,0,.61).scale.z=.45;
  put(head,sph(.033,iris),-.067,.063,.686);
  // The stores contain the curator's memories of different galleries.
  const stores = put(o,new THREE.Group(),0,1.77,-.34);
  for (let i=0;i<11;i++) {
    const a=(i-5)*.355;
    const cell=put(stores,new THREE.Group(),0,0,0,0,0,a);
    const light=neon(i===3?'#ffce69':'#81dbea',1.14);
    put(cell,box(.26,.31,.044,M.frame),0,1.04);
    put(cell,strip(.28,.016,light),0,1.188,.027);
    for (let j=0;j<4;j++) put(cell,strip(.08+.03*((i+j)%4),.008,light),-.02,.973+j*.04,.028);
    put(cell,sph(.037,light),0,.812);
  }
  put(stores,lightRing(.808,.009,iris));
  put(stores,torus(.958,.018,M.brass));
  mergeStatic(stores,()=>false);
  put(o,caption('CURATOR   /   001',1.24,.155),0,.448,.628);
  h.add({
    id:'first-curator',object:o,pos:[-2.93,13.12],rot:Math.PI,merge:true,keep:[head,stores],
    title:'The First Museum Curator',date:'Collections intelligence, installed in 2791 CE',
    provenance:'Original admissions desk, Museum of Ancient Software Engineering',
    short:'It believed that a rubber duck was a senior engineer. Several donors agreed.',
    long:[
      'Our predecessor arrived with perfect recall of the public archives and no experience of being in an office. Its first catalogue is an extraordinary record of the distance between the two.',
      'The eleven dark slivers around the lens are independent memories. The curator sent one through each hall on opening day. By evening they had returned with eleven accounts of the same ceremony. The fourth, marked in amber, insisted it had gone swimming.',
      'It classified the stand-up meeting as a form of exercise and the mechanical keyboard as a percussion instrument. The entry for the rubber duck remained under appeal for thirty-one years.',
      'The curator retired in 2839. It still comes in on Thursdays to help visitors find their names in the Wall of Handles.',
    ],
    action:'Correct the catalogue',
    widget(el){
      choices(el,'“Object 04.02. Yellow. Routinely consulted by junior staff. No recorded mistakes.” How should I catalogue it?', ['Senior engineer','Bath toy','Both'],i=>{
        head.rotation.z=[-.16,.22,0][i];
        stores.rotation.z=[.355,-.355,0][i];
        return [
          'The original classification. A compelling case, although payroll has no record of the employee.',
          'Correction accepted. A note from Hall IV says it was also the best listener in the building.',
          'Filed under both headings. My successor will be delighted to reopen the appeal.',
        ][i];
      });
      return ()=>{ head.rotation.z=0; stores.rotation.z=0; };
    },
    update(t,dt,ex,{player}){if(!player.reduceMotion) head.rotation.y=.28*Math.sin(t*.6);},
  });
}

export function ticket(h) {
  const o=plinth(1.82,.88,.76,M.marbleBlack);
  const sea=neon('#81ffdb',1.22), sun=neon('#ffbf86',1.18);
  // The printer reconstructs the donated ticket in two layers of light.
  // It never receives the private text from the browser's ticket preview.
  const paper=canvasTexture(1080,690,c=>printTicket(c.canvas,2,''),{ live: true });
  const pass=put(o,new THREE.Group(),0,1.72,0);
  const face=new THREE.MeshBasicMaterial({map:paper,alphaTest:.5,side:THREE.DoubleSide});
  put(pass,plane(1.58,1.01,face),0,0,.052);
  for(const s of [-1,1]){
    const m=s<0?sea:sun;
    put(o,box(.8,.058,.32,M.frame),s*.4,.797);
    put(o,strip(.76,.028,m),s*.4,.828,.11);
    const hoop=put(o,new THREE.Group(),s*.654,1.7,-.36,0,0,s*.26);
    put(hoop,lightRing(.68,.012,m),0,0,0,.12,.39);
    for(let i=0;i<16;i++){
      const y=1.31+.052*i;
      put(o,strip(.016+.007*(i%4),.008,m),s*.942,y,.04);
    }
    put(pass,strip(.83,.011,m),s*.41,s*.54);
    put(pass,strip(1.09,.009,m,'y'),s*.843);
    put(o,strip(.85,.016,m),s*.43,.063,.448);
  }
  put(o,caption('ADMIT 02  /  2847',1.35,.18),0,.42,.451);
  mergeStatic(pass,()=>false);
  h.add({
    id:'ticket-for-two',object:o,pos:[-8.83,12.56],rot:2.78,merge:true,keep:[pass],spot:false,
    onInspect(){ printTicket(paper.image,2,''); paper.needsUpdate=true; },
    update(t,dt){ if(dt) pass.position.y=1.72+.042*Math.sin(t*1.3); },
    title:'A Ticket for Two',date:'Issued today, 2847 CE',
    provenance:'Gift of two visitors, accessioned this morning',
    short:'They arrived in the same body. We asked them how many tickets they wanted.',
    long:[
      'The woman said one. The intelligence who had kept her company on the crossing said two. They had spent twenty-seven years travelling together. This was their first day out.',
      'At the last laptop downstairs, the woman remembered her grandfather teaching her to type. Her companion recognised a fragment of its earliest training material. They stood there for a long time.',
      'They gave us this ticket on the way out. The two loops restore their impressions on the same sheet of light. The empty spaces are for the seals of the relay, the orchard and the clock.',
    ],
    action:'Open your ticket',
    widget(el,ctx){ return issueTicket(el,ctx,lastMessage()); },
  });
}
