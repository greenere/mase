import { labelById, t, tr } from './i18n/locale.js';
import { stations, stamped, tally } from './shift.js';
import { guestbook } from './guestbook.js';
import { FONT, onLettering } from './world/textures.js';

const people = ['Human','Machine','Human + machine'];

// Render the preview and the souvenir from the very same physical ticket.
export function printTicket(canvas, party, line) {
  const c = canvas.getContext('2d');
  const complete = stations.every(s=>stamped(s.id));
  const ink = '#192a35', red = '#98432d';
  const text = (s,x,y,font,color=ink,w=940) => {
    c.font=font; c.fillStyle=color; c.fillText(s,x,y,w);
  };
  const ellipse = (x,y,w,h,angle=0) => {
    c.beginPath(); c.ellipse(x,y,w,h,angle,0,2*Math.PI); c.stroke();
  };
  c.clearRect(0,0,1080,690);
  c.save();
  c.beginPath(); c.roundRect(0,0,1080,690,24);
  c.moveTo(36,489); c.arc(0,489,36,0,Math.PI*2);
  c.moveTo(1116,489); c.arc(1080,489,36,0,Math.PI*2);
  c.clip('evenodd');
  c.fillStyle='#f6e8c9'; c.fillRect(0,0,1080,690);
  c.fillStyle=ink; c.fillRect(0,0,1080,116);
  text('{}',54,78,`500 52px ${FONT.mono}`,'#a4f4e9');
  text('M A S E',142,78,`600 52px ${FONT.display}`,'#a4f4e9');
  c.textAlign='right';
  text(t('HIGH MARS ORBIT  /  2847', '火星高轨道  /  2847'),1024,73,`500 32px ${FONT.display}`,'#fff9e5');
  c.textAlign='left';
  text(complete ? t('NIGHT SHIFT   /   COMPLETE', '夜班   /   已完成') : t('ORBITAL ARCHIVE   /   VISITOR', '轨道档案馆   /   访客'),56,183,`600 30px ${FONT.display}`,red);
  text(labelById('the_machine_ages'),52,266,`700 75px ${FONT.title}`);
  text(t('Admit ', '入场人数  ')+(party===2?'02':'01')+'   /   '+tr(people[party]),56,330,`500 35px ${FONT.display}`);
  if (line) {
    text('“'+line+'”',56,427,`400 46px ${FONT.display}`,ink,962);
  } else {
    text(labelById('museum_of_ancient_software_engineering'),56,427,`400 37px ${FONT.display}`,ink);
  }
  c.save(); c.translate(913,246); c.scale(.91,.91); c.rotate(-.42);
  c.fillStyle='#c76a43'; c.beginPath(); c.arc(0,0,72,0,2*Math.PI); c.fill();
  c.lineWidth=4;c.strokeStyle=ink; ellipse(0,0,136,40); ellipse(0,0,103,98);
  c.fillStyle=ink; c.fillRect(111,-30,22,22);
  c.restore();
  c.strokeStyle='#87694f';c.lineWidth=3;c.setLineDash([12,12]);
  c.beginPath();c.moveTo(34,489);c.lineTo(1046,489);c.stroke();c.setLineDash([]);
  stations.forEach(({id, name, year, ink},i)=>{
    const earned=stamped(id);
    c.save(); c.translate(108+i*340,585); c.rotate([-.13,.12,-.08][i]);
    const color = earned?ink:'#847a68';
    c.strokeStyle=color; c.lineWidth=4;
    if(!earned)c.setLineDash([7,7]);
    ellipse(0,0,60,60);
    if(earned){
      ellipse(0,0,53,53);
      if(i===0) for(let j=0;j<3;j++)ellipse(0,0,43,13,j*Math.PI/3);
      if(i===1) for(let j=0;j<6;j++){c.rotate(Math.PI/3);ellipse(0,20,8,20);}
      if(i===2){ellipse(0,0,35,35);c.beginPath();c.moveTo(0,-26);c.lineTo(0,0);c.lineTo(19,6);c.stroke();}
    }
    c.restore();c.textAlign='left';
    text(tr(name).toUpperCase(),186+i*340,579,`600 32px ${FONT.display}`,color);
    text(earned ? year+t(' CE',' 年') : t('OPEN','待盖章'),186+i*340,622,`500 29px ${FONT.display}`,color);
  });
  c.restore();
}

export function issueTicket(el,ctx,message) {
  el.innerHTML=`<section class="ticket">
    <canvas role="img" width="1080" height="690"></canvas>
    <p class="ticket-status" role="status"></p>
    <p>Who made the journey with you?</p>
    <div class="choices"></div>
    <label class="line-option"><input type="checkbox"> Include my private line from the Core</label>
    <p class="ticket-line"></p>
    <div class="ticket-actions"><button class="run">Save ticket · PNG</button></div>
  </section>`;
  const canvas=el.querySelector('canvas'), status=el.querySelector('.ticket-status');
  const box=el.querySelector('input'), preview=el.querySelector('.ticket-line');
  const choices=el.querySelector('.choices'), actions=el.querySelector('.ticket-actions');
  let party=2;
  const draw=()=>{
    printTicket(canvas,party,box.checked?message:'');
    const names=stations.filter(s=>stamped(s.id)).map(s=>s.name);
    status.textContent = t('Night shift   /   ', '夜班   /   ')+tally();
    canvas.setAttribute('aria-label', t(
      'Admission for '+people[party]+'. '+(names.length?'Stamped at '+names.join(', '):'No stamps yet.'),
      tr(people[party])+'入场券。'+(names.length?'已集章 · '+names.map(tr).join('、'):'尚未集章。')
    ));
    Array.from(choices.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===party)));
    preview.textContent=message?'“'+message+'” · '+t('Kept in this browser.', '保存在本浏览器中。'):'';
  };
  el.querySelector('label').hidden=!message;
  preview.hidden=!message;
  box.onchange=draw;
  people.forEach((label,i)=>{
    const b=document.createElement('button');
    b.textContent=label; b.onclick=()=>{party=i;draw();};
    choices.append(b);
  });
  actions.firstChild.onclick=()=>{
    const a=document.createElement('a');
    a.download='MASE-2847-ticket.png'; a.href=canvas.toDataURL('image/png'); a.click();
  };
  const next=stations.find(s=>!stamped(s.id));
  if(next){
    const b=document.createElement('button');
    b.textContent=stations.some(s=>stamped(s.id))?'Resume night shift':'Start night shift';
    b.onclick=()=>ctx.ui.visit(ctx.museum.exhibits.find(e=>e.id===next.id),ctx.ui.tour?.shift ? ctx.ui.tour : undefined);
    actions.append(b);
  }
  draw();
  const unsubscribe = onLettering(draw);
  const dispose = guestbook(el);
  return () => { unsubscribe(); dispose?.(); };
}
