import * as THREE from 'three';
import { M, neon } from './materials.js';
import { put, box, plane, torus, cyl, tube, atlasLabel } from './props.js';
import { FONT, localizedTexture, canvasTexture } from './textures.js';
import { t } from '../i18n/locale.js';

function animate(h, update) {
  h.museum.updaters.push({hall:h, center:h.group.position, update});
}

// The entire sphere hangs clear of the visitor. Closed sites retain their
// frames but their links never come back. One draw for pages, one for links.
function observatory(h) {
  const group = put(h.group,new THREE.Group(),0,5.02,0,0,0,.24);
  h.museum.keep.push(group);
  const map = canvasTexture(128,88,c=>{
    c.fillStyle='#060f22'; c.fillRect(0,0,128,88);
    c.strokeStyle='#bbdeff'; c.lineWidth=3; c.strokeRect(2,2,124,84);
    c.fillStyle='#fff'; c.fillRect(3,3,121,10);
    c.fillStyle='#132a42'; c.fillRect(104,5,6,6); c.fillRect(115,5,6,6);
    c.fillStyle='#bcddff'; c.fillRect(9,22,44,44); c.fillRect(60,22,55,6);
    for(let i=0;i<5;i++) c.fillRect(60,37+i*8,i===4?24:50,3);
  });
  const windows=put(group,new THREE.InstancedMesh(new THREE.PlaneGeometry(.44,.30),
    new THREE.MeshBasicMaterial({map,side:THREE.DoubleSide,toneMapped:false}),126));
  const dummy=new THREE.Object3D(), points=[], from=[], rgb=[], ends=[];
  for(let i=0;i<windows.count;i++) {
    const p=new THREE.Vector3().setFromSphericalCoords(1.95,Math.acos(1-2*(i+.5)/windows.count),i*2.39996);
    points.push(p);
    dummy.position.copy(p); dummy.lookAt(p.clone().multiplyScalar(2)); dummy.updateMatrix();
    windows.setMatrixAt(i,dummy.matrix);
    windows.setColorAt(i,new THREE.Color(i%7===0?'#21304c':i%5===0?'#ffd4a3':'#8de6ff'));
    if(i%7===0) continue;
    for(const j of [i-8,i-13,i-21]) {
      if(j<0 || j%7===0) continue;
      from.push(...p.toArray(),...points[j].toArray()); ends.push(i,j);
      rgb.push(0,0,0,0,0,0);
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(from,3));
  const color=new THREE.Float32BufferAttribute(rgb,3);
  geo.setAttribute('color',color);
  put(group,new THREE.LineSegments(geo,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,
    blending:THREE.AdditiveBlending,depthWrite:false})));
  for (const r of [2.19,2.25]) put(group,torus(r,.009,neon('#8ed6ff',1.03),5,100),0,0,0,Math.PI/2);
  animate(h,time=>{
    group.rotation.y=time*.055;
    for(let i=0;i<ends.length;i+=2) {
      const v=Math.max(0,.27+.54*Math.sin(time*.69+ends[i]*.61+ends[i+1]*.4));
      color.setXYZ(i,v*.28,v*.72,v);
      color.setXYZ(i+1,v*.28,v*.72,v);
    }
    color.needsUpdate=true;
  });
}

function assembly(h) {
  // The through route from N1 stays on z=0.
  const g=put(h.group,new THREE.Group(),0,0,-2.15,0,Math.PI/2);
  h.localCollider(0,-2.15,5.9,1.72,1.25);
  put(g,box(1.72,.16,5.9,M.wood),0,.87);
  for (const x of [-.68,.68]) {
    for (const z of [-2.6,0,2.6]) put(g,box(.15,.82,.24,M.frame),x,.4,z);
    put(g,box(.06,.05,5.8,M.brass),x,.28);
  }
  for(let j=0;j<5;j++){
    const z=-2.54+j*.31;
    put(g,box(.97,.045,.28,M.beige),0,.98,z);
    for(let i=0;i<15;i++) put(g,box(.026,.006,.049,M.darkWood),i*.056-.4,1.005,z+.072*Math.sin(i*6*j+i));
  }
  for(let j=0;j<6;j++)for(let i=0;i<5;i++)
    put(g,torus(.073,.021,M.frame,6,14),.19*i-.38,1.066,.21*j-.53,0,Math.PI/2);
  for(let j=0;j<11;j++){
    const path=[];
    for(let k=0;k<7;k++) path.push([(j-5)*.073,1.078+.072*Math.sin(j*2+k*3),k*.22-.66]);
    tube(g,path,.014,j%2?M.copper:neon('#ffc088',.98),22);
  }
  for(let i=0;i<9;i++){
    const x=(i%3-1)*.355,z=1.45+Math.floor(i/3)*.47;
    put(g,box(.31,.024,.42,M.paper),x,.97,z);
    put(g,box(.255,.009,.245,i%3?M.steel:M.blue),x,.985,z-.045);
    put(g,box(.16,.009,.022,M.frame),x,.985,z+.14);
  }
  const labels=localizedTexture(1152,72,(c,w,height)=>{
    c.fillStyle='#191616'; c.fillRect(0,0,w,height);
    c.font='36px '+FONT.title; c.fillStyle='#ffda9a'; c.textAlign='center';
    [t('Punch','穿孔'),t('Weave','编织'),t('Label','标注')].forEach((s,i)=>c.fillText('0'+(i+1)+'  /  '+s,192+i*384,49));
  });
  const legend=new THREE.MeshBasicMaterial({map:labels,toneMapped:false});
  for (const sign of [-1,1]) {
    const edge=put(g,new THREE.Group(),sign*.864,.87,0,0,sign*Math.PI/2);
    for(let i=0;i<3;i++){
      put(edge,atlasLabel(1.24,.145,legend,i,3,1),sign*(1-i)*1.92);
    }
  }
  const trace=put(g,new THREE.Group());
  h.museum.keep.push(trace);
  const lamps=[];
  for(let i=0;i<3;i++){
    const lamp=new THREE.MeshBasicMaterial();
    lamps.push(lamp);
    for(const x of [-.81,.81]) put(trace,box(.037,.02,1.78,lamp),x,.958,(i-1)*1.92);
  }
  animate(h,time=>lamps.forEach((lamp,i)=>{
    const phase=Math.max(0,Math.cos(time*.65-i*2*Math.PI/3));
    lamp.color.set('#ffc177').multiplyScalar(.2+phase*phase*1.5);
  }));
}

function memorial(h) {
  const map=localizedTexture(1280,1152,(c,w,height)=>{
    c.fillStyle='#131b24'; c.fillRect(0,0,w,height);
    const names=[
      ['22 VII 1962','Mariner 1','水手一号'],
      ['1985 – 1987','Therac-25','Therac-25 放射治疗机'],
      ['04 VI 1996','Ariane 5  /  501','阿丽亚娜 5 号 501 次飞行'],
      ['23 IX 1999','Mars Climate Orbiter','火星气候探测者号'],
      ['01 VIII 2012','Knight Capital','骑士资本'],
    ];
    names.forEach(([date,en,zh],i)=>{
      const y=170+i*208;
      c.fillStyle='#68594b'; c.fillRect(68,y-108,w-136,3);
      c.fillStyle='#d9b48d'; c.font='49px '+FONT.mono;
      c.fillText(date,80,y);
      c.fillStyle='#eee5d9'; c.font='62px '+FONT.title;
      c.fillText(t(en,zh),551,y,650);
    });
    c.fillStyle='#68594b'; c.fillRect(68,height-50,w-136,3);
  });
  const slab=put(h.group,new THREE.Group(),0,0,0,0,-Math.PI/2);
  put(slab,plane(5.6,5.04,new THREE.MeshBasicMaterial({map,toneMapped:false})),0,.012,0,-Math.PI/2);
}

export function installations(h) {
  ({web:observatory,workers:assembly,cost:memorial})[h.id](h);
}
