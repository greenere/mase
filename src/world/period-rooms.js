// Period interiors fit behind the common airlock. All the low scenery stays
// against the end wall, leaving the aisle and both inspection arcs clear.
import * as THREE from 'three';
import { M, glow, neon } from './materials.js';
import { put, plane, box, cyl, limb, tube, torus, label, atlasLabel, lightPool } from './props.js';
import { strip, lightRing } from './strips.js';
import { canvasTexture, FONT, rng } from './textures.js';

export const periodRooms = { glass: terminalLab, ceremonies: meetingTemple, habitat: lateOffice };
const sides = [-1, 1];
const pi = Math.PI;

// CRT cabinets with different traces of a working day. A single texture
// covers the two walls of monitors, down to the prompt left at each one.
function terminalLab(h) {
  const g = h.group, green = neon('#74ffae', .9);
  const screens = canvasTexture(1536, 1024, c => {
    const rand = rng(1978);
    c.font = 'bold 22px ' + FONT.mono;
    for (let i = 0; i < 16; i++) {
      const x = (i % 4)*384, y = Math.floor(i/4)*256;
      c.fillStyle = '#081c16'; c.fillRect(x,y,384,256);
      const color = i % 5 ? '#76efa9' : '#ffc870';
      c.fillStyle = color;
      c.fillText('tty' + String(i).padStart(2,'0') + '   /   ' + ['$ make', '$ mail', '$ who', '$ ls -l'][i%4], x+20, y+38);
      for (let j=0; j<7; j++) {
        c.fillStyle = color + 'df';
        for (let k=0; k<4; k++) c.fillRect(x+20+85*k, y+62+19*j, 8+rand()*68, 7);
      }
      c.fillStyle = color; c.fillText('$ _', x+20,y+232);
    }
  });
  const phosphor = new THREE.MeshBasicMaterial({ map:screens });
  for (const s of sides) {
    const x = s*5.52;
    h.localCollider(x,-8.54,4.14,.6,4.85);
    put(g,box(4.14,4.8,.35,M.frame),x,2.43,-8.65);
    for (let j=0;j<4;j++) {
      const dx = x + (j-1.5)*.983;
      for (let k=0;k<5;k++) {
        const v = .91 + k*.742, index = (k*4+j+(s>0?7:0))%16;
        put(g,box(.95,.72,.235,M.greyPlastic),dx,v,-8.38);
        put(g,box(.847,.59,.03,M.blackPlastic),dx,v,-8.25);
        if (index%7) put(g,atlasLabel(.765,.51,phosphor,index,4,4),dx,v,-8.232);
        put(g,box(.066,.025,.032,index%7?green:M.orange),dx+.37,v-.324,-8.243);
      }
    }
    // Trunk lines disappear behind the monitors. Lower service trays on the
    // sides leave a higher sightline down the centre to the room lettering.
    for (let i=0;i<5;i++) {
      const dx = x + s*(i-2)*.15, y = 4.9+i*.116;
      tube(g,[[dx,4.52,-8.55],[dx,y,-8.22],[s*4.4,y,-6.15],[s*3.8,y,-3],[s*4.1,y,1],[dx,y,3.7]],
        .06, [M.darkMetal, M.copper, M.darkMetal, M.steel, M.blackPlastic][i],24);
    }
    for (const z of [-6.6,-4.2,-1.8,.6,3]) {
      const frame = put(g,new THREE.Group(),0,0,z);
      put(frame,box(4.7,.28,.35,M.frame),s*5.3,4.45);
      put(frame,box(2.62,.1,.45,M.frame),s*1.31,5.48);
      limb(frame,[s*2.6,5.48,0],[s*3.3,4.45,0],.108,M.greyPlastic,8);
      put(frame,strip(2.18,.076,green),s*4.43,4.302);
      put(frame,strip(.61,.062,green),s*2.25,5.421);
      for (const u of [3.34,6.68]) put(frame,box(.12,1.45,.11,M.steel),s*u,5.24);
    }
    for(let i=0;i<9;i++) put(g,box(.208,.12,12.4,M.blackPlastic),s*(4.63+i*.35),4.726,-2.51);
    put(g,lightPool(3.6,0x56ffb6,.19),x,.008,-7.77,-pi/2);
  }
}

// The meeting is commemorated on the scale of a civic ritual. The small
// gilded sector marks the allotted quarter hour. The hand has long passed it.
function meetingTemple(h) {
  const g = h.group, fire = glow(0xffcb70,1.9);
  const porphyry = M.marble.clone(); porphyry.color.set(0x732c32);
  const stone = M.stone.clone(); stone.color.set(0xe6c69f);
  const standard = canvasTexture(512,1024,(c,w,height)=>{
    const cloth = c.createLinearGradient(0,0,w,0);
    for(let i=0;i<=12;i++) cloth.addColorStop(i/12,i%2?'#85242a':'#59121f');
    c.fillStyle=cloth; c.fillRect(0,0,w,height);
    c.strokeStyle='#f4be65'; c.lineWidth=6; c.strokeRect(24,22,464,980);
    c.lineWidth=3; c.strokeRect(36,34,440,956);
    c.translate(256,456);
    for(const r of [127,151,173]){
      c.beginPath(); c.arc(0,0,r,0,pi*2); c.stroke();
    }
    c.fillStyle='#ffda88'; c.textAlign='center'; c.font='86px '+FONT.serif;
    c.fillText('XV',0,28);
    for(let i=0;i<60;i++) {
      c.rotate(pi/30); c.fillRect(-3,155,6,i%5===0?50:14);
    }
    c.font='42px '+FONT.serif; c.fillText('MINUTES',0,353);
  });
  const silk = new THREE.MeshBasicMaterial({map:standard});
  for(const s of sides) {
    const x = s*5.46;
    h.localCollider(x,-8.5,4.04,.73,5.75);
    put(g,box(4.16,5.55,.14,porphyry),x,2.9,-8.756);
    put(g,plane(1.89,3.78,silk),x,2.91,-8.607);
    put(g,torus(1.48,.123,stone,8,50,pi),x,3.58,-8.4);
    put(g,torus(1.31,.024,fire,6,48,pi),x,3.58,-8.392);
    for(const side of sides) {
      const dx=x+side*1.49;
      put(g,cyl(.206,.27,3.13,stone,24),dx,1.94,-8.42);
      for(let i=0;i<10;i++){
        const a=i*pi/5;
        put(g,cyl(.032,.043,3.04,stone,6),dx+Math.sin(a)*.227,1.94,-8.42+Math.cos(a)*.227);
      }
      for(const [y,w,height,material] of [[.2,.69,.4,stone],[.42,.64,.07,M.brass],[3.46,.54,.13,M.brass],[3.62,.67,.17,stone]]) {
        put(g,box(w,height,w,material),dx,y,-8.42);
      }
    }
    for(const z of [-6.6,-4,-1.4,1.2]) {
      put(g,box(4.9,.17,.13,porphyry),s*5.15,5.58,z);
      put(g,box(4.91,.05,.15,M.brass),s*5.15,5.47,z);
      put(g,cyl(.022,.022,1.96,M.brass,6),s*4.87,4.97,z);
      put(g,cyl(.34,.18,.36,M.brass),s*4.87,4.07,z);
      put(g,cyl(.296,.12,.206,fire),s*4.87,3.85,z);
    }
    put(g,lightPool(3.64,0xff8537,.18),x,.007,-8.04,-pi/2);
  }
  const z = -2.73;
  for(const r of [1.78,1.89,2.15]) put(g,lightRing(r,.012,neon('#ffbe67',.65),96,true),0,.018,z);
  const dial=put(g,new THREE.Group(),0,4.48,z);
  for(const [r,d,m] of [[2.35,.086,M.brass],[2.23,.03,fire],[1.78,.024,M.brass],[.235,.034,fire]]) {
    put(dial,torus(r,d,m,8,96),0,0,0,pi/2);
  }
  for(let i=0;i<60;i++){
    const a=i*pi/30,x=Math.sin(a),v=Math.cos(a);
    if (i%15===0) put(dial,cyl(.026,.026,1.5,M.brass,8),x*2.35,.765,v*2.35);
    put(dial,box(.061,.082,i%5?.16:.42,i<=15?fire:M.brass),x*2.02,0,v*2.02,0,a);
  }
  put(dial,cyl(.16,.22,.26,M.brass),0,0,0);
  put(dial,box(.09,.064,1.96,M.brass),-.85,0,-.49,0,pi/3);
  put(g,lightPool(3.05,0xffb560,.2),0,.008,z,-pi/2);
}

// A single painted skyline seen through both office windows. The distant
// floors are still occupied. Light falls between the half-raised blinds.
function lateOffice(h) {
  const g=h.group;
  const sky = canvasTexture(2048, 1024, (c,w,height)=>{
    const random=rng(1717);
    const dusk=c.createLinearGradient(0,0,0,height);
    for(const [k,color] of [[0,'#303056'],[.27,'#a16789'],[.48,'#ff9456'],[.63,'#ffd08a'],[1,'#493c61']]) dusk.addColorStop(k,color);
    c.fillStyle=dusk; c.fillRect(0,0,w,height);
    const sun=c.createRadialGradient(1570,454,60,1570,454,457);
    sun.addColorStop(0,'#fff9b7'); sun.addColorStop(.01,'#ffda72bc'); sun.addColorStop(1,'#ff985000');
    c.fillStyle=sun; c.fillRect(0,0,w,height);
    for(let layer=0;layer<3;layer++){
      let x=-10;
      while(x<w){
        const dx=42+Math.floor(random()*86),y=704+layer*127-random()*320;
        c.fillStyle=['#a4616c','#583d5a','#202035'][layer];
        c.fillRect(x,y,dx,height-y);
        c.fillRect(x+8,y-18,dx*.45,24);
        if (random()>.76)c.fillRect(x+13,y-100,4,105);
        c.fillStyle=layer?'#ffd78e':'#ffc4a6';
        for(let u=x+9;u<x+dx-12;u+=16)for(let v=y+12;v<height;v+=19) if(random()>.65)c.fillRect(u,v,9,8);
        x+=dx+Math.floor(random()*23);
      }
    }
  });
  const windowMat=new THREE.MeshBasicMaterial({map:sky});
  const diffusers=glow(0xffe4bf,1.05);
  for(const s of sides){
    const x=s*5.52;
    h.localCollider(x,-8.62,4.32,.47,5.45);
    put(g,box(4.4,5.6,.17,M.wood),x,2.87,-8.74);
    put(g,atlasLabel(4.14,4.22,windowMat,s<0?0:1,2,1),x,2.91,-8.628);
    for(const y of [.78,5.05])put(g,box(4.3,.13,.33,M.putty),x,y,-8.55);
    for(const u of [-2.04,-.67,.67,2.04])put(g,box(.068,4.2,.103,M.trim),x+u,2.91,-8.542);
    for(let j=0;j<(s<0?12:7);j++)put(g,box(4.1,.066,.128,M.beige),x,4.84-.17*j,-8.449,-.37);
    for(const u of [-1.55,1.55])put(g,box(.013,s<0?2.18:1.34,.022,M.darkWood),x+u,s<0?3.88:4.3,-8.391);
    put(g,lightPool(5.27,0xff884c,.30),x,.007,-6.83,-pi/2);
  }
  // Soft-edged shafts on the carpet, one shared map for both banks.
  const sunbeams=canvasTexture(512,512,(c,w,height)=>{
    const grad=c.createLinearGradient(0,0,0,height);
    grad.addColorStop(0,'#ffae60a0'); grad.addColorStop(1,'#ffaf6100');
    c.fillStyle=grad;
    c.transform(1,0,-.38,1,0,0);
    for(let j=0;j<20;j++)for(let i=0;i<3;i++) c.fillRect(208+i*98,22*j,91,17);
  });
  const pool = new THREE.MeshBasicMaterial({map:sunbeams,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.54});
  for(const s of sides)put(g,plane(6.4,7.92,pool),s*5.38-.97,.006,-4.4,-pi/2);
  // Drop ceiling with a recessed line of warm fluorescent fittings.
  for(const s of sides) {
    put(g,box(4.9,.16,12.49,M.beigeDark),s*5.31,5.12,-2.5);
    for(let i=0;i<=5;i++)put(g,box(.031,.09,12.49,M.trim),s*(2.89+i*.97),5.048,-2.5);
    for(let i=0;i<=10;i++)put(g,box(4.89,.09,.031,M.trim),s*5.31,5.048,-8.72+i*1.24);
    for(let i=0;i<5;i++) {
      const z=2.98-i*2.48;
      put(g,box(.88,.125,1.12,M.trim),s*3.4,5.004,z);
      put(g,box(.73,.08,.97,i===2 && s<0?M.greyPlastic:diffusers),s*3.4,4.969,z);
    }
    for(let j=0;j<4;j++){
      const z=1.4-j*2.6;
      put(g,box(.044,.81,.05,M.darkMetal),s*1.1,5.6,z);
      if(s<0) put(g,box(2.55,.143,.33,M.trim),0,5.16,z);
      put(g,strip(2.34,.115,diffusers),0,5.08,z+s*.077);
    }
  }
}

// The remaining galleries keep their existing rear-wall exhibits and brass
// walking loops. Build into the overhead space and the blank left wall,
// opposite the quote. Keep the central sightline open from the airlock.
export function roomArchitecture(h) {
  const g=h.group;
  const glowLine=neon(h.accent,.92);
  const panel=(w,height,m,x,y,z)=>put(g,box(w,height,.08,m),x,y,z);
  const rail=(x,y,z,length,m)=>put(g,box(.085,.1,length,m),x,y,z);
  const back=(x,y,z,r,m)=>put(g,cyl(r,r,.08,m,32),x,y,z,pi/2);
  switch(h.id) {
    case 'cards': {
      // A run of belt-driven tabulators, with flanged reels and flywheels.
      for(const s of sides) {
        rail(5.1*s,5.23,-2.7,11.5,M.brass);
        for(const z of [-7.6,-3.9,-.2,3]) {
          const x=5.1*s;
          for(const dx of [-.24,.24]) put(g,cyl(.59,.59,.035,M.brass,32),x+dx,5.16,z,0,0,pi/2);
          put(g,cyl(.46,.46,.45,M.darkWood,32),x,5.16,z,0,0,pi/2);
          put(g,cyl(.13,.13,.64,M.steel),x,5.16,z,0,0,pi/2);
        }
        for(const dy of [-.46,.46]) put(g,box(.38,.023,10.6,M.beige),5.1*s,5.16+dy,-2.3);
        for(const dx of [-1,1]) {
          const x=s*5.45+dx;
          back(x,4.08,-8.49,.83,M.frame);
          put(g,torus(.71,.062,M.brass),x,4.08,-8.4);
          for(let i=0;i<6;i++) put(g,box(1.39,.047,.065,M.copper),x,4.08,-8.39,0,0,pi*i/6);
          back(x,4.08,-8.31,.2,M.brass);
        }
      }
      break;
    }
    case 'tongues': {
      // Keep the tips of the forked ribs above the wall lettering.
      const base = 4.62;
      for(const s of sides) for(const z of [-7.3,-4.7,-2.1,.5,3.1]) {
        const foot=[s*6.98,base,z];
        for(const dz of [-1,1]) {
          tube(g,[foot,[s*6.36,4.95,z],[s*5.14,5.43,z+dz*.76],[s*2.9,5.79,z+dz*.98]],.082,M.shell,12);
          limb(g,[s*2.9,5.79,z+dz*.98],[s*1.38,5.8,z+dz*.98],.022,glowLine);
        }
        limb(g,foot,[7.93*s,base,z],.086,M.steel);
        put(g,cyl(.12,.07,.42,glowLine,6),s*6.98,base-.19,z);
      }
      break;
    }
    case 'hunt': {
      // A darkroom contact sheet. Follow a single missing line through the frames.
      const film=canvasTexture(1536,256,(c,w,height)=>{
        c.fillStyle='#100c13'; c.fillRect(0,0,w,height);
        const rand=rng(1947);
        for(let i=0;i<8;i++) {
          const x=i*192;
          c.fillStyle=i===5?'#64261b':'#222c38';c.fillRect(x+6,28,180,200);
          c.fillStyle='#efdcc5';
          for(let j=0;j<8;j++)for(const y of [6,236]) c.fillRect(x+6+j*24,y,13,13);
          for(let j=0;j<11;j++) {
            const len=54+Math.floor(rand()*6)*11;
            if(j===6 && i===5) continue;
            c.fillStyle=j===6?'#ff8844':'#83999f';c.fillRect(x+21,48+j*15,len,6);
          }
        }
      });
      put(g,plane(10.8,1.8,new THREE.MeshBasicMaterial({map:film})), -7.82,4.33,-2.5,0,pi/2);
      for(const s of sides) rail(s*5.42,5.67,-2.6,11.8,M.frame);
      for(const z of [-6.7,-3.9,-1.1,1.7]) for(const s of sides) {
        const x=5.42*s;
        put(g,cyl(.18,.44,.64,M.frame,20),x,5.28,z,.18,0,-s*.37);
        put(g,cyl(.39,.39,.06,glow(0xff754b,1.25)),x-s*.13,4.99,z-.06,.18,0,-s*.37);
      }
      break;
    }
    case 'branching': {
      // A railway junction with diverging sleepers and return tracks.
      for(const s of sides) {
        for(const offset of [-.28,.28]) {
          tube(g,[[s*3.5+offset,5.57,3.4],[s*3.5+offset,5.56,.8],[s*6+offset,4.85,-2.6],[s*6+offset,4.85,-6.8],[s*4.6+offset,4.2,-8.48]],.048,M.steel,38);
        }
        for(let i=0;i<16;i++) {
          panel(.92,.06,M.brass,s*6,4.77,-2.7-i*.26);
          if(i%5===0) put(g,cyl(.05,.05,1.2,M.frame),s*6,5.39,-2.7-i*.26);
        }
        for(let i=0;i<3;i++) {
          const x=s*(4.55+i*.85);
          panel(.59,1.24,M.darkMetal,x,4.38,-.41);
          back(x,4.65,-.32,.18,i?M.steel:glowLine);
          back(x,4.13,-.32,.18,i?neon('#86e5e1',.87):M.steel);
          limb(g,[x,4.98,-.41],[x,6,-.41],.03,M.steel);
        }
      }
      break;
    }
    case 'trials': {
      // The build lab has suspended, numbered test bays. One cell is red.
      for (const s of sides) for(let i=0;i<4;i++){
        const z=1.9-i*2.9;
        put(g,box(4.28,.17,2.45,M.shell),s*5.1,5.64,z);
        for(let j=0;j<6;j++) {
          const x=s*(3.51+j*.64);
          put(g,box(.58,.1,2.14,M.frame),x,5.51,z);
          put(g,box(.4,.06,1.81,i===1&&j===3&&s<0?neon('#ff5c46',1.1):glow('#c8efff',.76)),x,5.42,z);
        }
        panel(3.94,.45,M.putty,s*5.1,5.29,z+1.22);
        put(g,label('QA  /  0'+(i+1+(s>0?4:0)),1.78,.3,{color:'#1b3040',size:72,w:480,h:88}),s*5.1,5.28,z+1.275);
      }
      break;
    }
    case 'oracles': {
      // Upper stacks and a brass rolling ladder above the old reading desks.
      const book=[M.darkWood,M.beige,M.red,M.blue,M.green,M.fabric];
      const rand=rng(1988);
      for(let j=0;j<5;j++){
        const y=3.12+j*.46;
        put(g,box(.48,.055,11.7,M.darkWood),-7.63,y,-2.5);
        for(let i=0;i<83;i++) {
          const height=.27+rand()*.14;
          put(g,box(.26,height,.127,book[Math.floor(rand()*6)]),-7.58,y+.025+height/2,i*.139-8.21);
        }
      }
      rail(-7.18,5.37,-2.5,11.64,M.brass);
      for(const z of [-6.5,1.6]){
        for (const dz of [-.32,.32]) limb(g,[-7.18,5.37,z+dz],[-6.51,3.07,z+dz],.044,M.brass);
        for(let i=0;i<8;i++) put(g,box(.09,.046,.64,M.wood),-6.56-i*.08,3.26+i*.28,z);
      }
      for(const z of [-6,-3,0,3])for(const s of sides)
        tube(g,[[s*7.26,4.98,z],[s*6.55,5.48,z],[s*4.32,5.72,z],[0,5.72,z]],.12,M.darkWood,12);
      break;
    }
    case 'machines': {
      // Server-room air handlers facing the cable trays, a cold aisle between.
      for(const s of sides) {
        rail(s*2.25,5.76,-2.44,12.2,M.steel);
        for(const z of [-7.1,-4.25,-1.4,1.45]) {
          const x=s*5.13;
          put(g,box(2.66,.6,2.62,M.darkMetal),x,5.57,z);
          for(let i=0;i<14;i++) put(g,box(2.35,.04,.052,M.steel),x,5.24,z-1.1+i*.17);
          put(g,strip(2.44,.036,glowLine),x,5.39,z+1.32);
          for(const dx of [-.84,.84]) {
            back(x+dx,5.65,z+1.34,.19,M.frame);
            for(let i=0;i<4;i++) put(g,box(.32,.04,.03,M.steel),x+dx,5.65,z+1.4,0,0,i*pi/4);
          }
        }
      }
      break;
    }
  }
}
