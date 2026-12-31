// Only predict a small neighbourhood. No hidden renders, repaints of the
// preview or full-museum uploads on memory-constrained devices.
export function neighbours(here,halls,eye) {
  if (here.id==='corridor') {
    return halls.filter(h=>h.doorBox).sort((a,b)=>a.doorBox.distanceToPoint(eye)-b.doorBox.distanceToPoint(eye)).slice(0,2);
  }
  const doors={
    lobby:['cards','habitat'], finale:['ai'], ai:['web'],
    web:['workers','cost'], workers:['web'], cost:['web'],
  }[here.id];
  return doors ? doors.map(id=>halls.find(h=>h.id===id)).filter(Boolean) :
    halls.filter(h=>h.slot && Math.abs(h.slot-here.slot)===1);
}

export function galleryWarmup(ctx,graphics,target,active) {
  const {renderer,scene,camera,museum}=ctx;
  if (graphics.low || !window.requestIdleCallback) return ()=>{};
  const done=new Set(), resident=new WeakSet(), queues=new WeakMap();
  let nearby=[], busy=false, ticket, next=0;
  const schedule=()=>{
    if (!ticket && !busy && nearby.length) ticket=requestIdleCallback(work);
  };
  const work=deadline=>{
    ticket=null;
    if (!active() || deadline.timeRemaining()<4) return;
    const h=nearby[0];
    if (!h) return;
    if (!queues.has(h)) {
      const maps=new Set();
      h.group.traverse(o=>{
        const texture=o.material?.map;
        if (texture?.isCanvasTexture && !resident.has(texture)) maps.add(texture);
      });
      queues.set(h,[...maps]);
    }
    const queue=queues.get(h);
    while (queue.length && deadline.timeRemaining()>3) {
      const texture=queue.pop();
      if (resident.has(texture)) continue;
      resident.add(texture);
      const {width,height}=texture.image;
      if (graphics.mobile && width*height>256*256) continue;
      renderer.initTexture(texture);
      break; // one upload per idle slice
    }
    if (!queue.length) {
      queues.delete(h);
      done.add(h);
      nearby.shift();
      if (renderer.extensions.has('KHR_parallel_shader_compile')) {
        const saved=renderer.getRenderTarget();
        busy=true;
        try {
          renderer.setRenderTarget(target);
          renderer.compileAsync(h.group,camera,scene).catch(e=>console.warn('Gallery warm-up',e))
            .finally(()=>{ busy=false; });
        } finally {
          renderer.setRenderTarget(saved);
        }
      }
    }
    schedule();
  };
  return (h,eye,now)=>{
    if (!h || !active()) return;
    if (now>=next) {
      next=now+600;
      done.add(h);
      nearby=neighbours(h,museum.halls,eye).filter(item=>!done.has(item)).slice(0,graphics.mobile?1:2);
    }
    schedule();
  };
}
