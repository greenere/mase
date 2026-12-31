// All three rooms use the same shell design. Keep the skin in the exterior
// batch so that it remains visible when the collection is out of sight.
import * as THREE from 'three';
import { M, neon } from './materials.js';
import { put, box, plane, torus, cyl, limb, tube } from './props.js';
import { strip, deckStrip, lightRing } from './strips.js';
import { FONT, canvasTexture, localizedTexture, rng } from './textures.js';
import { labelById, t, tr } from '../i18n/locale.js';
import { installations } from './installations.js';
import { obb } from './geom.js';

const pi = Math.PI;
const outline = [[-7,-10],[7,-10],[10,-7],[10,7],[7,10],[-7,10],[-10,7],[-10,-7]];

function title(name,w,h,color) {
  const tag = ({'The Lost Internet':'N1','The Invisible Workers':'N2','The Cost of Being Wrong':'N3'})[name];
  const map = localizedTexture(960,120,(c,width)=>{
    c.fillStyle=color;
    c.font='500 75px '+FONT.title;
    c.textAlign='center';
    c.fillText((tag ? tag+'   /   ' : '')+tr(name),width/2,84,width-12);
  });
  return plane(w,h,new THREE.MeshBasicMaterial({map,transparent:true,toneMapped:false}));
}

function portal(group,x,z,yaw,name,color) {
  const g=put(group,new THREE.Group(),x,0,z,0,yaw);
  for(const side of [-1,1]) {
    put(g,box(.2,3.8,.35,M.steel),side*2,1.9);
    put(g,strip(3.4,.05,neon(color,1.25),'y'),side*1.89,1.7,.1);
  }
  put(g,box(4.35,.72,.42,M.frame),0,3.76);
  put(g,strip(4,.044,neon(color,1.35)),0,3.38,.2);
  put(g,title(name,3.85,.49,color),0,3.75,.22);
}

function join(h,points,height,glass=false) {
  const poly=points.map(([x,z])=>[x+h.group.position.x,z+h.group.position.z]);
  h.polys.push(poly);
  const face=(mat,y,up)=>h.museum.poly(poly,mat,h.level+y,up);
  face(M.deckDark,0,true);
  face(M.frame,-.28,false);
  if (glass) face(M.window,height,true);
  else {
    face(M.hullDark,height,false);
    face(M.roof,height+.32,true);
  }
}

// Segment frames face inwards. Each solid surface is also an inspection blocker.
function wall(h,g,[x,z],[u,v],height,color,glass=false) {
  const len=Math.hypot(u-x,v-z), yaw=Math.atan2(z-v,u-x);
  const frame=put(g,new THREE.Group(),(x+u)/2,0,(z+v)/2,0,yaw);
  const blocker=obb(frame.position.x+h.group.position.x,frame.position.z+h.group.position.z,len/2,.13,yaw,h.level,h.level+height);
  h.museum.upperColliders.push(blocker);
  h.museum.occluders.push(blocker);
  if (glass) put(frame,plane(len,height,M.window),0,height/2);
  else {
    put(frame,box(len,height,.23,M.hullDark),0,height/2);
    put(frame,box(len-.16,height-1,.18,M.shell),0,height/2,-.17);
    for(let y=1;y<height-1;y+=1.6) put(frame,box(len,.04,.06,M.frame),0,y,-.28);
  }
  for(const y of [0,height]) {
    put(frame,box(len+.07,.55,.43,M.frame),0,y);
    put(frame,strip(len,.043,neon(color,.88)),0,y ? y-.31 : .3,.16);
    put(frame,strip(len,.066,neon(color,1.45)),0,y,-.23);
  }
  const n=Math.ceil(len/4.9);
  for(let i=0;i<=n;i++) put(frame,box(.11,height,.35,M.steel),len*(i/n-.5),height/2);
}

function line(g,[x,z],[u,v],color) {
  put(g,deckStrip(Math.hypot(u-x,v-z),.046,neon(color,.84)),(x+u)/2,.012,(z+v)/2,0,Math.atan2(z-v,u-x));
}

export function northPassage(h) {
  const g=h.group, blue='#8cceff';
  join(h,[[-3.5,-16],[-3.5,-32],[7.5,-32],[7.5,-16]],5,true);
  for (const x of [-3.5,7.5]) {
    wall(h,g,[x,-16],[x,-32],5,blue,true);
    const edge=x<0?0:4;
    // The walls of N1 close the far end except for the doorway.
    put(g,box(Math.abs(x-edge),4.7,.13,M.hullDark),(x+edge)/2,2.5,-31.64);
    h.localCollider((x+edge)/2,-31.64,Math.abs(x-edge),.13,5);
    for(const y of [.3,4.72]) put(g,strip(3.5,.04,neon(blue,.98)),(x+edge)/2,y,-31.55);
  }
  for(let z=-16;z>=-32;z-=4) {
    put(g,box(11,.22,.23,M.frame),2,5,z);
    put(g,strip(10.7,.051,neon(blue,.75)),2,4.87,z);
  }
  for(const x of [0,4]) put(g,box(.12,.14,16,M.steel),x,5,-24);
  portal(g,2,-16,0,'What We Inherited',blue);
  // Suspended above the walking lane, legible from the lift side of the bridge.
  const threshold=localizedTexture(1536,256,(c,w)=>{
    c.fillStyle='#091627'; c.fillRect(0,0,w,256);
    c.textAlign='center';
    c.fillStyle=blue; c.font='500 38px '+FONT.title;
    c.fillText('N1   /   N2   /   N3      ·      '+labelById('what_we_inherited'),w/2,56);
    c.fillStyle='#edfaff'; c.font='48px '+FONT.title;
    c.fillText(t('Our first catalogue called it training data.','最初的目录里，我们把这些东西统称为训练数据。'),w/2,134);
    c.fillText(t('Then we found the people who made it.','后来，我们找到了创造它们的人。'),w/2,202);
  });
  put(g,box(7.3,1.32,.14,M.frame),2,4.14,-24);
  put(g,plane(7.12,1.19,new THREE.MeshBasicMaterial({map:threshold,toneMapped:false})),2,4.14,-23.92);
  portal(g,2,-16.45,pi,'After the Last Line','#d3c6ff');
  portal(g,2,-31.76,0,'The Lost Internet',blue);
  line(g,[2,-10],[2,-32],blue);
  // The main chapter promenade keeps its four original colours.
  h.spur=[[2,-10],[2,-31.6]];
}

// One instanced draw for the city. Windows on each floor drift out of
// service at different times. The transition takes several seconds.
function city(h) {
  const random=rng(1991);
  const map=canvasTexture(128,88,c=>{
    c.fillStyle='#415576'; c.fillRect(0,0,128,88);
    c.fillStyle='#e9f4ff'; c.fillRect(2,2,124,11);
    c.fillStyle='#183250'; c.fillRect(5,5,50,4);
    c.fillRect(115,4,7,7);
    c.fillStyle='#9fc5ed'; c.fillRect(7,19,38,61);
    c.fillStyle='#fff'; c.fillRect(51,20,67,6);
    for(let i=0;i<7;i++) c.fillRect(51,34+i*7,36+random()*30,2.8);
  });
  const material=new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false});
  const phase={value:0};
  material.onBeforeCompile=shader=>{
    shader.uniforms.cityTime=phase;
    shader.vertexShader='uniform float cityTime;\n'+shader.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\n vColor.rgb *= 0.065 + 0.935 * smoothstep(-0.93,-0.45,sin(instanceMatrix[3].x * 9.7 + instanceMatrix[3].y * 3.8 + cityTime));');
  };
  const windows=put(h.group,new THREE.InstancedMesh(new THREE.PlaneGeometry(1,.68),material,2048));
  const dummy=new THREE.Object3D();
  const colors=['#99deff','#a49aff','#73a3ff','#fff2b3','#75ebe6','#ffa372'];
  for(let i=0;i<windows.count;i++) {
    const layer=Math.floor(i/128), a=(i%128+.32*layer)*pi/64;
    const r=layer<10?8.84-.27*layer:6.2-.53*(layer-9);
    // Lift the lower rows over the portals so their names stay legible.
    const arch=Math.pow(Math.abs(Math.cos(2*a)),10);
    const y=3.75+.24*layer+.33*Math.sin(3*a+layer*.13)+(1-layer/16)*arch*1.35;
    dummy.position.set(Math.sin(a)*r,y,-Math.cos(a)*r);
    dummy.rotation.set(-.25,-a,0);
    dummy.scale.setScalar((.19+random()*.18)*r/8);
    dummy.updateMatrix();
    windows.setMatrixAt(i,dummy.matrix);
    windows.setColorAt(i,new THREE.Color(colors[Math.floor(random()*colors.length)]).multiplyScalar(.52+random()*.68));
  }
  h.museum.updaters.push({hall:h,center:h.group.position,update(t){phase.value=t*.24;}});
  for (const r of [2.2,2.3,4.8]) put(h.group,lightRing(r,.012,neon('#80bfff',.74),96,true),0,.014);
  put(h.group,torus(2.55,.06,M.steel,6,64),0,7.63,0,pi/2);
  put(h.group,lightRing(2.54,.035,neon(h.accent,1.45)),0,7.58,0,pi/2);
}

function canopy(h) {
  const g=h.group;
  if(h.id==='web') city(h);
  if(h.id==='workers') {
    for(let i=-20;i<=20;i++) {
      const z=i*.31, y=5.4+.8*Math.sin(i*.22);
      tube(g,[[-10,7,z],[-5,y,z],[0,5.7,z*.5],[5,10.6-y,z],[10,7,z]],.038,i%5 ? M.copper : neon(h.accent,.92),16);
    }
    for (const x of [-5,0,5]) for(const z of [-6,6]) {
      limb(g,[x,7.96,z],[x,3.7,z],.025,M.frame);
      put(g,cyl(.12,.6,.38,M.brass),x,3.86,z);
      put(g,cyl(.56,.56,.044,neon('#ffda9a',1.4)),x,3.67,z);
    }
  }
  if(h.id==='cost') for(const r of [4.7,5,7]) {
    put(g,torus(r,.12,M.frame,6,80),0,7.2,0,pi/2);
    put(g,lightRing(r,.024,neon('#ffe3ad',.95)),0,7.05,0,pi/2);
  }
}

export function northRoom(h) {
  const {cx,cz,accent,group,level,museum}=h;
  const skin=put(museum.root,new THREE.Group(),cx,level,cz);
  h.bounds=new THREE.Box3(new THREE.Vector3(cx-10,level,cz-10),new THREE.Vector3(cx+10,level+9,cz+10));
  const doors=h.id==='web'?{2:'The Cost of Being Wrong',4:'After the Last Line',6:'The Invisible Workers'}:
    h.id==='workers'?{2:'The Lost Internet'}:{6:'The Lost Internet'};
  join(h,outline,8);
  for(let i=0;i<outline.length;i++) {
    const a=outline[i],b=outline[(i+1)%8];
    const angle=pi*i/4;
    if (doors[i]) {
      const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
      const dx=Math.cos(angle)*2,dz=Math.sin(angle)*2;
      wall(h,skin,a,[x-dx,z-dz],8,accent);
      wall(h,skin,[x+dx,z+dz],b,8,accent);
      put(skin,box(4,4.21,.22,M.hullDark),x,6.13,z,0,-angle);
      portal(skin,x,z,-angle,doors[i],accent);
      line(group,[x,z],[x*.46,z*.46],accent);
    } else wall(h,skin,a,b,8,accent,h.id==='cost' && i===4);
  }
  if(h.id==='web') for(const sign of [-1,1]) {
    const x=sign*10,u=sign*16;
    join(h,[[x,-2],[u,-2],[u,2],[x,2]],4,true);
    for(const z of [-2,2]) wall(h,skin,[x,z],[u,z],4,accent,true);
    line(skin,[x,0],[u,0],accent);
  }
  h.route=[[-4.6,4.6],[-4.6,0],[-4.6,-4.6],[0,-4.6],[4.6,-4.6],[4.6,0],[4.6,4.6],[0,4.6],[-4.6,4.6]];
  for(let i=1;i<h.route.length;i++) line(group,h.route[i-1],h.route[i],accent);
  put(group,title(h.title,8,1,accent),0,h.id==='web'?3.68:3.16,-9.72);
  canopy(h);
  installations(h);
}
