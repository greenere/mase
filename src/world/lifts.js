import { tr } from '../i18n/locale.js';
// One through lift. The bridge and upper promenade both stay level across
// the platform. The pressure boundary is the glass tube between the decks.
import * as THREE from 'three';
import { strip, lightRing } from './strips.js';
import { UPPER, bridgeLift, liftRadius, circleAt } from './decks.js';
import { put, box, cyl, plane, torus, tube } from './props.js';
import { M, neon } from './materials.js';
import { FONT, localizedTexture } from './textures.js';
import { obb } from './geom.js';

const pi = Math.PI;
const { x, z } = bridgeLift;
const sides = [-1,1];

function sign(upper) {
  const map = localizedTexture(1536,240,(c,w,h) => {
    c.fillStyle='#071529';
    c.fillRect(0,0,w,h);
    c.fillStyle=upper ? '#ffce83' : '#9ff5ff';
    c.font='600 81px '+FONT.display;
    c.letterSpacing='5px';
    c.fillText(upper ? '01' : '02',54,147);
    c.fillRect(217,44,4,152);
    c.fillStyle='#edfaff';
    c.font='500 98px '+FONT.display;
    c.fillText(tr(upper ? 'Lift to the Glass Bridge' : 'Lift to Hall XI'),285,151,1190);
  });
  return new THREE.MeshBasicMaterial({map});
}

function rim(g,r,y,t,m) {
  return put(g,m.isMeshBasicMaterial ? lightRing(r,t,m,80) : torus(r,t,m,8,80),0,y,0,pi/2);
}

export function buildLift(museum) {
  const g=put(museum.root,new THREE.Group(),x,0,z);
  const amber=neon('#ffc275',1.14), ice=neon('#82eeff',1.24);
  const iris=neon('#baacff',1.3);
  const radius=liftRadius+.12, h=3.4, depth=2.2;
  const rect = [[-2,-depth],[2,-depth],[2,depth],[-2,depth]].map(([a,b])=>[x+a,z+b]);
  museum.poly(rect,M.hullCeiling,h,false,[circleAt(bridgeLift,radius)]);
  museum.poly(rect,M.roof,h+.15,true,[circleAt(bridgeLift,radius)]);
  put(g,box(4.48,.63,depth*2,M.frame),0,-.32);
  const lowerSign=sign(false), upperSign=sign(true);
  for(const s of sides) {
    // Floor-to-ceiling windows on both sides of the landing.
    const wall=obb(x+s*2.08,z,.08,depth,0,0,h);
    museum.colliders.push(wall);
    museum.occluders.push(wall);
    put(g,plane(depth*2,h,M.window),s*2.05,h/2,0,0,pi/2);
    for(const y of [.1,3.31]) {
      put(g,box(.3,.28,depth*2,M.frame),s*2.03,y);
      put(g,strip(depth*2,.032,ice,'z'),s*1.87,y);
    }
    // Two swept ribs transfer the shaft load into the bridge sill.
    const ribs=[-1,1].map(p=>[
      [s*2.28,-.38,p*2.28],[s*2.38,.22,p*2.06],[s*2.38,2.68,p*1.99],
      [s*2.11,3.52,p*1.43],[s*1.43,3.94,p*1.02],
    ]);
    for (const path of ribs) {
      tube(g,path,.154,M.steel,22);
      tube(g,path.map(([a,b,c])=>[a+s*.143,b,c]),.025,ice,22);
    }
    put(g,box(.52,.69,4.64,M.frame),s*2.2,-.33);
    put(g,strip(3.99,.053,ice,'z'),s*2.47,-.18);
    put(g,box(.3,.22,4.48,M.steel),s*2.18,3.43);
    for(const p of sides) {
      put(g,box(.22,h,.22,M.steel),s*2,h/2,p*depth);
      put(g,strip(h,.036,amber,'y'),s*1.878,h/2,p*depth);
    }
    put(g,box(4.41,.17,.21,M.steel),0,3.53,s*depth);
    put(g,box(3.92,.55,.18,M.frame),0,3.13,s*depth);
    put(g,plane(2.97,.46,lowerSign),0,3.13,s*(depth+.098),0,s===1?0:pi);
    put(g,box(3.91,.022,.2,ice),0,2.86,s*depth);
    // The upper sign spans the sightline above head height.
    put(g,plane(3.44,.53,upperSign),0,UPPER+3.46,.875+s*.147,0,s===1?0:pi);
  }
  put(g,box(4,.62,.28,M.frame),0,UPPER+3.46,.875);
  put(g,box(4,.033,.29,amber),0,UPPER+3.15,.875);
  put(g,box(4,.52,.25,M.frame),0,UPPER+4.025,.875);

  // A flared collar on each end seals the well into the two floor plates.
  for(const [y,top,bottom] of [[h+.21,1.73,2],[UPPER-.23,1.98,1.71]]) {
    put(g,cyl(top,bottom,.43,M.steel,72,true),0,y);
    rim(g,1.86,y,.036,ice);
  }
  const span=UPPER-h;
  put(g,cyl(radius,radius,span,M.window,80,true),0,h+span/2);
  for(const s of sides) {
    for(const v of [-.24,.24]) {
      const points=Array.from({length:17},(_,i)=>{
        const a=v+.49*Math.sin(pi*i/16);
        return [s*1.66*Math.cos(a),h+span*i/16,s*1.66*Math.sin(a)];
      });
      tube(g,points,.086,M.steel);
      tube(g,points.map(([x,y,z])=>[x*.957,y,z*.957]),.029,ice);
    }
  }
  for(const i of [0,.09,.91,1]) {
    const y=h+span*i;
    put(g,cyl(1.76,1.76,.24,M.frame,80,true),0,y);
    rim(g,1.73,y,.052,i<.5?amber:iris);
    rim(g,1.6,y,.037,ice);
  }
  // From the car the light threads rise out of the gold of the Core
  // and take the colours of the Loom. The central viewing cone stays clear.
  for (const s of sides) {
    for (let k=0;k<6;k++) {
      const thread=Array.from({length:28},(_,i)=>{
        const t=i/27, a=.48+.32*Math.sin(3*pi*t+k*.52);
        return [s*1.52*Math.cos(a),h+span*t,-1.52*Math.sin(a)];
      });
      tube(g,thread,.009,[amber,ice,iris][k%3],52);
    }
  }
  const cab=put(museum.root,new THREE.Group(),x,UPPER,z);
  // The glass floor gives a view back down the column from the upper deck.
  put(cab,cyl(liftRadius,liftRadius,.06,M.window,64),0,-.026);
  for(const r of [.42,1.29,1.43]) rim(cab,r,.012,r<1? .012:.021,ice);
  museum.keep ??= [];
  museum.keep.push(cab);
  for(const level of [0,UPPER]) {
    const light=level ? iris : amber;
    rim(g,1.54,level,.085,M.steel);
    rim(g,1.66,level+.009,.024,light);
    for(let i=0;i<60;i++) {
      const a=pi*i/30;
      put(g,box(.02,.012,i%5?.08:.2,i%5?M.brass:light),1.78*Math.sin(a),level+.013,1.78*Math.cos(a),0,a);
    }
    museum.lifts.push({lift:true,level,cab,color:level?'#ffbb76':'#84eaff',
      title:level?'Lift to the Glass Bridge':'Lift to Hall XI',
      hit:obb(x,z,1.52,1.48,0,level-.01,level+3.8)});
  }
}
