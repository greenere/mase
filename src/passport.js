import { t, tr, record, hallText } from './i18n/locale.js';
import { pushCircle } from './world/geom.js';

const key = 'mase-passport-v1';
const fields = ['days','rooms','seen','saved','routes','completed','photos'];
const localDay = () => {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset()*60000).toISOString().slice(0,10);
};

export class Passport {
  constructor() {
    this.persistent = true;
    let data;
    try { data = JSON.parse(localStorage.getItem(key)); }
    catch { this.persistent = false; }
    this.restore(data);
  }

  restore(data) {
    for (const name of fields) {
      const values = Array.isArray(data?.[name]) ? data[name] : [];
      this[name] = new Set(values.filter(v=>typeof v==='string' && v.length<96));
    }
    this.last = data?.last ?? null;
    this.day=null;
  }

  save() {
    const data = {last:this.last};
    for (const name of fields) data[name]=[...this[name]];
    try { localStorage.setItem(key,JSON.stringify(data)); this.persistent=true; }
    catch { this.persistent=false; }
  }

  clear() {
    this.restore(null);
    try { localStorage.removeItem(key); }
    catch { this.persistent=false; }
  }

  arrival(h, pose) {
    this.rooms.add(h.id);
    const day=localDay();
    this.days.add(day);
    const {x,z,yaw,pitch=0}=pose;
    const last={room:h.id,x,z,yaw,pitch};
    if (this.day!==day || Object.keys(last).some(k=>last[k]!==this.last?.[k])) {
      this.day=day;
      this.last=last;
      this.save();
    }
  }

  // A stale bookmark must never strand someone in a moved display case.
  resume(museum) {
    const last=this.last;
    if (!last) return;
    const {x,z,yaw,pitch}=last;
    const hall=museum.halls.find(h=>h.id===last.room);
    if (!hall || ![x,z,yaw,pitch].every(Number.isFinite) || Math.abs(pitch)>1.6 ||
        museum.hallAt(x,z,hall.level)!==hall ||
        museum.solids(hall.level).some(b=>pushCircle(b,x,z,.299))) return;
    return {hall,pose:{x,z,yaw,pitch}};
  }

  read(ex,tour) {
    if (ex.sign) return;
    this.seen.add(ex.id);
    this.rooms.add(ex.hall.id);
    this.days.add(localDay());
    if (tour) {
      const stop=id=>tour.id+'/'+id;
      this.routes.add(stop(ex.id));
      if (tour.stops.every(({work})=>this.routes.has(stop(work.id)))) this.completed.add(tour.id);
    }
    this.save();
  }

  toggle(id) {
    if (!this.saved.delete(id)) this.saved.add(id);
    this.save();
  }

  photo(place) {
    if (!place) return;
    this.photos.add(place);
    this.save();
  }
}

function line(parent,tag,copy) {
  const el=document.createElement(tag);
  el.textContent=copy;
  parent.append(el);
  return el;
}

function drawSeal(c,h,x,y,r) {
  c.save();
  c.translate(x,y);
  c.strokeStyle=c.fillStyle=h.accent||'#9bdef6';
  c.lineWidth=2;
  const n=(h.num||h.id.length)+4;
  c.beginPath();
  c.arc(0,0,r*.96,0,Math.PI*2);
  c.stroke();
  for (let i=0;i<n;i++) {
    c.rotate(2*Math.PI/n);
    c.beginPath();
    c.arc(0,0,r*.82,0,Math.PI*1.42/n);
    c.stroke();
  }
  c.font='500 '+Math.round(r*.7)+'px monospace';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillText(h.roman||({lobby:'A',corridor:'R',finale:'C'})[h.id],0,1);
  c.restore();
}

function souvenir(pass,rooms,favourites) {
  const canvas=document.createElement('canvas');
  canvas.width=1200; canvas.height=800;
  const c=canvas.getContext('2d');
  const css=getComputedStyle(document.documentElement);
  const body=css.getPropertyValue('--museum').trim();
  const title=css.getPropertyValue('--museum-title').trim();
  const bg=c.createLinearGradient(0,0,1200,800);
  bg.addColorStop(0,'#112d3f'); bg.addColorStop(.67,'#090f20'); bg.addColorStop(1,'#281c2b');
  c.fillStyle=bg; c.fillRect(0,0,1200,800);
  c.strokeStyle='#6295a4'; c.strokeRect(28,28,1144,744);
  c.strokeStyle='#ebad75';
  for (let i=0;i<7;i++) {
    c.beginPath(); c.arc(1030,990,400+i*13,3.9,5); c.stroke();
  }
  const text=(s,x,y,size,color='#e1f3ff')=>{
    c.fillStyle=color; c.font='500 '+size+'px '+(size>42?title:body); c.fillText(s,x,y,1040);
  };
  text('{}   M A S E     /     '+t('HIGH MARS ORBIT','火星高轨道')+'     +     2847',74,110,27,'#94def6');
  text(t('Museum of Ancient Software Engineering','古代软件工程博物馆'),74,196,48);
  text(t('Visitor’s passport','访客护照')+'     /     '+[...pass.days].sort().at(-1)+'     /     '+pass.days.size+t(pass.days.size===1?' day':' days',' 天'),74,272,30);
  rooms.forEach((h,i)=>drawSeal(c,h,124+i%9*118,383+Math.floor(i/9)*122,47));
  text(pass.seen.size+t(' objects',' 件展品')+'     ·     '+pass.completed.size+t(' tours',' 条路线')+'     ·     '+pass.photos.size+t(' photo stops',' 处取景地'),74,642,28,'#9bdef6');
  text(favourites.length ? t('Kept close   /   ','珍藏   /   ')+record(favourites.at(-1)).title :
    t('Admit one   /   Human or otherwise','凭票入馆一位   /   人类或其他智慧'),74,724,32,'#ffcb95');
  const a=document.createElement('a');
  a.href=canvas.toDataURL('image/png');
  a.download='MASE-'+localDay()+'.png';
  a.click();
}

export function showPassport(guide,list,views) {
  const {museum,passport:p}=guide;
  const rooms=museum.halls.filter(h=>p.rooms.has(h.id));
  const saved=museum.exhibits.filter(e=>p.saved.has(e.id));
  const root=line(list,'section','');
  root.className='passport';
  const dates=[...p.days].sort();
  line(root,'p',dates.length ? [dates[0],...(dates.length>1?[dates.at(-1)]:[])].join(' — ')+' · '+dates.length+t(dates.length===1?' visiting day':' visiting days',' 个参观日') :
    t('Your first stamp awaits in the Atrium.','第一枚印章在中庭等你。'));
  const seals=line(root,'div','');
  seals.className='seals';
  for (const h of rooms) {
    const canvas=line(seals,'canvas',hallText(h).title);
    canvas.width=canvas.height=128;
    canvas.title=hallText(h).title;
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',canvas.title);
    drawSeal(canvas.getContext('2d'),h,64,64,59);
  }
  if (dates.length) line(root,'button',t('Download souvenir ticket','下载纪念票')).onclick=()=>souvenir(p,rooms,saved);
  line(root,'h3',t('Saved artifacts','收藏的展品'));
  if (!saved.length) line(root,'p',t('Use the bookmark in an artifact’s reader to keep it here.','点展品详情里的书签，就能收藏到这里。'));
  for (const e of saved) line(root,'button',record(e).title).onclick=()=>guide.travel(e.hall,e);
  const tours=guide.tours.filter(tour=>p.completed.has(tour.id)).map(tour=>tr(tour.title));
  const places=[...p.photos].map(id=>{
    const view=views.find(v=>'view/'+v.id===id);
    const item=museum.exhibits.find(e=>'art/'+e.id===id);
    const room=museum.halls.find(h=>'room/'+h.id===id);
    return view?tr(view.name):item?record(item).title:room?hallText(room).title:null;
  }).filter(Boolean);
  for (const [heading,items] of [[t('Completed tours','走完的路线'),tours],[t('Photo stops','取景地'),places]]) {
    if (items.length) {
      line(root,'h3',heading);
      line(root,'p',items.join('  ·  '));
    }
  }
  line(root,'small',p.persistent?t('Stored in this browser only. Photos stay with you.','仅保存在此浏览器中。护照不存储照片。'):
    t('Storage unavailable. This passport lasts for this session.','存储不可用。护照仅在本次参观期间有效。'));
  const reset=line(root,'button',t('Clear passport','清空护照'));
  reset.onclick=()=>{
    reset.remove();
    line(root,'p',t('Erase your return point, bookmarks and visit history on this device?','删除本机的上次位置、收藏和参观记录？'));
    const cancel=line(root,'button',t('Cancel','取消'));
    cancel.onclick=()=>guide.list('Passport');
    line(root,'button',t('Erase my passport','确认删除护照')).onclick=()=>{
      p.clear(); guide.onClear?.(); guide.list('Passport');
    };
    cancel.focus();
  };
  list.scrollTop=0;
}
