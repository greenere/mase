import { t, tr } from './locale.js';

// Dynamic copy travels as an ID with its original values. No parsing of
// rendered strings, especially text that may have come from a visitor.
const formats = {
  stage: (i,n)=>t('Stage '+i+' of '+n,'第 '+i+' 步，共 '+n+' 步'),
  pipe: name=>t('Pipe to ','传给 ')+name,
  columns: n=>n+t(' columns',' 列'),
  tokens: n=>n+t(n===1?' token':' tokens',' 个词元'),
  minutes: n=>n+t(' min',' 分钟'),
  threshold: n=>t('Threshold '+n+' · Crate '+n+' is cooling unnecessarily.','阈值 '+n+' · 第 '+n+' 号箱子不需要冷藏。'),
  passed: value=>t('Passed. Both versions return '+value+'. Try another list.','通过。两个版本都返回 '+value+'。再换一组数试试。'),
  interview: lines=>lines+'\n\n'+t('Interviewer: "Great. Now can you make it scale to a billion users?"','面试官说：“很好。现在能让它支持十亿用户吗？”'),
  budget: (limit,used)=>{
    const duration=limit<1?(limit*60).toFixed(1)+t(' seconds',' 秒'):limit.toFixed(2)+t(' minutes',' 分钟');
    const left=(100-used/limit*100).toFixed(1);
    return t('Allowed per year · ','全年可停机 ')+duration+t('. ','。')+
      (used>limit?t('Promise broken.','已超出承诺的时限。'):t(left+'% of your budget remains.','还剩 '+left+'% 的额度。'));
  },
  moved: (name,to)=>t(name+' moved to '+to+'.','“'+tr(name)+'”已移至“'+tr(to)+'”。'),
  move: (name,to)=>t(name+' to '+to,'将“'+tr(name)+'”移至“'+tr(to)+'”'),
  done: name=>tr(name)+t(' done','已完成'),
  shift: tally=>t('Night shift   /   ','夜班   /   ')+tally+t(' stamps',' 枚印章'),
  stamp: (result,name)=>activityText(result)+t('  '+name+' stamp earned.','  获得“'+tr(name)+'”印章。'),
  sap: (cost,result)=>t(cost+' / 4 sap. ','树液 '+cost+' / 4。')+activityText(result),
  missing: items=>t('Still needed · ','仍缺少 · ')+items.map(tr).join(t(', ','、')),
  wheel: (i,n)=>(i?t('Berth','泊位'):t('Ship','船'))+'   /   '+n+(i?'   +2':'   +1'),
  clocks: (a,b)=>t('Pilot 12   ·   Ship '+a+'   ·   Berth '+b,'领航员 12   ·   船 '+a+'   ·   泊位 '+b),
};
export const msg = (id,...args)=>({id,args});
export const activityText = value=>typeof value==='object'?formats[value.id](...value.args):tr(String(value));

const bindings = new WeakMap();
export function present(el,value,attr) {
  const draw=()=>{
    const text=activityText(value);
    if (attr) el.setAttribute(attr,text);
    else el.textContent=text;
  };
  bindings.set(el,draw);
  el.dataset.message=attr||'text';
  draw();
}
export function refreshMessages(root) {
  for (const el of root.querySelectorAll('[data-message]')) bindings.get(el)?.();
}
