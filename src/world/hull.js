// The pressure hull is independent of the interior batches. A distant hall
// can be culled through its doorway without taking its exterior with it.
import * as THREE from 'three';
import { box, cyl, put, torus, plane, tube } from './props.js';
import { SIDES, STEP, phi } from './geom.js';
import { UPPER } from './decks.js';
import { canvasTexture, rng, FONT } from './textures.js';
import { glow, neon } from './materials.js';
import { mergeStatic } from './merge.js';

const pi = Math.PI, sides = [-1,1];
const joint = (g,x,y,z,angle=0) => put(g,new THREE.Group(),x,y,z,0,angle);
const beam = (g,a,b,r,m) => {
  const axis = new THREE.Vector3(...b).sub(new THREE.Vector3(...a));
  const rod = put(g,cyl(r,r,axis.length()+.014,m,7),...a);
  rod.position.addScaledVector(axis,.5);
  rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),axis.normalize());
};

// A meridian section swept about the station axis. The optional deformation
// varies the section along the arc, so the skin and its inlays share a curve.
function sweep(g,mat,section,start=0,arc=2*pi,steps=144,warp=null) {
  const profile=section.map(([r,y])=>new THREE.Vector2(r,y));
  const geo=new THREE.LatheGeometry(profile,steps,start,arc);
  if(warp) {
    const pos=geo.attributes.position;
    for(let i=0;i<=steps;i++) {
      const t=i/steps, a=start+t*arc;
      for(let j=0;j<section.length;j++) {
        const [r,y]=warp(t,...section[j]);
        pos.setXYZ(i*section.length+j,r*Math.sin(a),y,r*Math.cos(a));
      }
    }
    geo.computeVertexNormals();
  }
  return put(g,new THREE.Mesh(geo,mat));
}

function finishes() {
  const metal=(color,roughness=.32,metalness=.42,extra={})=>new THREE.MeshStandardMaterial({
    color,roughness,metalness,envMapIntensity:.46,side:THREE.DoubleSide,...extra,
  });
  const rand=rng(2847);
  const foil=canvasTexture(1024,512,(c,w,h)=>{
    const gradient=c.createLinearGradient(0,0,0,h);
    for(const [t,color] of [[0,'#071632'],[.14,'#166797'],[.42,'#162664'],[.74,'#124d69'],[1,'#08132a']]) {
      gradient.addColorStop(t,color);
    }
    c.fillStyle=gradient;
    c.fillRect(0,0,w,h);
    for(let j=0;j<64;j++) {
      c.fillStyle=j%8?'#91f7ff47':'#020c19';
      c.fillRect(0,j*8,w,j%8?1:4);
    }
    for(let i=0;i<=64;i++) {
      c.fillStyle=i%4?'#0a142488':'#060a1b';
      c.fillRect(i*16,0,i%4?1:4,h);
      if(i%4===0) {
        c.fillStyle='#8dadce';c.fillRect(i*16+4,0,1.7,h);
      }
      c.fillStyle='#a3f4ff70'; c.fillRect(i*16+6,rand()*h,7,32);
    }
  },{repeat:[6,1]});
  // Tiny lit apertures are baked into one strip, shared by all ten halls.
  const windows=canvasTexture(1024,128,(c,w,h)=>{
    c.fillStyle='#071628';c.fillRect(0,0,w,h);
    for(let j=0;j<3;j++) for(let i=0;i<54;i++) {
      c.fillStyle=rand()<.36?'#123157':rand()<.28?'#ffc489':'#8ad9ff';
      c.fillRect(i*19,24+j*32,9+rand()*5,9);
    }
  });
  return {
    white:metal(0xc9d9ea,.4,.39),grey:metal(0x607a9d,.34,.51),
    frame:metal(0x1a2945),recess:metal(0x060f22,.22,.42),
    steel:metal(0x8faac7,.22,.69),paint:metal(0xf4f9ff,.26,.27),
    copper:metal(0xd7a37c,.26,.5),gold:metal(0xf6ca87,.3,.52),
    cells:metal(0xffffff,.28,.38,{map:foil,emissiveMap:foil,emissive:0x5bcbff,emissiveIntensity:.52}),
    port:new THREE.MeshBasicMaterial({map:windows,side:THREE.DoubleSide}),
    lamp:neon('#65edff',1.42),ice:neon('#bcefff',1.8),violet:neon('#9681ff',1.1),
    amber:glow('#ffc487',1.58),
  };
}

const cut=.374, span=2*(pi-cut);
function galleryRing(root,m) {
  // An uninterrupted dark pressure vessel behind the ten separate shells.
  // Its edges stop short of the south-facing Atrium windows.
  const band=(mat,profile)=>sweep(root,mat,profile,cut,span);
  band(m.frame,[[29,-2.1],[36,-3.6],[42.8,-2.1],[45.1,-.1],
    [45.13,5.91],[44.77,6.72],[43,7.17],[33,7.73],[28.2,7.15],[27,6.5]]);
  band(m.recess,[[44.86,-.2],[45.56,.56],[45.61,3.85],[45.46,5.52],[45,5.96]]);
  band(m.steel,[[44.99,-.2],[45.9,.5],[46,1.12],[45,1.21]]);
  band(m.lamp,[[45.66,1.28],[45.67,1.42]]);
  band(m.gold,[[45.56,3.62],[45.74,3.68],[45.72,3.84]]);
  band(m.grey,[[37,-3.53],[42,-2.94],[45.7,-1.13],[46,.03],[45.3,.19]]);
  band(m.violet,[[44.7,-1.74],[45.6,-1.31]]);
  for (const s of sides) {
    // Seal the ends of the equatorial belt beside the arrival windows.
    const cap=joint(root,0,0,0,s*cut);
    put(cap,box(.67,7.27,3.26,m.frame),0,2.96,43.63);
    put(cap,box(.83,6.68,1.88,m.grey),0,2.92,43.92);
    put(cap,box(.89,4.51,.092,m.lamp),0,3.02,44.57);
  }
  // The roofs sweep down into the Ring, keeping the inner glass clear.
  for(const [mat,rs] of [
    [m.frame,[[21,6.04],[21,6.7],[22.25,7.63],[26,7.91],[29.2,7.5]]],
    [m.white,[[20.92,6.59],[21.7,7.82],[22.22,8.01],[23.32,8.14],[23.68,7.68]]],
    [m.lamp,[[20.97,6.28],[20.97,6.52]]],
    [m.recess,[[23.47,7.89],[24.46,8.07],[26.75,7.96],[27.4,7.65]]],
    [m.copper,[[24.6,8.08],[25.06,8.14]]],
    [m.ice,[[25.23,8.15],[25.4,8.15]]],
    [m.grey,[[26.16,7.95],[27.04,8.29],[29.72,8.27],[31.63,7.45]]],
    [m.frame,[[20.92,-.32],[21,-1.99],[22,-2.58],[29.6,-2.06]]],
  ]) {
    // Turn the inner rim continuously past the Atrium. The outer plates
    // stop at the taller arrival module instead of piercing its walls.
    if(rs.some(([r])=>r>27)) sweep(root,mat,rs,cut,span);
    else sweep(root,mat,rs);
  }
  sweep(root,m.grey,[[26.16,7.95],[26.89,8.29],[27.52,8.38]],-cut,2*cut,26);
  // The edge panels next to the wider arrival module are slightly shorter.
  for(let i=1;i<SIDES;i++){
    const a=Math.max(cut,(i-.5)*STEP+.012);
    const b=Math.min(2*pi-cut,(i+.5)*STEP-.012);
    const warp=(t,r,y)=>{
      const edge=(2*t-1)**4;
      return [r-edge*Math.max(0,(r-36)/11)*1.14, y-edge*.86];
    };
    const shell=(mat,p)=>sweep(root,mat,p,a,b-a,24,warp);
    shell(m.white,[[45.16,4.06],[46.14,4.3],[46.65,4.87],[46.53,5.77],[45.54,7.36],
      [43.57,8.68],[41,9.57],[36.6,10.02],[32.05,9.72],[29.4,9.07],[27.64,8.22],[27,7.52]]);
    shell(m.recess,[[46.49,5.92],[46.15,6.47],[45.58,7.41],[45.11,7.74]]);
    shell(m.lamp,[[46.29,6.33],[46.17,6.53]]);
    shell(m.steel,[[43.64,8.72],[41.93,9.31],[41.49,9.44]]);
    shell(m.frame,[[33.14,9.85],[32.3,9.81],[30.12,9.29]]);
    shell(m.gold,[[33.18,9.86],[32.96,9.86]]);
    shell(m.ice,[[30.83,9.53],[30.6,9.47]]);
    // A band of instrument windows and a sculpted recess along each crown.
    sweep(root,m.port,[[45.65,1.8],[45.68,3.4]],a+.04,b-a-.08,20);
    const center=joint(root,0,0,0,(a+b)/2);
    const size=i%3===0?1:.79;
    const lens=joint(center,0,9.91,37.6);
    lens.scale.set(1.26*size,1,.66);
    sweep(lens,m.grey,[[4,.01],[3.6,.36],[2.92,.46],[2.65,.11]],0,2*pi,52);
    put(lens,cyl(2.93,2.93,.39,m.recess,48),0,.19);
    put(lens,torus(2.66,.056,m.lamp,6,56),0,.41,0,pi/2);
    stencil(lens,'H '+String(SIDES-i).padStart(2,'0'),3.74,1.96,0,.414,0);
    // Recessed strips and service catches break up the scale of each plate.
    for (const s of sides) {
      const u=s<0 ? .135 : .655;
      const strip=(mat,section,f,len)=>sweep(root,mat,section,a+(b-a)*f,(b-a)*len,10,
        (t,r,y)=>warp(f+t*len,r,y));
      strip(m.frame,[[40.42,9.715],[39.11,9.84]],u,.21);
      for(let k=0;k<9;k++) {
        strip(k===2 || k===6 ? m.amber : m.steel,[[40.27,9.77],[39.26,9.88]],u+.01+.022*k,.012);
      }
      strip(m.grey,[[35.12,9.99],[34.78,9.96]],u,.21);
      strip(m.gold,[[38,9.99],[37.72,10.01]],u+.034,.13);
    }
    // Delicate radial seams follow the curvature of the shell.
    for(const s of sides) {
      const angle=s*(b-a)*.365;
      const seam=joint(center,0,0,0,angle);
      const profile=[[30,9.28],[32.3,9.79],[36.6,10.08],[40.99,9.63],[43.52,8.74],[45.58,7.39]];
      tube(seam,profile.map(([r,y])=>[0,...warp(.865,r,y).reverse()]),.06,m.frame,26);
      put(center,box(.52,2.44,.47,m.grey),s*9.02,2.7,44.78);
    }
  }
}

function stencil(g,name,w,d,x,y,z) {
  const map=canvasTexture(512,160,(c,W,H)=>{
    c.fillStyle='#071328';c.fillRect(0,0,W,H);
    c.fillStyle='#a8f1ff';c.fillRect(0,0,12,H);
    c.fillStyle='#e7ebeb';c.textAlign='center';
    c.font='bold 112px '+FONT.display;c.fillText(name,268,119,439);
  });
  put(g,plane(w,d,new THREE.MeshStandardMaterial({map,roughness:.87})),x,y,z,-pi/2,0,pi);
}

function atriumHull(root,m,p) {
  const a=p.atrium;
  const g=joint(root,0,a.h,a.cz);
  const polygon = new THREE.Shape(a.poly.map(([x,z])=>new THREE.Vector2(x,-z)));
  const hull = new THREE.ExtrudeGeometry(polygon,{depth:.38,bevelEnabled:false});
  const uv = hull.attributes.uv;
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)/5,uv.getY(i)/4);
  put(g,new THREE.Mesh(hull,m.grey),0,.075,0,-pi/2);
  for (let i=0;i<a.poly.length;i++) {
    const [x,z]=a.poly[i], [u,v]=a.poly[(i+1)%a.poly.length], len = Math.hypot(u-x,v-z);
    const frame = joint(g,(u+x)/2,0,(v+z)/2,Math.atan2(z-v,u-x));
    put(frame,box(len+.23,.77,.67,m.frame),0,.22);
    put(frame,box(len-.61,.48,.77,m.white),0,.45);
    put(frame,box(len-.9,.125,.53,m.steel),0,.708);
    put(frame,box(len-.12,1.24,.72,m.grey),0,-a.h-.65);
    put(frame,box(.69,a.h+1.46,.75,m.frame),len/2,-a.h/2);
  }
  // Grooved cheeks connect the higher arrival pod to both pressure shells.
  for(const s of sides) {
    const join=joint(root,0,0,-a.cz,0);
    const angle=s<0 ? -cut-.01 : .27;
    sweep(join,m.grey,[[26.95,.31],[29,.54],[35,.65],[41,.81],[44,.47]],angle,cut-.26,15);
    sweep(join,m.steel,[[29,.57],[30.16,.66]],angle,cut-.26,15);
  }
  // Central service dome above the Atrium reflector.
  sweep(g,m.white,[[9.65,.47],[8.49,1.12],[6.38,1.99],[3.11,2.39],[0,2.55]],0,2*pi,80);
  for (const [r,h] of [[9.07,.88],[6.23,2.12],[3.1,2.43]]) put(g,torus(r,.078,m.lamp,8,80),0,h,0,pi/2);
  put(g,cyl(3,3,.23,m.recess,64),0,2.5);
  stencil(g,'MASE',4.36,1.27,0,2.623,0);
}

// The observatory is carried on an annular service drum with an open bore
// beneath the Loom. Leave the south bay clear for the lift.
function bearing(root,m,p) {
  const y=p.coreH;
  const ring = (r,h,d,mat) => {
    put(root,cyl(r,r,d,mat,64,true),0,h);
    put(root,torus(r,.09,m.steel,6,64),0,h+d/2,0,pi/2);
  };
  ring(8.63,y+.36,.76,m.grey);
  ring(7.31,10.63,1.03,m.frame);
  ring(6.84,12.56,4,m.grey);
  ring(7.96,14.89,.75,m.copper);
  ring(13.18,15.52,.86,m.frame);
  for (const [outer,inner,h] of [[8.63,6.81,9.92],[13.19,6.79,15.09],[13.21,3.1,15.93]]) {
    const disk=new THREE.Mesh(new THREE.RingGeometry(inner,outer,64),m.frame);
    put(root,disk,0,h,0,h===9.92 ? -pi/2 : pi/2);
  }
  // The only exposed face of the drum is seen from the moving lift.
  // A field of light passes between the braces on the archive seal.
  const seal=canvasTexture(1536,512,(c,w,h)=>{
    c.translate(w/2,h/2);
    c.fillStyle='#09162a';c.fillRect(-w/2,-h/2,w,h);
    for(let i=-70;i<=70;i++) {
      const length=14+75*(1+Math.cos(i*.18))*(.3+.7*Math.cos(i*.052)**2);
      c.fillStyle=i<0?'#f5c083':'#8ff0ff';
      c.fillRect(4.6*i,-length,1.9,2*length);
    }
    c.font='420px '+FONT.mono;
    c.textAlign='center';c.textBaseline='middle';
    c.fillStyle='#ffcb89';c.fillText('{',-488,-21);
    c.fillStyle='#99f3ff';c.fillText('}',488,-21);
  });
  put(root,plane(8,2.72,new THREE.MeshBasicMaterial({map:seal})),0,12.31,7.17);
  for(let i=0;i<SIDES;i++){
    const g=joint(root,0,0,0,phi(i));
    put(g,box(2.91,3.54,.53,m.white),0,12.57,6.77);
    put(g,box(2.03,2.18,.62,m.frame),0,12.57,6.78);
    put(g,box(1.82,.13,.68,m.lamp),0,13.27,6.78);
    // Lower trusses transfer the weight of the central drum into the
    // Ring clear of its glass walls and the Core approach.
    if ([1,4,6,8].includes(i)) {
      const truss = joint(g,0,-1.63,8.85);
      for (const s of sides) {
        put(truss,box(.22,1.04,13.2,m.frame),s*.93,0,6.4);
        put(truss,box(.27,.14,13.2,m.steel),s*.93,.53,6.4);
        for (let k=0;k<6;k++) beam(truss,[s*.88,.31,k*2.1],[-s*.88,.31,(k+1)*2.1],.08,m.steel);
      }
      put(truss,box(1.08,.87,13.3,m.copper),0,-.34,6.45);
    }
    if(i===p.bridgeFacet) continue;
    for(const s of sides){
      beam(g,[s*1.36,10.1,7.74],[s*.34,15.36,13.41],.234,m.steel);
      beam(g,[s*.79,14.96,11.45],[s*1.36,10.1,7.74],.143,m.gold);
    }
    put(g,box(1.88,.62,3.43,m.white),0,14.96,12.71);
  }
  sweep(root,m.white,[[9.1,13.76],[11,14.01],[13.23,15.1],[13.29,15.71],[12.91,15.8]]);
  sweep(root,m.lamp,[[13.26,15.06],[13.35,15.35]]);
  // Curve the gallery sill into the glazed bay. The gap underneath the
  // southern threshold leaves the vertical pressure tube unobstructed.
  sweep(root,m.white,[[14.1,14.73],[16.13,14.97],[17.33,15.53],[17.03,15.91],[15.78,15.9]],.147,2*pi-.294);
  sweep(root,m.lamp,[[16.84,15.25],[17.21,15.39]],.147,2*pi-.294);
  const bay=joint(root,0,0,16);
  sweep(bay,m.white,[[9.33,15.29],[10.32,15.72],[10.32,15.95],[9.63,15.98]],-pi/2,pi,60);
  sweep(bay,m.amber,[[10.31,15.72],[10.34,15.81]],-pi/2,pi,60);
  sweep(bay,m.grey,[[9.87,20.17],[10.37,20.26],[10.24,20.57],[9.63,20.6]],-pi/2,pi,60);
  // Exterior sill and canopy rims bind the eight facets of the glass deck.
  const edges=[[-10,16],[-16,10],[-16,-10],[-10,-16],[10,-16],[16,-10],[16,10],[10,16]];
  for(const [i,[x,z]] of edges.entries()){
    const [u,v]=edges[(i+1)%8], len=Math.hypot(u-x,v-z);
    const g=joint(root,(u+x)/2,UPPER,(v+z)/2,Math.atan2(z-v,u-x));
    const corner=joint(root,x,UPPER,z,Math.atan2(x,z));
    put(corner,box(.37,9.5,.45,m.frame),0,4.52,.16);
    for (const v of [1.57,7.49]) put(corner,box(.31,3.06,.28,m.steel),0,v,.4);
    for(const h of [-.34,9.37]){
      if(i===7 && h<0) {
        for(const s of sides) put(g,box(7.9,.62,.46,m.frame),s*6.05,h);
        continue;
      }
      put(g,box(len,.62,.46,m.frame),0,h);
      const n=Math.ceil(len/4);
      for(let j=0;j<n;j++) {
        const tx=(j-(n-1)/2)*len/n;
        put(g,box(len/n-.12,.37,.61,m.white),tx,h);
        put(g,box(.37,.435,.646,m.grey),tx,h);
      }
    }
  }
  for (const r of [15.93,8.02,4.78,2.18]){
    const h=r>10?25.63:r>6?27.54:r>4?28.06:28.31;
    put(root,torus(r,.124,r>5?m.paint:m.copper,7,112),0,h,0,pi/2);
  }
}

// A pair of curved photovoltaic sails follow the horizon. Each span narrows
// at the tips, with a second, finer collector separated by a strip of sky.
function sails(root,m) {
  const start=.455, arc=pi-start-.131;
  function contour(t,r,y) {
    const k=Math.sin(pi*t);
    return [53+1.55*k+(r-54)*(.06+.94*k**.61),
      y-2.6+7.3*t+3.68*Math.sin(t*2*pi-.84)+.16*(r-54)*Math.cos(t*pi)];
  }
  for(const side of sides){
    const a=side<0?2*pi-start-arc:start;
    const warp=(u,r,y)=>contour(side<0?1-u:u,r,y);
    const skin=(mat,p)=>sweep(root,mat,p,a,arc,120,warp);
    skin(m.frame,[[49.9,.12],[50,-.59],[57.86,-.35],[58.06,.11],[57.48,.17],[50.23,.17],[49.9,.12]]);
    skin(m.cells,[[57.52,.227],[50.57,.227]]);
    skin(m.white,[[50.51,.1],[50.1,.53],[49.27,.37],[49.12,-.44],[50.02,-.6]]);
    skin(m.gold,[[50.84,.26],[50.53,.26]]);
    skin(m.ice,[[49.06,.23],[49.03,-.08]]);
    skin(m.lamp,[[57.87,.27],[57.5,.26]]);
    skin(m.white,[[60.63,-.13],[61.37,.03],[60.38,.33],[59.24,.42],[59.73,-.04]]);
    skin(m.violet,[[61.28,.12],[60.56,.37]]);
    for(let i=0;i<23;i++) {
      const t=(i+.5)/23;
      const frame=joint(root,0,0,0,side*(start+t*arc));
      const p=(r,y)=>{ const [z,h]=contour(t,r,y); return [0,h,z]; };
      beam(frame,p(50.2,.29),p(58.02,.29),.074,m.steel);
      if(i%3===1) beam(frame,p(57.4,.18),p(60.35,.18),.16,m.grey);
      if(i!==4 && i!==11 && i!==18) continue;
      const [,y,r]=p(49.73,0);
      for(const s of sides) {
        const pts=[[s*3.33,2.88,45.1],[s*2.33,3.59,46.97],[s*.91,y+.42,r-.89],[s*.67,y,r+.32]];
        tube(frame,pts,.47,m.white,28);
        tube(frame,pts.map(([x,h,z])=>[x,h+.44,z]),.053,m.lamp,28);
      }
      put(frame,cyl(1.12,1.25,1.26,m.frame,32),0,y,r);
      put(frame,torus(.86,.07,m.amber,6,32),0,y+.67,r,pi/2);
    }
  }
}

// The armillary above the glass roof repeats the intersecting ellipses of
// the instrument in the Atrium. Keep its lowest point above the Mars bay.
function crown(root,m,museum) {
  sweep(root,m.frame,[[14.83,25.24],[16.5,25.24],[17.48,25.72],[17.1,26.08],[14.63,26.08]]);
  sweep(root,m.paint,[[17.2,25.72],[17.69,26.12],[16.81,26.51],[14.29,26.66],[13.32,26.13]]);
  sweep(root,m.lamp,[[17.68,25.83],[17.71,26.07]]);
  sweep(root,m.gold,[[14.81,26.74],[14.11,26.7]]);
  sweep(root,m.steel,[[4.66,28.1],[4.29,28.66],[3.67,28.72],[3.21,28.15]],0,2*pi,72);
  put(root,torus(3.99,.095,m.ice,8,76),0,28.74,0,pi/2);
  const dial=joint(root,0,28.49,0,-.4);
  dial.rotation.z=.177;
  sweep(dial,m.gold,[[20.93,-.09],[21.33,0],[21.06,.13],[20.65,.15],[20.93,-.09]]);
  put(dial,torus(20.69,.069,m.amber,6,180),0,.16,0,pi/2);
  for(let i=0;i<96;i++){
    const arm=joint(dial,0,0,0,2*pi*i/96);
    put(arm,box(.053,.105,i%8?.23:.84,m.ice),0,.19,20.87);
  }
  put(dial,torus(22.26,.031,m.steel,6,180),0,-.31,0,pi/2);
  const marks=new THREE.Group();
  for(const [r,y,mat] of [[21.24,0,m.ice],[22.26,-.31,m.violet]]) {
    for(let i=0;i<3;i++){
      const arm=joint(marks,0,y,0,2*pi*i/3);
      const star=put(arm,new THREE.Mesh(new THREE.SphereGeometry(.32,16,10),mat),0,0,r);
      star.scale.set(1.5,1,1);
      sweep(arm,mat,[[r+.075,.1],[r-.075,.1]],0,.46,24);
    }
  }
  mergeStatic(marks,()=>false);
  dial.add(marks);
  museum.keep.push(marks);
  museum.updaters.push({always:true, update(t,dt,ex,{player}){
    if(!player.reduceMotion) marks.rotation.y-=dt*.043;
  }});
}

// Continue the station's meridian profiles around each clipped octagon.
// At the two link tubes and the Mars window the belt opens, leaving only
// the roof and the tapered lower fairing across the aperture.
function northHull(root,m,halls) {
  for (const hall of halls.filter(h=>h.wing)) {
    const g=joint(root,hall.cx,hall.level,hall.cz);
    const edge=(angle,r,y)=>{
      const x=Math.abs(Math.sin(angle)), z=Math.abs(Math.cos(angle));
      const wall=Math.min(10/Math.max(x,z),17/(x+z));
      return [r+(wall-10)*Math.min(1,r/9.5),y];
    };
    const skin=(mat,profile,a=0,b=2*pi)=>sweep(g,mat,profile,a,b-a,Math.ceil(20*(b-a)),
      (t,r,y)=>edge(a+(b-a)*t,r,y));
    skin(m.grey,[[0,-2.14],[7.1,-1.89],[9.9,-1.04],[10.54,-.41],[10.6,.04]]);
    skin(m.lamp,[[10.59,-.16],[10.62,.02]]);
    skin(m.frame,[[10.66,7.85],[10.87,8.15],[10.51,8.5],[7.5,8.84],[0,8.88]]);
    skin(m.white,[[10.95,8.17],[10.65,8.52],[9,9.07],[7,9.19],[6.84,8.85]]);
    skin(m.ice,[[8.85,9.13],[8.61,9.15]]);
    skin(m.copper,[[7.27,9.21],[7.1,9.21]]);
    const web=hall.id==='web', cost=hall.id==='cost';
    const gap=[cost ? .65 : web ? .53 : 0, cost ? 0 : .22, 0, web || cost ? .22 : 0];
    for(let i=0;i<4;i++) {
      const a=i*pi/2+gap[i], b=(i+1)*pi/2-gap[(i+1)%4];
      const plate=(mat,section)=>skin(mat,section,a,b);
      plate(m.recess,[[10.52,-.1],[10.73,2.79],[10.94,4.64],[10.64,8.13]]);
      plate(m.grey,[[10.55,.1],[11,.87],[11.06,1.65],[10.78,1.97]]);
      plate(m.port,[[10.81,2.14],[10.98,4.23]]);
      plate(m.lamp,[[10.99,4.38],[11,4.57]]);
      plate(m.steel,[[10.98,4.75],[11.31,5.07],[11.31,5.55],[10.97,6.03]]);
      plate(m.white,[[10.96,5.99],[11.28,6.44],[11.27,7.22],[10.74,7.86]]);
      plate(m.violet,[[10.88,7.78],[10.83,7.92]]);
      for (const u of [a+.085,(a+b)/2,b-.085]) {
        const rib=joint(g,0,0,0,u);
        const r=edge(u,11.12,0)[0];
        put(rib,box(.51,5.45,.32,m.frame),0,3.35,r);
        put(rib,box(.31,2.38,.15,m.copper),0,3.23,r+.2);
      }
    }
    sweep(g,m.frame,[[7.15,8.93],[6.95,9.39],[5.84,9.47],[5.34,9.22],[0,9.14]],0,pi*2,64);
    sweep(g,m.lamp,[[6.42,9.52],[6.12,9.52]],0,pi*2,64);
    sweep(g,m.cells,[[5.51,9.43],[4.1,9.93],[1.78,10.19],[0,10.2]],0,pi*2,64);
    for(const a of sides) {
      const strut=joint(g,a*4.35,0,0);
      const offset=web?0:cost?-6:6;
      beam(strut,[0,-1.34,3.5],[offset,-7.67,web?9:13],.52,m.grey);
      beam(strut,[0,-1.75,4.5],[offset,-7.67,web?11:15],.18,m.ice);
    }
    if (web) for (const side of sides) {
      put(g,box(6,.55,5.8,m.grey),side*13,-.42);
      for (const z of [-2.84,2.84]) put(g,box(6,.16,.19,m.ice),side*13,-.27,z);
    }
  }
}

export function buildHull(museum,plan) {
  const root = new THREE.Group();
  const m = finishes();
  galleryRing(root,m);
  sails(root,m);
  atriumHull(root,m,plan);
  bearing(root,m,plan);
  museum.keep ??= [];
  crown(root,m,museum);
  northHull(root,m,museum.halls);
  mergeStatic(root,o=>museum.keep.includes(o));
  const surfaces = new Set();
  root.traverse(o=>{
    if(!o.isMesh || !o.material.isMeshStandardMaterial) return;
    o.castShadow=o.receiveShadow=true;
    surfaces.add(o.material);
  });
  // Outside the windows there is no gallery fill light. Preserve a cool
  // bounce from the sky, with much stronger direct sunlight on the hull.
  for(const mat of surfaces) mat.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      outgoingLight = .43 * outgoingLight + 2.57 * reflectedLight.directDiffuse + 1.15 * reflectedLight.directSpecular;
      #include <opaque_fragment>`);
  };
  museum.root.add(root);
  museum.keep.push(root);
  return root;
}
