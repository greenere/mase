import * as THREE from 'three';
import { works } from '../i18n/wing.js';
import { t } from '../i18n/locale.js';
import { M, glow, neon } from '../world/materials.js';
import { box, rbox, cyl, sph, plane, torus, limb, tube, plinth, put, crt, keyboard, mug, paperStack } from '../world/props.js';
import { FONT, canvasTexture, localizedTexture } from '../world/textures.js';
import { mergeStatic } from '../world/merge.js';
import { northRoom, northPassage } from '../world/north.js';
import { chapters, UPPER } from '../world/decks.js';
import { activity } from './wing-activities.js';

const pi=Math.PI;
const stand=()=>new THREE.Group();
const ball=(g,mat,x,y,z,w,h,d)=>put(g,sph(1,mat,16,10),x,y,z).scale.set(w,h,d);
function mount(h,id,x,z,rot,build) {
  const object=stand(), state={}, keep=[];
  const props=build(object,state,keep) || {};
  const widget=activity(id,state);
  h.add({...works[id],object,pos:[x,z],rot,field:false,merge:true,keep,widget,...props});
}

function dais(g,r,color) {
  put(g,cyl(r,r,.12,M.frame,40),0,.06);
  put(g,cyl(r*.86,r*.93,.69,M.plinthBody,40),0,.46);
  put(g,cyl(r*.95,r*.95,.08,M.steel,40),0,.84);
  for (const y of [.12,.88]) put(g,torus(r*.92,.014,neon(color,1.25),5,48),0,y,0,pi/2);
}

function display(g,x,y,z,w,h,draw) {
  const map=localizedTexture(480,Math.round(480*h/w),draw);
  const mesh=put(g,plane(w,h,new THREE.MeshBasicMaterial({map,toneMapped:false})),x,y,z);
  return mesh;
}
function lines(bg,ink,rows) {
  return (c,w,h)=>{
    c.fillStyle=bg; c.fillRect(0,0,w,h);
    const copy=rows();
    const dy=(h-30)/copy.length;
    c.font='500 '+Math.min(36,dy*.66)+'px '+FONT.mono;
    c.textBaseline='middle';
    copy.forEach((s,i)=>{
      c.fillStyle=i===0 ? ink : '#cad9ec';
      c.fillText(s,20,15+(i+.5)*dy,w-40);
    });
  };
}

export function stack(h) {
  mount(h,'recursion',3.75,2.5,-2.12,(g,s)=>{
    dais(g,.7,h.accent);
    put(g,cyl(.065,.12,2.05,M.frame),0,1.9);
    const lamps=put(g,new THREE.InstancedMesh(new THREE.BoxGeometry(.023,.058,1),neon('#ff9f70',1.4),30));
    const edge=new THREE.Object3D();
    for(let i=0;i<30;i++) {
      const tier=put(g,stand(),0,.94+i*.066,0,0,i*.44);
      const r=.7-i*.01;
      put(tier,box(r,.052,r*.38,M.beige),r/2);
      edge.position.set(r,0,0);
      edge.scale.z=r*.36;
      tier.updateMatrix();
      edge.updateMatrix();
      lamps.setMatrixAt(i,edge.matrix.premultiply(tier.matrix));
      put(tier,cyl(.011,.011,.16,M.copper,6),r*.94,.1);
    }
    lamps.computeBoundingSphere();
    s.climb=n=>{s.depth=n; lamps.count=5*n;};
    s.reset=()=>s.climb(1);
    s.reset();
    return {collide:{radius:.73},placard:{left:true}};
  });
}

export function dependencyTree(h) {
  mount(h,'dependencies',3.75,2.5,-2.12,(g,s,keep)=>{
    dais(g,.64,h.accent);
    put(g,box(.45,.4,.45,M.beige),0,1.09);
    put(g,box(.09,.405,.46,M.copper),0,1.09);
    const layers=[];
    // Ternary tree. Keep four batches so an installation can unfold one tier at a time.
    let parents=[[0,1.28,0]];
    for(let depth=0;depth<4;depth++) {
      const layer=put(g,stand()), children=[];
      parents.forEach(([x,y,z],j)=>{
        for(let n=0;n<3;n++) {
          const i=j*3+n, count=parents.length*3;
          const a=(i+.5)*2*pi/count;
          const r=.24+depth*.19;
          const p=[Math.sin(a)*r,y+.42+.13*Math.sin(3.1*i+depth)+.12*Math.cos(1.55*i),Math.cos(a)*r*.7];
          limb(layer,[x,y,z],p,.018-depth*.003,M.copper,5);
          const size=.1-depth*.016;
          put(layer,box(size,size,size,neon(depth===3?'#ffd798':'#f99664',1.28)),...p);
          children.push(p);
        }
      });
      mergeStatic(layer,()=>false);
      keep.push(layer);
      layers.push(layer);
      parents=children;
    }
    s.grow=(on,instant)=>{
      s.grown=on;
      layers.forEach((layer,i)=>{layer.visible=i===0 || (on && instant);});
      s.age=instant?2:0;
    };
    s.reset=()=>s.grow(false,true);
    // Register the mature tree's full bounds, including the hidden branches.
    return {placard:{left:true},collide:{radius:.68},update(t,dt){
      s.age=(s.age??0)+dt;
      layers.forEach((layer,i)=>{layer.visible=i===0 || (s.grown && (!dt || s.age>.35*i));});
    }};
  });
}

export function annex(h) {
  northPassage(h);
  h.chapter=chapters[0];
  mount(h,'captcha',-1.48,-19.55,pi/2,g=>{
    put(g,plinth(.86,.63,1.23));
    put(g,rbox(2,.78,.18,.075,M.shell),0,1.57);
    display(g,0,1.57,.092,1.91,.7,(c,w,h)=>{
      c.fillStyle='#ecf1f7';c.fillRect(0,0,w,h);
      c.strokeStyle='#537193';c.lineWidth=5;c.strokeRect(28,59,56,56);
      c.fillStyle='#142a3d';c.font='500 32px '+FONT.display;
      c.fillText(t('I am not a robot','我不是机器人'),110,99,288);
      c.fillStyle='#3a6cc4';c.fillRect(411,60,46,46);
    });
    for(const x of [-.27,0,.27]) put(g,box(.16,.039,.05,neon('#79d7ff',1.4)),x,.95,.32);
  });
  h.chapter=chapters[2];
  mount(h,'machine-joke',5.5,-19.55,-pi/2,(g,s,keep)=>{
    dais(g,.91,'#ffc982');
    const pulse=put(g,stand(),0,1.72);
    for (const side of [-1,1]) {
      const a=put(g,stand(),side*.86,1.25,0,0,0,-side*.3);
      put(a,cyl(.05,.12,.92,M.brass));
      put(a,cyl(.32,.09,.17,M.shell),0,.49);
      put(a,torus(.32,.018,M.gold),0,.58,0,pi/2);
      put(a,sph(.064,neon('#ffce91',2)),0,.64);
    }
    for(let i=0;i<51;i++) {
      const v=Math.sin(i*.9)*Math.cos(i*.26);
      const height=i>23 && i<32 ? .037 : .12+.72*Math.abs(v);
      put(pulse,box(.019,height,.022,neon(i<26?'#ffa970':'#9ae1ff',1.44)),(i-25)*.029,0,.04);
    }
    mergeStatic(pulse,()=>false);
    const cursor=put(g,sph(.055,glow('#fff8c1',1.8)),0,1.72,.13);
    keep.push(pulse,cursor);
    let time=6;
    s.play=still=>{time=still?6:0;s.played=true;};
    s.reset=()=>{time=6;s.played=false;};
    return {update(t,dt){
      time=dt?time+dt:6;
      cursor.visible=time<4.2;
      cursor.position.x=(Math.min(time/4.2,1)-.5)*1.48;
      pulse.scale.y=cursor.visible ? .9+.22*Math.sin(time*8) : .72;
    }};
  });
  h.chapter=chapters[3];
  mount(h,'human-interface',-1.48,-24.25,pi/2,(g,s,keep)=>{
    put(g,plinth(1.78,.53,.85));
    put(g,box(2.04,1.2,.2,M.frame),0,1.48);
    const panels=[()=>[t('PIER 03','三号码头'),'18:05',t('One seat left','余座 1')],()=>['00000011','00010010','00000101','00000001']].map(rows=>
      display(g,0,1.48,.11,1.87,1.04,lines('#07142a','#ffc584',rows)));
    keep.push(...panels);
    panels[1].visible=false;
    s.flip=()=>{s.binary=!s.binary;panels[0].visible=!s.binary;panels[1].visible=s.binary;};
  });
  mount(h,'petition',5.5,-24.25,-pi/2,g=>{
    put(g,plinth(1.84,1.06,.76));
    put(g,box(1.82,1.68,1.02,M.glass),0,1.6);
    for (const x of [-.91,.91]) for(const z of [-.51,.51]) put(g,box(.035,1.68,.035,M.brass),x,1.6,z);
    put(g,box(1.86,.08,1.08,M.frame),0,2.47);
    put(g,box(1.65,.025,.82,neon('#fff1cc',1.38)),0,2.42);
    put(g,torus(.31,.016,M.gold),0,.78,0,pi/2);
  });
  mount(h,'running',-1.48,-28.96,pi/2,(g,s,keep)=>{
    dais(g,.83,'#84ffbe');
    const map=canvasTexture(384,288,lines('#07170e','#99ffb2',()=>['> hello, world','> hello, world','> hello, world','> _']),{live:true});
    const monitor=put(g,crt({tex:map,w:1.29,body:M.beige,depth:.65}),0,.88,.27);
    const screen=monitor.userData.screen;
    keep.push(screen);
    let since=0;
    s.count=3;
    const repaint=()=>{
      const c=map.image.getContext('2d');
      lines('#07170e','#92ffb0',()=>['# '+String(s.count).padStart(6,'0'),...Array(Math.min(4,s.count)).fill('hello, world'),s.stopped?'[ STOP ]':'> _'])(c,384,288);
      map.needsUpdate=true;
      screen.material.emissiveIntensity=s.stopped ? .42 : 1.4;
      s.refresh?.();
    };
    s.toggle=()=>{s.stopped=!s.stopped;if(!s.stopped) s.count=1;since=0;repaint();};
    repaint();
    return {update(t,dt){if(!s.stopped && (since+=dt)>3){s.count++;since=0;repaint();}}};
  });
  h.chapter=null;
}

function workbench(g,w=2,d=1) {
  for(const x of [-1,1]) for(const z of [-1,1]) put(g,box(.085,.94,.085,M.frame),x*(w/2-.11),.47,z*(d/2-.1));
  put(g,box(w,.1,d,M.wood),0,.95);
  put(g,box(w-.18,.08,.09,M.brass),0,.21,-d/2+.1);
}

function browser(g,heading,rows,theme) {
  workbench(g);
  const tex=localizedTexture(480,360,(c,w,h)=>{
    const [bg,ink,accent]=theme;
    c.fillStyle=bg; c.fillRect(0,0,w,h);
    c.fillStyle=accent; c.fillRect(0,0,w,38);
    c.fillStyle='#fff'; c.font='21px '+FONT.mono; c.fillText('http://'+heading,12,26);
    c.fillRect(444,8,20,20);
    rows().forEach((s,i)=>{
      c.fillStyle=ink;c.font=(i?'23':'bold 34')+'px '+FONT.display;
      c.fillText(s,23,100+i*47,w-42);
      if (i>0 && i<4) c.fillRect(23,104+i*47,c.measureText(s).width,1);
    });
  });
  put(g,crt({w:1.22,tex,body:M.putty,depth:.6,screenIntensity:.84}),0,1,.14);
  put(g,keyboard({w:1.03,d:.29}),0,1,.33);
  ball(g,M.beige,.71,1.06,.28,.085,.052,.125);
  put(g,mug(M.blue),-.82,1,.12).scale.setScalar(1.5);
}

function windowCat(g) {
  put(g,plinth(2.22,1.04,.76,M.darkWood));
  const window=display(g,0,1.66,-.47,2.15,1.78,(c,w,h)=>{
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#40427d'); sky.addColorStop(.58,'#ff9768');sky.addColorStop(1,'#ffedb2');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.fillStyle='#fff1b5';c.beginPath();c.arc(342,172,49,0,pi*2);c.fill();
    for(let i=0;i<19;i++) {
      const y=214+50*Math.sin(i*1.5);
      c.fillStyle='#383557';c.fillRect(27*i,y,34,h-y);
      c.fillStyle='#fbc583';c.fillRect(27*i+5,y+14,9,11);
    }
  });
  put(g,box(2.21,1.78,.05,M.wood),0,1.66,window.position.z-.04);
  for(const x of [-1.08,0,1.08]) put(g,box(.067,1.85,.1,M.wood),x,1.66,-.41);
  for(const y of [.83,2.06,2.55]) put(g,box(2.2,.075,.1,M.wood),0,y,-.4);
  put(g,box(2.3,.11,1.08,M.wood),0,.82);
  const fur=new THREE.MeshStandardMaterial({color:'#ea8b46',roughness:.96});
  const body=put(g,stand(),-.19,.88,.07,0,.48);
  ball(body,fur,0,.32,0,.3,.41,.25);
  ball(body,M.beige,.02,.34,.09,.22,.28,.19);
  for(const s of [-1,1]) {
    ball(body,M.beige,s*.12,.059,.18,.088,.065,.116);
    put(body,cyl(.004,.138,.29,fur,4),s*.178,.898,-.01,0,pi/4,-s*.25);
    put(body,cyl(.001,.080,.18,M.beige,4),s*.18,.918,.054,0,pi/4,-s*.25);
  }
  ball(body,fur,0,.71,.04,.308,.272,.266);
  for (const s of [-1,1]) {
    put(body,sph(.034,M.blackPlastic),s*.12,.737,.284);
    put(body,sph(.009,M.glow),s*.12+.009,.747,.313);
    ball(body,M.beige,s*.05,.64,.279,.077,.058,.029);
    for(let i=-1;i<=1;i++) limb(body,[s*.11,.638,.288],[s*.33,.63+i*.04,.32],.004,M.beige,4);
  }
  put(body,sph(.028,M.darkWood),0,.672,.307);
  tube(g,[[-.4,1,.06],[-.76,.99,.14],[-.87,.92,.46],[-.84,.74,.57],[-.75,.56,.58]],.065,fur,16);
  put(g,cyl(.18,.13,.28,M.beigeDark),.68,1.016);
  for(let i=-2;i<=2;i++){
    const leaf=put(g,sph(1,M.green,10,8),.68+i*.077,1.23-.02*i*i);
    leaf.scale.set(.058,.213,.049);leaf.rotation.z=-i*.52;
  }
}

function internet(h) {
  northRoom(h);
  mount(h,'homepage',-7.74,4.65,pi/2,g=>browser(g,'info.cern.ch/',()=>['World Wide Web','Hypertext','Help','Servers','1990   /   CERN'],['#f8f6e8','#173c87','#254593']));
  mount(h,'construction',-7.74,-4.65,pi/2,g=>{
    browser(g,'~sunny/',()=>[t('My homepage','我的主页'),'★   UNDER CONSTRUCTION','Guestbook','Links','000006'],['#130548','#ffe28a','#513d9a']);
    for(const x of [-.86,.86]) {
      put(g,cyl(.024,.097,.27,M.orange),x,1.14,-.29);
      put(g,cyl(.043,.061,.054,M.whitePlastic),x,1.17,-.29);
    }
  });
  mount(h,'forum',-4.56,-7.8,0,g=>browser(g,'board.local/',()=>[t('Support','技术支持'),'lin   /   03.2003','lin   /   04.2003','jay   /   03.2023','RE: 2 clicks'],['#0d2639','#a8e4ff','#206486']));
  mount(h,'dead-link',4.56,-7.8,0,g=>{
    dais(g,.86,h.accent);
    for(const s of [-1,1]) {
      const a=put(g,stand(),.48*s,1.57,0,0,s*.22,s*.42);
      for(const y of [-.2,.2]) {
        put(a,torus(.22,.068,M.shell,8,24,pi),0,y,0,0,0,y<0?pi:0);
      }
      for(const x of [-.22,.22]) put(a,cyl(.068,.068,.4,M.shell),x);
    }
    display(g,0,1.64,.39,.65,.34,lines('#16132c','#ffb49d',()=>['404']));
  });
  mount(h,'cat',0,-7.71,0,windowCat);
  mount(h,'last-seen',7.74,-4.65,-pi/2,g=>{
    put(g,plinth(1.12,.73,.78));
    put(g,rbox(1.13,1.69,.25,.08,M.frame),0,1.63);
    display(g,0,1.63,.131,.98,1.5,lines('#1c2941','#a2edcb',()=>[t('Friends   0 / 6','好友   0 / 6'),'○   lin','○   moss','○   737','○   jay','○   mo','○   sunny']));
  });
  mount(h,'wayback',7.74,4.65,-pi/2,g=>{
    put(g,plinth(2.18,.96,.84));
    for(let i=0;i<6;i++) {
      const page=put(g,stand(),(i-2.5)*.31,1.37+.1*i,.26-i*.104,0,-.29);
      put(page,box(.61,.98,.04,M.frame));
      display(page,0,0,.024,.57,.92,(c,w,h)=>{
        c.fillStyle=['#563ab1','#2f5798','#58adae','#46869f','#7c8394','#4c5966'][i];c.fillRect(0,0,w,h);
        c.fillStyle='#fff';c.font='bold 78px '+FONT.display;c.fillText(1996+i*4,27,130);
        for(let row=0;row<10-i;row++) c.fillRect(27,256+row*43,row%3===0?187:324,15);
      });
    }
  });
}

function workers(h) {
  northRoom(h);
  mount(h,'computers',4.66,7.65,pi,g=>{
    workbench(g);
    put(g,paperStack(.58,.66,.17),-.47,1);
    const sheet=put(g,stand(),-.36,1.65,-.16,-.23);
    put(sheet,box(.99,.94,.048,M.darkWood));
    display(sheet,0,0,.03,.945,.89,(c,w,h)=>{
      c.fillStyle='#f7ebcf';c.fillRect(0,0,w,h);c.fillStyle='#3d4765';c.font='26px '+FONT.mono;c.fillText('ORBIT   /   1962',32,46);
      for(let x=25;x<w;x+=20)c.fillRect(x,70,1,h-95);
      for(let y=70;y<h-20;y+=20)c.fillRect(25,y,w-50,1);
      c.strokeStyle='#bd4228';c.lineWidth=4;c.beginPath();c.ellipse(w*.5,256,207,104,-.42,0,2*pi);c.stroke();
    });
    put(g,torus(.36,.023,M.brass),.55,1.53,0,.5,.4);
    put(g,sph(.19,M.blue),.55,1.53);
    put(g,cyl(.036,.07,.42,M.brass),.55,1.21);
    put(g,box(.73,.018,.058,M.rubberYellow),.12,1.014,.32,0,.2);
  });
  mount(h,'punching',0,7.68,pi,g=>{
    workbench(g,2.44);
    for(const x of [-.57,.57]){
      put(g,rbox(1.07,.62,.5,.04,M.beige),x,1.31,-.19);
      put(g,box(.82,.25,.046,M.frame),x,1.41,.071);
      put(g,paperStack(.53,.25,.22),x,1.62,-.1);
      put(g,keyboard({w:.91,d:.35,caseMat:M.beigeDark,keyMat:M.frame}),x,1,.26);
      for(let i=0;i<12;i++)put(g,box(.025,.084,.01,i%3?M.paper:M.orange),x-.33+.06*i,1.41,.101);
    }
  });
  mount(h,'weavers',-4.66,7.68,pi,g=>{
    put(g,plinth(2.26,.75,.76));
    for(const x of [-1.05,1.05]) put(g,box(.085,1.55,.14,M.darkWood),x,1.5);
    for(let j=0;j<4;j++) {
      const y=.98+j*.34;
      const path=[[-1.06,y,-.04]];
      for(let i=0;i<6;i++) {
        const x=(i-2.5)*.34;
        put(g,torus(.122,.034,M.darkMetal,6,20),x,y);
        path.push([x,y+.18*((j+i)%3===0),i%2 ? .08 : -.08]);
        limb(g,[x,.82,-.034],[x,2.14,-.034],.012,M.copper,6);
      }
      tube(g,[...path,[1.06,y,0]],.018,neon(j%2?'#f9b35d':'#84d6ea',.97),28);
    }
  });
  mount(h,'moderators',-7.71,0,pi/2,g=>browser(g,'wiki/local',()=>['03:16    /   diff','-  09:00','+  06:00','Revision 318',t('Timetable restored','时刻表已恢复')],['#e7eadf','#224864','#386855']));
  mount(h,'labelers',-4.6,-7.7,0,g=>{
    put(g,plinth(1.87,.85,.81));
    for(let i=-1;i<=1;i++){
      const tile=put(g,stand(),i*.58,1.66,-.15*Math.abs(i),0,i*.19);
      put(tile,box(.56,1.07,.059,M.paper));
      display(tile,0,.3,.032,.49,.32,lines('#223047','#fff395',()=>['# 0'+(i+2)]));
      put(tile,box(.49,.51,.02,M.blue),0,-.126,.04);
      const bird=put(tile,stand(),0,-.13,.084);
      ball(bird,M.rubberYellow,0,-.035,0,.152,.101,.085);
      put(bird,sph(.083,M.rubberYellow),-.066,.07,.017);
      put(bird,sph(.013,M.black),-.1,.087,.09);
      put(bird,box(.09,.032,.065,M.orange),-.156,.04,.034);
    }
    for(const x of [-.6,.6]) put(g,cyl(.025,.025,.54,M.brass),x,1.08);
  });
  mount(h,'translator',0,-7.72,0,g=>{
    workbench(g);
    for(const x of [-1,1]){
      const book=put(g,stand(),x*.48,1.51,0,-.39,x*.18);
      put(book,box(.93,1.08,.09,M.darkWood));
      display(book,0,0,.052,.88,1,(c,w,h)=>{
        c.fillStyle='#f5e7c6';c.fillRect(0,0,w,h);
        c.fillStyle='#433326';c.font='500 55px '+FONT.display;
        c.fillText(x<0?'Synthesis':'合成',36,128);
        for(let i=0;i<9;i++) c.fillRect(36,204+i*28,i%3?379:236,4);
        c.fillStyle='#c34024';c.fillRect(36,143,209,6);
      });
    }
    put(g,box(.65,.022,.025,M.red),.2,1.018,.34,0,-.2);
  });
  mount(h,'handoff',4.6,-7.71,0,g=>{
    dais(g,.78,h.accent);
    const key=put(g,stand(),-.44,1.85,0,0,0,-.77);
    put(key,torus(.25,.061,M.brass));
    put(key,box(.11,.91,.1,M.gold),0,-.71);
    for(const y of [-.86,-1.11])put(key,box(.24,.11,.1,M.gold),.11,y);
    put(g,torus(.61,.017,neon('#ffdc98',1.44)),0,1.57,-.21);
  });
}

function orbiter(g) {
  put(g,cyl(1.03,1.08,.19,M.frame,48),0,.095);
  for(const r of [.56,.93]) put(g,torus(r,.012,neon('#ffe6bf',1.13)),0,.2,0,pi/2);
  const craft=put(g,stand(),-.32,1.63,0,.09,-.23,.17);
  const foil=new THREE.MeshStandardMaterial({color:'#f5b94d',metalness:.54,roughness:.42});
  put(craft,box(.76,.92,.72,foil));
  for(const y of [-.44,0,.44]) put(craft,box(.81,.034,.76,M.frame),0,y);
  for(const x of [-.34,-.16,.16,.34]) put(craft,box(.026,.89,.76,M.gold),x);
  for(const z of [-.32,.32]) for(const x of [-.33,.33]) put(craft,cyl(.05,.12,.23,M.steel),x,-.55,z);
  put(craft,cyl(.08,.1,.28,M.brass),0,.58);
  const dish=put(craft,stand(),-.15,.84,0,.99,0,.72);
  put(dish,cyl(.48,.11,.18,M.shell,40),0,0);
  put(dish,cyl(.466,.46,.012,M.beige,40),0,.093);
  for(let i=0;i<3;i++)limb(dish,[.42*Math.sin(2*pi*i/3),.1,.42*Math.cos(2*pi*i/3)],[0,.42,0],.012,M.steel,6);
  put(dish,sph(.058,M.gold),0,.42);
  put(craft,box(.66,.045,.05,M.steel),.58,.18);
  const cells=new THREE.MeshStandardMaterial({color:'#1d4689',emissive:'#102755',metalness:.62,roughness:.31});
  for(let i=0;i<3;i++){
    const x=.92+i*.52;
    put(craft,box(.494,.89,.031,cells),x,.18);
    for(let j=0;j<=4;j++) put(craft,box(.009,.9,.04,M.shell),x-.245+j*.1225,.18);
    for(let j=0;j<=8;j++) put(craft,box(.49,.009,.04,M.steel),x,-.26+j*.11);
  }
  limb(craft,[-.28,.37,.25],[-.82,.62,.67],.012,M.steel);
  put(craft,box(.18,.19,.15,M.frame),-.82,.62,.67);
  return {placard:{left:true},collide:{radius:1.08}};
}

function cost(h) {
  northRoom(h);
  mount(h,'mariner',-5,-7.54,0,g=>{
    put(g,plinth(2.4,.74,.86));
    put(g,box(2.3,1.25,.18,M.frame),0,1.51);
    display(g,0,1.51,.098,2.15,1.1,(c,w,h)=>{
      c.fillStyle='#091822';c.fillRect(0,0,w,h);
      c.fillStyle='#295267';
      for(let x=0;x<w;x+=24)c.fillRect(x,0,1,h);
      for(let y=0;y<h;y+=24)c.fillRect(0,y,w,1);
      for(let i=1;i>=0;i--){
        c.strokeStyle=i?'#8ec4f8':'#ffe5ae';c.lineWidth=3;c.beginPath();
        for(let x=0;x<w;x+=3)c.lineTo(x,119+49*Math.cos(x*.021)+i*30*Math.sin(.42*x));
        c.stroke();
      }
    });
  });
  mount(h,'therac',0,-7.52,0,g=>{
    put(g,plinth(2.16,1.28,.69,M.marbleBlack));
    put(g,box(.28,1.32,.34,M.shell),.73,1.36,-.34);
    put(g,rbox(.86,.26,.89,.04,M.putty),.49,1.96,-.09);
    put(g,cyl(.22,.17,.19,M.steel),.27,1.74,.12);
    put(g,box(.53,.34,.36,M.frame),-.19,.87);
    put(g,rbox(1.48,.119,.56,.042,M.paper),-.22,1.09,.04);
    put(g,rbox(.27,.088,.4,.036,M.beige),-.77,1.19,.04);
  });
  mount(h,'ariane',5,-7.54,0,g=>{
    put(g,plinth(1.98,1,.82));
    for(const x of [-.45,.45]){
      put(g,box(.78,.79,.77,M.steel),x,1.24);
      for(let j=0;j<11;j++)put(g,box(.029,.58,.07,M.frame),x-.305+j*.061,1.23,.39);
      for(let j=0;j<3;j++)put(g,torus(.27,.023,M.gold,6,36),x,1.96,0,j*.94,j*.4);
      put(g,sph(.083,M.shell),x,1.96);
    }
  });
  mount(h,'knight',7.53,.12,-pi/2,g=>{
    put(g,plinth(1.68,.82,.78));
    for(let i=0;i<8;i++){
      put(g,box(1.42,.091,.65,M.darkMetal),0,.84+i*.105);
      put(g,box(.18,.026,.02,neon(i===7?'#ffa452':'#9ed9ff',1.04)),.5,.84+i*.105,.33);
    }
    put(g,cyl(.45,.45,.046,M.frame,44),0,2.06,0,pi/2);
    put(g,torus(.43,.018,M.brass),0,2.06,.031);
    for(let i=0;i<12;i++){
      const a=pi*i/6;
      put(g,box(.018,.049,.02,M.paper),.36*Math.sin(a),2.06+.36*Math.cos(a),.034,0,0,-a);
    }
    limb(g,[0,2.06,.067],[0,1.76,.067],.012,M.beige);
    limb(g,[0,2.06,.067],[.3,2.06,.067],.012,M.gold);
  });
  mount(h,'orbiter',0,7.35,pi,orbiter);
}

const room={cz:-42,level:UPPER,wing:true,custom:true,ceilingH:8};
export const northHalls=[
  {
    ...room, id:'web', num:12, cx:2, accent:'#82caff', musicZone:'web',
    title:'The Lost Internet', short:'Internet', era:'1990 – 2023 CE',
    subtitle:'Language and memory · A city slowly going dark.',
    entry:[0,8.4,0], builder:{build:internet},
  },
  {
    ...room, id:'workers', num:13, cx:-24, accent:'#ffbf80', musicZone:'workers',
    title:'The Invisible Workers', short:'Workers', era:'20th – 21st century CE',
    subtitle:'Judgement and labour · The hands behind the machines.',
    entry:[8.4,0,pi/2], builder:{build:workers},
  },
  {
    ...room, id:'cost', num:14, cx:28, accent:'#e7cdac', musicZone:null,
    title:'The Cost of Being Wrong', short:'Consequences', era:'1962 – 2012 CE',
    subtitle:'Five accidents and the signals people could have heard.',
    entry:[-8.4,0,-pi/2], builder:{build:cost},
  },
];

// Append acquisitions after the room's original sequence to preserve accessions.
export function archive(h) {
  if (h.id==='web') {
    mount(h,'cookies',-4.6,7.74,pi,g=>{
      dais(g,.74,h.accent);
      for(let i=0;i<14;i++) {
        put(g,box(1.1,.67,.028,i%2?M.putty:M.steel),-.22+i*.034,2.12-i*.058,-.42+i*.052);
        put(g,box(1.1,.039,.03,M.blue),-.22+i*.034,2.42-i*.058,-.42+i*.052);
      }
      display(g,.22,1.35,.276,1,.48,lines('#122848','#fff',()=>[t('Your privacy','您的隐私'),t('ACCEPT ALL','全部接受'),'01 / 14']));
    });
    mount(h,'unsubscribe',4.6,7.74,pi,g=>{
      workbench(g,1.5);
      for(let i=0;i<29;i++) {
        const y=1.02+i*.028;
        put(g,box(.78,.025,.36,M.paper),Math.cos(i)*.06,y,0,0,i*.32);
      }
      put(g,box(.92,.49,.04,M.beige),0,2.15,0);
      for (const x of [-.45,.45]) limb(g,[x,2.38,.024],[0,2.1,.024],.01,M.copper);
      display(g,0,2.02,.023,.74,.13,lines('#f6ecd8','#393131',()=>[t('Unsubscribe','退订')]));
    });
  }
  if (h.id==='workers') {
    mount(h,'xz',7.74,-4.65,-pi/2,g=>{
      workbench(g,1.84);
      for(const [i,x] of [-.42,.42].entries()) {
        put(g,box(.74,.81,.74,M.wood),x,1.41,0);
        put(g,box(.155,.84,.755,M.copper),x,1.41,0);
        put(g,box(.77,.14,.77,M.brass),x,1.49,0);
        display(g,x,1.42,.39,.63,.31,lines('#ede2c1','#382315',()=>['XZ   5.6.'+i]));
        put(g,torus(.115,.016,M.brass),x,1.9,.19);
      }
    });
    mount(h,'alt-text',7.74,4.65,-pi/2,g=>{
      dais(g,.82,h.accent);
      for(const x of [-.52,0,.52]) {
        put(g,cyl(.026,.04,.73,M.brass),x,1.22);
        put(g,rbox(.48,.45,.14,.04,M.frame),x,1.67);
        put(g,box(.33,.2,.04,M.paper),x,1.67,.085);
        put(g,box(.12,.055,.04,M.paper),x,1.79,.085);
        put(g,cyl(.077,.077,.035,M.frame),x,1.67,.12,pi/2);
        put(g,torus(.065,.007,neon(h.accent,1.3)),x,1.67,.14);
      }
    });
  }
  if (h.id==='machines') mount(h,'password',-3.75,2.55,2.12,(g,s,keep)=>{
    dais(g,.69,h.accent);
    put(g,keyboard({w:1.1,d:.39}),0,.89,.02);
    const note=put(g,stand(),0,1.56,0,0,0,-.12);
    put(note,box(.71,.7,.014,M.beige));
    display(note,0,0,.01,.7,.68,lines('#ffe377','#42311d',()=>[' * * * * * * ']));
    const back=put(note,stand(),0,0,0,0,pi);
    display(back,0,0,.01,.7,.68,lines('#ffe377','#42311d',()=>['ext. 404','404','404']));
    keep.push(note);
    s.flip=on=>{note.rotation.y=on?pi:0;};
    s.reset=()=>s.flip(false);
  });
  if (h.id==='oracles') mount(h,'sql',-3.75,2.55,2.12,(g,s,keep)=>{
    put(g,box(1.25,1.48,.94,M.darkWood),0,.74);
    const drawers=[];
    for(let i=0;i<3;i++) {
      const drawer=put(g,stand(),0,.38+.41*i,0);
      put(drawer,box(1.18,.374,.92,M.wood));
      put(drawer,box(.44,.14,.05,M.brass),0,0,.48);
      display(drawer,0,0,.51,.39,.11,lines('#eee6cf','#2a1b19',()=>[['SQL','C','LISP'][i]]));
      drawers.push(drawer); keep.push(drawer);
    }
    s.show=matches=>drawers.forEach((d,i)=>{d.position.z=matches.includes(i)?.26:0;});
    s.reset=()=>s.show([]);
    put(g,box(1.2,.43,.067,M.frame),0,1.75);
    display(g,0,1.75,.037,1.16,.38,lines('#091727','#8afccc',()=>['SELECT title','FROM loans']));
    return {collide:[1.27,1.03]};
  });
}
