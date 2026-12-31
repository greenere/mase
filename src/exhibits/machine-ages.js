// Three maintenance jobs preserved as working models from the outer settlements.
import * as THREE from 'three';
import { M, neon } from '../world/materials.js';
import { put, box, cyl, sph, torus, limb, label } from '../world/props.js';
import { lightRing, lightTube } from '../world/strips.js';
import { mergeStatic } from '../world/merge.js';
import { FONT } from '../world/textures.js';
import { shiftTask } from '../shift.js';

const pi = Math.PI, tau = 2*pi;
const frost = '#9beaff', apricot = '#ffb470', mint = '#83ffce', violet = '#b099ff';

// A low optical table. The dates are etched in the front, readable even when
// the floating museum labels are retracted for a photograph.
function table(radius, date, color) {
  const o = new THREE.Group();
  for (const [r, h, y, mat] of [[1,.095,.048,M.frame],[.92,.024,.11,M.brass],
    [.81,.26,.24,M.marbleBlack],[.89,.032,.39,M.steel],[.94,.055,.433,M.frame]]) {
    put(o, cyl(radius*r, radius*r, h, mat, 64), 0, y);
  }
  for (const r of [.71,.92]) put(o,lightRing(r*radius,.009,neon(color,1.15)),0,.467,0,pi/2);
  put(o, label(date,.72,.14,{font:FONT.display,size:54,w:768,h:144,color}),0,.249,.82*radius);
  return o;
}

export function relay(hall) {
  const o = table(.93, 'SOL    /    2521', apricot);
  const packets = [];
  // A split collector for each star, built from overlapping gold foil vanes.
  for (const side of [-1,1]) {
    const color = side < 0 ? apricot : frost;
    const sun = put(o,new THREE.Group(),side*.85,1.66+side*.35,0,0,side*.24,-.3);
    put(sun, sph(.212,neon(color,2.6),40,24));
    put(sun, sph(.267,M.glass,40,24));
    for (let j=0;j<3;j++) put(sun,lightRing(.312+.062*j,.009,neon(color,.93)),0,0,0,.55*j,0,j*.51);
    for (let i=0;i<23;i++) {
      const a = i*tau/23;
      if (Math.sin(a)*side > .82) continue;
      const vane = put(sun,new THREE.Group(),0,0,0,0,0,a);
      const r = .53+.083*Math.cos(4*a);
      put(vane, box(.105,.28,.028,i%2?M.brass:M.steel),0,r,0,.28,.35);
      put(vane, box(.063,.21,.012,M.marbleBlack),0,r,.025,.28,.35);
      put(vane, box(.064,.02,.025,neon(color,1.3)),0,r+.132,.052,.28);
    }
    const base = [.37*side,.48,0], tip = [side*.85,1.2+side*.35,0];
    limb(o,base,tip,.045,M.steel);
    put(o,cyl(.115,.14,.083,M.brass),base[0],.51);
  }
  const paths = [apricot, mint, frost].map((color,i) => {
    const pts = [[-.85,1.31,0],[-.39,1.42+(i-1)*.34,.09],[.39,1.91+(i-1)*.34,.09],[.85,2.01,0]];
    o.add(lightTube(pts,.008,neon(color,.74),28));
    const packet = new THREE.Mesh(new THREE.OctahedronGeometry(.067),neon(color,2));
    packets.push(packet);
    o.add(packet);
    return new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
  });
  let phase = 0, sent = null;
  function pose() {
    packets.forEach((p,i)=>{
      const u = sent === null ? (phase+i/3)%1 : i < sent ? .82 : .18;
      paths[i].getPointAt(i === 2 ? 1-u : u,p.position);
    });
  }
  pose();
  hall.add({
    id:'long-patch', idleGlow:.18, title:'The Eight-Year Patch', date:'Pair of courier sails, 2521 CE',
    object:o, pos:[3.74,7.12], rot:-.45, collide:{radius:.94}, merge:true, keep:packets,
    accent:apricot, spot:false, provenance:'Scale model from the Larkspur relay school',
    short:'The engineer who sent the first packet had retired by the time the reply came back.',
    long:[
      'The two lights stand for ports four light-years apart. A pilot could wake in either port with a map written in the other’s alphabet. For a while, the sign for a safe berth in one meant a flooded shaft in the other.',
      'Both ports had to learn to read the new maps while ships carrying the old ones were still in flight. Each pulse here stands for four years of waiting. The pale return pulse was the last pilot confirming she had arrived.',
      'We found a dent in the blue sail. For forty years pupils had been pressing it to hurry the reply.',
    ],
    update(t,dt){ if (sent === null && dt) { phase = (phase+dt*.13)%1; pose(); } },
    action:'Dispatch a patch',
    widget(el,ctx,ex){
      const task = shiftTask(el,ctx,ex,'Two ports, four light-years apart. Switch their maps to a new alphabet without stranding a pilot. Choose the next order.');
      const steps = ['Install a reader for both maps','Issue the new maps','Retire the old reader'];
      const replies = ['Both ports can read either alphabet. The mapmakers are waiting.',
        'New maps issued. Eight years later, the last ship carrying an old map has checked in.',
        'No ship lost. The blue sail carries the final receipt.'];
      const buttons = [];
      function start(){
        sent = 0; pose();
        buttons.forEach(b=>{ b.disabled=false; });
        task.status('Year 0  /  A ship is approaching with an old map.');
      }
      for (const i of [1,2,0]) buttons[i] = task.button(steps[i],()=>{
        if (i !== sent) {
          task.status(i===1 ? 'The far port cannot read that map yet. Give it a reader first.' :
            'An old map is still in flight. Keep both readers until the last ship checks in.');
          return;
        }
        buttons[i].disabled=true;
        sent++; pose();
        task.status(replies[i], sent===3);
      });
      task.button('Start over',start);
      start();
      return ()=>{ sent=null; pose(); };
    },
  });
}

// Each branch is a different executable tissue. Fine vein loops stay visible
// from the back of the case, where the gallery light passes through the leaves.
export function orchard(hall) {
  const o = table(1.02,'PELAGOS    /    2673',mint);
  const banks = [
    ['Tides',3,'tide',frost],['Names',2,'name',violet],
    ['Heat',3,'heat',apricot],['Estuary',2,'tide + heat',mint],
  ];
  const boughs = [];
  for (let i=0;i<4;i++){
    const color = banks[i][3], live = neon(color,1.25);
    const bush = put(o,new THREE.Group(),0,.49,0);
    const mat = new THREE.MeshStandardMaterial({color:new THREE.Color(color).multiplyScalar(.48),emissive:color,emissiveIntensity:.06,
      roughness:.29,metalness:.37,side:THREE.DoubleSide});
    const x = [-.83,-.28,.31,.83][i], y = [1.28,1.98,1.78,1.07][i];
    const trunk = [[x*.39,0,0],[x*.26,y*.28,.11],[x*.43,y*.49,0],[x*.72,y*.745,0],[x,y,0]];
    bush.add(lightTube(trunk,.029,live));
    for(let k=0;k<9;k++){
      const t = k/9, a = k*2.4+i;
      const p = new THREE.Vector3(x*(.43+.57*t), y*(.49+.51*t),0);
      const leaf = put(bush,new THREE.Group(),p.x,p.y,p.z,0,a,.19+.78*(1-t));
      const size = .48+.23*Math.sin(k*pi/9);
      const pts = [];
      for (let j=0;j<=14;j++){
        const u=j/14, w=.125*Math.sin(pi*u)**.79, z=.096*Math.sin(tau*u);
        pts.push(-w,u*size,z, 0,u*size,z+.05*Math.sin(pi*u), w,u*size,z);
      }
      const g = new THREE.BufferGeometry(), idx=[];
      for(let j=0;j<14;j++) for (const n of [3*j,3*j+1]) idx.push(n,n+1,n+3,n+3,n+1,n+4);
      g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      g.setIndex(idx);g.computeVertexNormals();
      leaf.add(new THREE.Mesh(g,mat));
      for (const n of [0,1,2]) leaf.add(lightTube(Array.from({length:8},(_,j)=>pts.slice(18*j+3*n,18*j+3*n+3)),n===1?.009:.005,live,16));
      put(leaf,sph(.023,live),0,size);
    }
    put(bush,cyl(.107,.158,.134,M.brass),x*.39,.064);
    mergeStatic(bush,()=>false);
    boughs.push(bush);
  }
  hall.add({
    id:'compiler-orchard', idleGlow:.18, orbit: 'full', title:'The Compiler Orchard', date:'Winter cutting, 2673 CE',
    object:o,pos:[-3.12,6.98],rot:.5,merge:true,keep:boughs,collide:{radius:1.06},
    accent:mint,spot:false,provenance:'Pelagos tidal archive, moon of a wandering planet',
    short:'Each spring the harbour grew its software again. This cutting still knows the names of the boats.',
    long:[
      'After Pelagos lost its star, the harbour stored its programs in the veins of salt leaves. A bud grew along the path of a calculation. The pattern of the veins told the next bud where to begin.',
      'A winter cutting could carry four measures of sap through the dark. The original gardeners saved the tides and the heating schedule. When the boats returned, the harbour addressed each of them as “vessel”.',
      'Look for the green graft. A child noticed that the tide table and the heat pump both counted the same turning of the moon. Sharing that one calculation left room for every boat’s name.',
    ],
    update(t,dt){ if(dt) boughs.forEach((b,i)=>{b.rotation.z=.038*Math.sin(.78*t+i*2);}); },
    action:'Keep a cutting',
    widget(el,ctx,ex){
      const task=shiftTask(el,ctx,ex,'Winter allows four measures of sap. Keep the tide table, the heat pump and every boat’s name alive. Tap a branch again to release it.');
      const chosen=new Set(), meter=document.createElement('progress');
      meter.max=4; meter.setAttribute('aria-label','Sap used');
      task.controls.before(meter);
      const buttons=banks.map(([name,cost],i)=>task.button((i===3 ? 'Estuary (tide + heat)' : name)+' · '+cost,()=>{
        if(chosen.has(i))chosen.delete(i);else chosen.add(i);
        draw();
      }));
      function draw(){
        const cost=[...chosen].reduce((n,i)=>n+banks[i][1],0);
        meter.value=cost; meter.classList.toggle('over',cost>4);
        const missing=['tide','heat','name'].filter(code=>![...chosen].some(i=>banks[i][2].includes(code)));
        const ok=cost<=4 && !missing.length;
        buttons.forEach((b,i)=>{
          b.setAttribute('aria-pressed',String(chosen.has(i)));
          boughs[i].scale.setScalar(!chosen.size || chosen.has(i) ? 1 : .58);
        });
        task.status(cost+' / 4 sap. '+(cost>4?'Too much. The estuary graft shares one calculation.':
          ok?'In spring the harbour greets the first boat by name. Welcome home, Linnet.':'Still needed · '+missing.join(', ')),ok);
      }
      draw();
      return ()=>boughs.forEach(b=>b.scale.setScalar(1));
    },
  });
}

export function clock(hall) {
  const o=table(.88,'TRANSIT    /    2816',violet);
  const wheels=[], phases=[0,9,8], colors=[apricot,frost,violet];
  const y=1.65;
  for (let i=0;i<3;i++){
    const r=.94-.217*i, a=neon(colors[i],1.5);
    const frame=put(o,new THREE.Group(),0,y,0,0,[.19,-.24,.06][i]);
    put(frame,torus(r,.027,i===0?M.brass:M.steel,8,96));
    put(frame,lightRing(r-.034,.008,a));
    for(let k=0;k<60;k++){
      const j=k*tau/60;
      put(frame,box(.011,k%5?.024:.074,.027,k%5?M.steel:a),r*Math.sin(j),r*Math.cos(j),.033,0,0,-j);
    }
    const hand=put(frame,new THREE.Group());
    put(hand,box(.024,r-.14,.026,a),0,r/2+.07,.048);
    put(hand,new THREE.Mesh(new THREE.OctahedronGeometry(.08),a),0,r,.046);
    mergeStatic(hand,()=>false);
    wheels.push(hand);
  }
  const glass=put(o,new THREE.Group(),0,y);
  for(let i=0;i<17;i++){
    const v=(i-8)/8;
    put(glass,lightRing(.37*Math.sqrt(1.01-v*v),.008,neon(i%2?frost:violet,1.2),64),0,.37*v,0,pi/2);
  }
  mergeStatic(glass,()=>false);
  put(o,sph(.13,neon('#fff2cd',2.1)),0,y);
  function pose() { wheels.forEach((w,i)=>{w.rotation.z=-phases[i]*tau/12;}); }
  pose();
  hall.add({
    id:'common-second',idleGlow:.28,title:'A Second in Common',date:'Synchroniser, 2816 CE',
    object:o,pos:[-5.95,13.1],rot:pi,merge:true,keep:[...wheels,glass],collide:{radius:.9},
    accent:violet,spot:false,provenance:'Return berth 6, high Mars orbit',
    short:'For one second a year a ship, a passenger and a very slow mind could hear each other laugh.',
    long:[
      'The amber hand belonged to a human pilot. The blue belonged to her ship. The violet hand kept time for the thinker grown into the rock of the berth. One of its thoughts took most of the winter.',
      'The three had known each other for a century in letters. When they asked for a conversation, the clockmakers gave them a single second in which their answers would arrive together.',
      'Only the opening of that conversation survives. Somebody had been saving a joke for ninety-three years. They all started to tell it at once.',
    ],
    update(t,dt){ if(dt) glass.rotation.z=t*.23; },
    action:'Set the clocks',
    widget(el,ctx,ex){
      const task=shiftTask(el,ctx,ex,'The pilot is waiting at 12. Set the ship and the berth to the same hour. The ship advances one hour at a time. The berth advances two hours and pulls the ship forward one.');
      const buttons=[1,2].map(i=>task.button('',()=>{phases[1]=(phases[1]+1)%12; if(i===2) phases[2]=(phases[2]+2)%12; draw();}));
      function draw(){
        pose();
        buttons.forEach((b,i)=>{b.textContent=['Ship','Berth'][i]+'   /   '+(phases[i+1]||12)+(i?'   +2':'   +1');});
        const ok=phases.every(p=>!p);
        task.status(ok?'The clocks agree. For one second the whole dock fills with laughter.':'Pilot 12   ·   Ship '+(phases[1]||12)+'   ·   Berth '+(phases[2]||12),ok);
      }
      draw();
      return ()=>{ phases[1]=9;phases[2]=8;pose(); };
    },
  });
}
