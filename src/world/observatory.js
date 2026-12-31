// Hall XI. An octagonal lantern above the Core, with a glass perimeter walk.
import * as THREE from 'three';
import { strip, deckStrip, lightRing, lightTube } from './strips.js';
import { bridgeLift, liftRadius, chapters, circleAt, routeColor, marsLounge, walkPath } from './decks.js';
import { plant, box, rbox, cyl, put, torus, limb, label, bench, plane, tube, mug } from './props.js';
import { glow, neon, M } from './materials.js';
import { canvasTexture, FONT, rng } from './textures.js';
import { buildLift } from './lifts.js';
import { obb } from './geom.js';

const pi = Math.PI, turn = 2*pi;
const octagon = [[-10,16], [-16,10], [-16,-10], [-10,-16], [10,-16], [16,-10], [16,10], [10,16]];
const text = (str, w, h, color, size = 90) => label(str, w, h, {
  localized: true, w: 1536, h: 160, size, color, font: FONT.title, weight: '500', letterSpacing: 4,
});

function face(g, points, y, mat, holes = [], scale = 32) {
  const path = p => p.map(([x,z]) => new THREE.Vector2(x,-z));
  const shape = new THREE.Shape(path(points));
  for (const hole of holes) shape.holes.push(new THREE.Path(path(hole)));
  const geo = new THREE.ShapeGeometry(shape);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, .5+uv.getX(i)/scale, .5+uv.getY(i)/scale);
  put(g, new THREE.Mesh(geo, mat), 0, y, 0, -pi/2);
}

function dial() {
  const map = canvasTexture(2048,2048, (c,w) => {
    const random = rng(2847);
    c.translate(w/2,w/2);
    const grad=c.createRadialGradient(0,0,0,0,0,w*.5);
    for (const [r,color] of [[0,'#493867'],[.33,'#202336'],[.58,'#252e41'],[.7,'#151b2e'],[1,'#354057']]) grad.addColorStop(r,color);
    c.fillStyle=grad; c.fillRect(-1024,-1024,w,w);
    for (let i=0;i<85000;i++) {
      c.fillStyle=i%2?'#0a0f1d38':'#e4eaff18';
      c.fillRect(random()*w-1024,random()*w-1024,1+random()*2,1);
    }
    for(let i=0;i<64;i++){
      c.rotate(turn/64);
      c.fillStyle='#070a13'; c.fillRect(-1, i%2 ? 558 : 211,2,1300);
      c.fillStyle='#b2bfdb4a';c.fillRect(1, i%2 ? 558 : 211,1,1300);
    }
    for(const r of [3.22,3.48,4.28,4.36,5.5,7,8.76,9,11.15,11.3,13.8,14.2,15.7]){
      c.strokeStyle=r===8.76 || r===3.48 ? '#bea675' : '#101421';
      c.lineWidth=3;c.beginPath();c.arc(0,0,r*64,0,turn);c.stroke();
    }
    for(let i=0;i<360;i++){
      c.rotate(turn/360);
      c.fillStyle=i%10?'#8596b1':'#fee5b2';
      c.fillRect(-1,562,2,i%10?6:13); c.fillRect(-1,228,2,i%10?6:24);
    }
  });
  return new THREE.MeshStandardMaterial({map,roughness:.48,metalness:.29,side:THREE.DoubleSide});
}

function border(hall, [x,z], [u,v]) {
  const dx = u-x, dz = v-z, length = Math.hypot(dx,dz), yaw = Math.atan2(-dz,dx);
  const frame = put(hall.group, new THREE.Group(), (x+u)/2,0,(z+v)/2,0,yaw);
  const wall = obb((x+u)/2,(z+v)/2,length/2,.12,yaw,hall.level,hall.level+9.35);
  hall.museum.upperColliders.push(wall);
  hall.museum.occluders.push(wall);
  put(frame,box(length,.42,.32,M.frame),0,.07);
  put(frame,strip(length,.045,neon('#b4ecff',1.3)),0,.25,.17);
  put(frame,box(length,.64,.54,M.frame),0,9.27);
  put(frame,strip(length,.07,neon('#997cff',1.8)),0,9,.29);
  put(frame,plane(length,9,M.window),0,4.6);
  const n = Math.ceil(length/5.5);
  for (let j=0;j<=n;j++) {
    const a=length*(j/n-.5);
    put(frame,box(.105,9.35,.14,M.steel),a,4.57);
    put(frame,strip(3.25,.034,glow('#afdaff',1.25),'y'),a,7.25,.084);
  }
}

// Give the skylights a little colour at grazing angles while keeping the
// stars visible. Flat faces pick up alternating bands of the environment.
function skylight() {
  return new THREE.MeshStandardMaterial({
    color: 0x80bfee, emissive: 0x253959, roughness: .095, metalness: .28,
    transparent: true, opacity: .24, envMapIntensity: 1.45, flatShading: true,
    side: THREE.DoubleSide, depthWrite: false,
  });
}

function canopy(hall) {
  const g=hall.group;
  const ice=neon('#92deff',1.52), violet=neon('#b697ff',1.3);
  const ring=(r,y,t,m)=>put(g,m.isMeshBasicMaterial ? lightRing(r,t,m,128) : torus(r,t,m,8,128),0,y,0,pi/2);
  for (const [r,y,t,m] of [
    [16,9.48,.21,M.frame],[15.8,9.39,.05,violet],[12,10.47,.088,M.frame],
    [8,11.37,.13,M.steel],[7.9,11.3,.033,ice],[4.72,11.86,.2,M.frame],
    [4.52,11.76,.052,violet],[3.75,11.98,.023,ice],[2.1,12.28,.062,M.brass],
  ]) ring(r,y,t,m);
  const ribs = [];
  for (let i=0;i<48;i++) {
    const a=i*turn/48, x=Math.sin(a), z=Math.cos(a);
    const end=Math.min(16/Math.max(Math.abs(x),Math.abs(z)),26/(Math.abs(x)+Math.abs(z)));
    const pts=[[end*x,9.4,end*z],[12*x,10.45,12*z],[8*x,11.4,8*z],[4.72*x,11.9,4.72*z]];
    tube(g,pts,i%3?.035:.118,i%3?M.steel:M.frame,18);
    if(i%3===0) g.add(lightTube(pts.map(([x,y,z])=>[x,y-.148,z]),.022,ice,18));
    if(i%2===0) limb(g,pts.at(-1),[x*2.1,12.28,z*2.1],.022,M.brass);
    ribs.push([...pts,[x*2.1,12.28,z*2.1],[0,12.36,0]]);
  }
  const panes = [];
  for (const [i,a] of ribs.entries()) {
    const b = ribs[(i+1)%ribs.length];
    for (let j=1; j<a.length; j++) {
      panes.push(...a[j-1],...b[j-1],...a[j]);
      if (j<a.length-1) panes.push(...a[j],...b[j-1],...b[j]);
    }
  }
  const glass = new THREE.BufferGeometry();
  glass.setAttribute('position',new THREE.Float32BufferAttribute(panes,3));
  glass.computeVertexNormals();
  put(g,new THREE.Mesh(glass,skylight()));
  // A halo of suspended, unequal lengths reads as a waveform in silhouette.
  for (let i=0;i<144;i++) {
    const a=turn*i/144, d=.24+.88*Math.pow(Math.cos(5*a)*Math.sin(3*a+.5),2);
    put(g,strip(d,.034,i%3?violet:ice,'y'),4.65*Math.sin(a),11.7-d/2,4.65*Math.cos(a));
  }
  for(const [i,chapter] of chapters.entries()){
    const a=(i-1)*pi/2;
    const wing=put(g,new THREE.Group(),Math.sin(a)*15.63,0,-Math.cos(a)*15.63,0,-a);
    const color=neon(chapter.color,1.28);
    put(wing,box(11.2,2.55,.12,M.frame),0,5.66);
    put(wing,strip(11.18,.038,color),0,4.39,.07);
    // Let distant lettering fade before it can show through the Loom.
    const eye = new THREE.Vector3();
    const lines = [
      put(wing,text('0'+(i+1)+'    /    '+chapter.date+' CE',8.3,.75,chapter.color,86),0,6.2,.08),
      put(wing,text(chapter.title,10.7,1.15,'#f0f5ff',109),0,5.29,.08),
    ];
    for (const line of lines) {
      line.userData.noMerge = true;
      line.onBeforeRender = (_, scene, camera) => {
        eye.setFromMatrixPosition(camera.matrixWorld);
        const distance = Math.hypot(eye.x-wing.position.x, eye.z-wing.position.z);
        line.material.opacity = 1 - THREE.MathUtils.smoothstep(distance, 15, 19);
      };
    }
    for(const s of [-1,1]){
      put(wing,box(.07,2.1,.09,M.brass),5.34*s,5.7,.08);
      put(wing,box(.057,2.3,.07,M.steel),5.34*s,8.02);
      for(let k=0;k<11;k++)put(wing,strip(.25+k*.1,.026,color,'y'),s*(5.99+k*.13),5.76);
    }
  }
}

// An unobstructed path links the doorway, the orbit around the suspended
// Loom, four galleries in chronological order and the observation lounge.
function promenade(hall) {
  const g=hall.group;
  hall.route=[[0,4.36],[-4.4,4.36],[-7.65,7.61],[-10,5.26],[-10,-6],[-6,-10],[6,-10],[10,-6],[10,6],[6,10],[-5.26,10],[-7.65,7.61]];
  const track=(a,b,color)=>{
    const [x,z]=a,dx=b[0]-x,dz=b[1]-z,len=Math.hypot(dx,dz),rot=Math.atan2(dx,dz);
    put(g,box(.13,.005,len,M.frame),x+dx/2,.008,z+dz/2,0,rot);
    put(g,deckStrip(len,.043,color,'z'),x+dx/2,.013,z+dz/2,0,rot);
    put(g,cyl(.078,.078,.012,color,20),x,.018,z);
  };
  for(let i=1;i<hall.route.length;i++){
    track(hall.route[i-1],hall.route[i],neon(routeColor(i),.64));
  }
  track(walkPath[1],walkPath[0],neon('#c9a6ff',.8));
  track([0,bridgeLift.z-1.93],hall.route[0],neon(chapters[0].color,.8));
  put(g,text('01    /    THE LEARNING MACHINES',3.65,.43,chapters[0].color,80),-2.26,.01,4.72,-pi/2);
  // Low concentric seating arcs face the performance space. The deck stays flat.
  for(const angle of [-pi*.68,pi*.68,pi*.35]){
    for (let i=-1;i<=1;i++){
      const a=angle+i*.37,r=5.82;
      const x=r*Math.sin(a),z=r*Math.cos(a);
      hall.seat(put(g,bench(1.85),x,0,z,0,a), 1.88, .64, { pitch: .31 });
    }
  }
  for (let i=0;i<32;i++) {
    const a=turn*i/32;
    put(g,box(.036,.02,i%4?.14:.31,glow('#acbdeb',.9)),Math.sin(a)*3.3,.015,Math.cos(a)*3.3,0,a);
  }
  for(const [r,t] of [[3.02,.024],[3.14,.011],[4.35,.016]]){
    put(g,lightRing(r,t,neon('#ada3ff',.73),128,true),0,.014);
  }
}

// Glazed side bays share the same sill and pressure frame. Leave the
// connecting edge open to the hall and keep the glass clear at eye level.
function bay(hall, points, light) {
  const g = hall.group, ceiling = 4.36;
  hall.polys.push(points);
  // The central tongue of the gallery floor carries the lift aperture.
  face(g, [...points,[2,16],[2,17.1],[-2,17.1],[-2,16]], 0, M.window);
  face(g, points, ceiling, skylight());
  for (let i=1; i<points.length; i++) {
    const [x,z] = points[i-1], [u,v] = points[i];
    const len = Math.hypot(u-x,v-z), yaw = Math.atan2(z-v,u-x);
    const side = put(g, new THREE.Group(), (x+u)/2,0,(z+v)/2,0,yaw);
    const wall = obb((x+u)/2,(z+v)/2,len/2,.09,yaw,hall.level,hall.level+ceiling);
    hall.museum.upperColliders.push(wall);
    hall.museum.occluders.push(wall);
    put(side, plane(len,ceiling,M.window), 0,ceiling/2);
    put(side, box(len,.21,.32,M.frame), 0,.02);
    put(side, box(len,.025,.34,light), 0,.104);
    put(side, box(len,.2,.25,M.frame), 0,ceiling);
    put(side, box(len,.033,.21,light), 0,ceiling-.11);
    for (const s of [-1,1]) {
      // Across the panorama, join the panes at the canopy and sill only.
      if (s < 0 ? i > 1 : i < points.length-1) {
        put(side, box(.17,.34,.16,M.brass), s*len/2,ceiling-.19);
        put(side, box(.17,.24,.16,M.brass), s*len/2,.14);
      } else {
        put(side, box(.115,ceiling,.115,M.steel), s*len/2,ceiling/2);
        put(side, box(.038,ceiling,.138,light), s*(len/2-.096),ceiling/2);
      }
    }
  }
}

// The panorama opens out past the southern gallery. Two pairs face Mars
// with a clear central path between them, all the way to the window.
function lounge(hall) {
  const gold=neon('#ffbb78',1.12);
  const { x, z, yaw } = marsLounge;
  const angle = yaw-pi;
  const g = put(hall.group, new THREE.Group(), x,0,z,0,angle);
  // Cut the angled bay flush against the south wall. Use the same transform
  // for the floor plan, glass and furniture so the clear aisle stays aligned.
  const wallZ = u => (16-z+u*Math.sin(angle))/Math.cos(angle);
  const world = ([u,v]) => [x+u*Math.cos(angle)+v*Math.sin(angle), z-u*Math.sin(angle)+v*Math.cos(angle)];
  // One continuous fan of glazing joins the lounge to the east lookout.
  const deck = Array.from({length:25},(_,i)=>{
    const a = pi*i/24;
    return [-10*Math.cos(a),16+10.22*Math.sin(a)];
  });
  bay(hall,deck,gold);
  const door = put(hall.group,new THREE.Group(),0,0,16,0,pi);
  put(door,text('MARS OBSERVATION LOUNGE',3.81,.36,'#ffdbb6',76),0,3.995,.14);
  put(door,plane(4,4.7,M.window),0,6.84);
  for (const s of [-1,1]) {
    put(door,box(.15,4.36,.23,M.frame),s*2,2.18);
    put(door,box(.026,3.14,.26,gold),s*1.93,1.57);
    for(const u of [1.43,4.75]) limb(g,[s*u,4.36,wallZ(s*u)],[s*u,4.36,5.7],.041,M.brass);
  }
  // A warm, inset floor bordered by the transparent perimeter.
  const inset = [[-4.62,wallZ(-4.62)+.22],[-4.62,5.48],[-2.75,7.49],[2.75,7.49],[4.43,5.42],[4.43,1.4],[-.76,.43]];
  face(g, inset, .008, M.darkWood, [], 3.6);
  const floor=new THREE.Shape(inset.map(([u,v])=>new THREE.Vector2(u,-v)));
  const backing=new THREE.ExtrudeGeometry(floor,{depth:.21,bevelEnabled:false});
  put(g,new THREE.Mesh(backing,M.frame),0,-.215,0,-pi/2);
  for (let i=1; i<inset.length; i++) {
    const [x,z] = inset[i-1], [u,v] = inset[i];
    put(g,box(Math.hypot(x-u,z-v),.08,.055,M.brass),(x+u)/2,-.023,(z+v)/2,0,Math.atan2(z-v,u-x));
  }
  for (const u of [-4.08,4.08]) {
    const v = u<0 ? 2.04 : 1.63;
    plant(g,u,v);
    hall.localCollider(...world([u,v]),.96,.96,1.94);
  }
  for (const u of [-2.51,2.51]) {
    const pair = put(g, new THREE.Group(), u,0,4.35);
    hall.localCollider(...world([u,4.45]), .81, .81, .72);
    loungePair(hall,pair,gold);
  }
}

function loungePair(hall, g, gold) {
  const leather = new THREE.MeshStandardMaterial({ color: 0xbc6046, roughness: .67 });
  put(g, rbox(3.62, .055, 1.82, .025, M.frame), 0, .029);
  put(g, box(3.52, .012, .024, gold), 0, .059, -.865);
  for (const side of [-1, 1]) {
    const chair = put(g, new THREE.Group(), side*1.06, 0, 0, 0, -side*.115);
    const seat = hall.seat(chair, 1.02, .98, { yaw: pi+.065, pitch: -.055, height: 1.02 });
    seat.lounge = true;
    if (g.position.x > 0 && side < 0) hall.windowSeat = seat;
    put(chair, cyl(.24, .39, .21, M.brass, 32), 0, .17);
    put(chair, rbox(1, .19, .9, .094, M.beige), 0, .32);
    put(chair, rbox(.82, .16, .77, .071, leather), 0, .447, .076);
    put(chair, rbox(1, .72, .18, .089, M.beige), 0, .63, -.393, -.2);
    put(chair, rbox(.8, .52, .15, .074, leather), 0, .72, -.285, -.2);
    for (const arm of [-1,1]) put(chair, rbox(.135, .33, .81, .067, M.beige), arm*.44, .51, -.03);
  }
  put(g, cyl(.07, .26, .48, M.brass), 0, .30, .1);
  put(g, cyl(.42, .42, .052, M.marbleBlack, 48), 0, .54, .1);
  put(g, torus(.418, .008, gold, 6, 48), 0, .548, .1, pi/2);
  put(g, mug(), .19, .566, .06);
  for (const r of [.064, .098, .132]) {
    put(g, torus(r, .007, glow('#8aebff', 1.35)), -.161, .57, .1, pi/2);
  }
}

// The Glass Walk follows the outside of the observation bay and rejoins
// the lounge, keeping both the view through the floor and a second exit.
function skywalk(hall) {
  const g=hall.group, ice=neon('#90deff',.92);
  const path=walkPath.slice(1,-1).map(([x,z])=>[x,0,z]);
  for(const s of [-1,1]){
    const side=path.map(([x,y,z],i)=>{
      const a=pi*i/10;
      return [x+s*.89*Math.cos(a),.017,z+s*.89*Math.sin(a)];
    });
    g.add(lightTube(side,.017,ice));
    tube(g,side.map(([x,y,z])=>[x,4.32,z]),.067,M.steel);
  }
  const gate=put(g,new THREE.Group(),7.6,0,16);
  put(gate,box(4.6,.78,.33,M.frame),0,3.95);
  put(gate,text('XI   /   AFTER THE LAST LINE',4,.48,'#e0d7ff',81),0,3.95,.18);
  put(gate,text('THE GLASS WALK',3.5,.48,'#e0d7ff',86),0,3.95,-.18,0,pi);
  put(gate,box(4.58,.044,.36,ice),0,3.55);
  put(gate,plane(4.4,4.83,M.window),0,6.71);
}

export function observatory(hall) {
  const g=hall.group;
  hall.polys=[octagon];
  // Transparent outer walkway and a window onto the roof of the Core.
  const inner=octagon.map(([x,z])=>[x*.89,z*.89]);
  const aperture=circleAt({x:0,z:0},3);
  const tongue = [[2,inner[7][1]],[2,17.1],[-2,17.1],[-2,inner[0][1]]];
  face(g,[...inner,...tongue],0,dial(),[aperture,circleAt(bridgeLift,liftRadius)]);
  face(g,[...octagon,[2,16],tongue[0],...inner.slice().reverse(),tongue[3],[-2,16]],0,M.window);
  face(g,aperture,-.005,M.window);
  for(let i=0;i<octagon.length;i++){
    if(i===7){
      border(hall,[10,16],[9.8,16]);
      border(hall,[5.4,16],[2,16]);
      border(hall,[-2,16],[-10,16]);
    }else if(i===3){
      border(hall,[-10,-16],[0,-16]);
      border(hall,[4,-16],[10,-16]);
      put(g,plane(4,5.2,M.window),2,6.65,-16);
      put(g,box(4,.64,.54,M.frame),2,9.27,-16);
    }else border(hall,octagon[i],octagon[i+1]);
    if (i===7) continue;
    const [x,z]=inner[i], [u,v]=inner[(i+1)%8];
    put(g,deckStrip(Math.hypot(x-u,z-v),.053,neon('#c4dfff',.73)),(x+u)/2,.016,(z+v)/2,0,Math.atan2(z-v,u-x));
  }
  canopy(hall);
  promenade(hall);
  lounge(hall);
  skywalk(hall);
  buildLift(hall.museum);
}
