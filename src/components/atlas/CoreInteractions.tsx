"use client";

import { gsap, useGSAP } from "./motion";

const fine="(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** GreenSock qBzaNQy: perspective shell rotates, a different nested
 * element translates. Coordinates are relative to the stationary hit area. */
function bindPerspective(host:HTMLElement){
  const poses=Array.from(host.querySelectorAll<HTMLElement>("[data-at-pose]")).flatMap(pose=>{
    const drift=pose.querySelector<HTMLElement>("[data-at-follow]");
    if(!drift)return [];
    return [{
      rx:gsap.quickTo(pose,"rotationX",{duration:.42,ease:"power3.out"}),
      ry:gsap.quickTo(pose,"rotationY",{duration:.42,ease:"power3.out"}),
      x:gsap.quickTo(drift,"x",{duration:.40,ease:"power3.out"}),
      y:gsap.quickTo(drift,"y",{duration:.40,ease:"power3.out"}),
    }];
  });
  if(!poses.length)return ()=>{};
  const pieces=Array.from(host.querySelectorAll<HTMLElement>("[data-at-core-leaf]"));
  const strength=host.dataset.atCoreSurface==="media"?1:.82;
  const fold=gsap.timeline({paused:true,defaults:{duration:.52,ease:"power3.inOut"}});
  // Separate hinges and staggered timeline derive from dotComb yLaKBPO.
  pieces.forEach((leaf,i)=>{
    const sign=i%2?1:-1;
    fold.to(leaf,{rotationY:sign*(i===0?13:26),rotationZ:sign*9,z:12+i*11,x:sign*(4+i*3),scale:1.02,transformOrigin:i%2?"right center":"left center"},i*.07);
  });
  let frame=0,px=0,py=0,active=false;
  const update=()=>{
    frame=0;
    const r=host.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const u=gsap.utils.clamp(0,1,(px-r.left)/r.width),v=gsap.utils.clamp(0,1,(py-r.top)/r.height);
    poses.forEach((p,i)=>{
      const depth=strength*(1-i*.14);
      p.rx(gsap.utils.interpolate(13,-13,v)*depth);
      p.ry(gsap.utils.interpolate(-16,16,u)*depth);
      p.x(gsap.utils.interpolate(-9,9,u)*depth);p.y(gsap.utils.interpolate(-7,7,v)*depth);
    });
  };
  const move=(e:PointerEvent)=>{
    if(e.pointerType!=="mouse")return;
    if(!active){active=true;host.dataset.atCoreOpen="";if(pieces.length)fold.play();}
    px=e.clientX;py=e.clientY;
    if(!frame)frame=requestAnimationFrame(update);
  };
  const leave=()=>{
    active=false;delete host.dataset.atCoreOpen;
    cancelAnimationFrame(frame);frame=0;poses.forEach(p=>{p.rx(0);p.ry(0);p.x(0);p.y(0);});if(pieces.length)fold.reverse();
  };
  host.addEventListener("pointermove",move,{passive:true});
  host.addEventListener("pointerleave",leave);
  window.addEventListener("blur",leave);
  return ()=>{
    cancelAnimationFrame(frame);
    host.removeEventListener("pointermove",move);
    host.removeEventListener("pointerleave",leave);
    window.removeEventListener("blur",leave);
    delete host.dataset.atCoreOpen;
  };
}

/** GreenSock zxKyeEm: distance from a tile centre mapped to a continuous falloff.
 * Compress the horizontal axis for this existing vertical rail, not a new grid. */
export function bindProximityGrid(rail:HTMLElement){
  const labels=Array.from(rail.querySelectorAll<HTMLElement>("[data-dock-label]"));
  const items=labels.map(label=>({
    label, x:gsap.quickTo(label,"x",{duration:.30,ease:"power3.out"}),
    sx:gsap.quickTo(label,"scaleX",{duration:.30,ease:"power3.out"}),
    sy:gsap.quickTo(label,"scaleY",{duration:.30,ease:"power3.out"}),
  }));
  let frame=0,x=0,y=0;
  const sample=()=>{
    frame=0;
    const centers=items.map(({label})=>{
      const r=label.parentElement!.getBoundingClientRect();return [r.left+r.width*.38,r.top+r.height*.5];
    });
    items.forEach((item,i)=>{
      const [cx,cy]=centers[i];
      const distance=Math.hypot((x-cx)*.42,y-cy);
      const p=gsap.utils.clamp(0,1,gsap.utils.mapRange(0,145,1,0,distance));
      item.x(p*16);item.sx(1+p*.17);item.sy(1+p*.17);
    });
  };
  const move=(e:PointerEvent)=>{if(e.pointerType!=="mouse")return;x=e.clientX;y=e.clientY;if(!frame)frame=requestAnimationFrame(sample);};
  const leave=()=>{cancelAnimationFrame(frame);frame=0;items.forEach(i=>{i.x(0);i.sx(1);i.sy(1);});};
  rail.addEventListener("pointermove",move,{passive:true});rail.addEventListener("pointerleave",leave);
  window.addEventListener("blur",leave);
  return ()=>{cancelAnimationFrame(frame);rail.removeEventListener("pointermove",move);rail.removeEventListener("pointerleave",leave);window.removeEventListener("blur",leave);};
}

/** CTA transforms stay on the existing magnetic child in Hero. On ordinary links the
 * arrow or painted underline responds, while its anchor hit box stays still. */
function bindLink(link:HTMLElement){
  const arrow=link.querySelector("svg");
  const anim=gsap.timeline({paused:true,defaults:{duration:.26,ease:"power3.out"}});
  if(arrow)anim.to(arrow,{x:4,y:-2,rotation:-9},0);
  if(link.closest(".at-footer"))anim.to(link,{"--at-footer-ink":1},0);
  if(!anim.duration())return ()=>{};
  const over=(e:PointerEvent)=>{if(e.pointerType==="mouse")anim.play();};
  const away=()=>anim.reverse();
  const down=(e:PointerEvent)=>{if(e.pointerType==="mouse")anim.timeScale(2.1).reverse();};
  const up=(e:PointerEvent)=>{if(e.pointerType==="mouse")anim.timeScale(1).play();};
  link.addEventListener("pointerenter",over);link.addEventListener("pointerleave",away);
  link.addEventListener("pointerdown",down);link.addEventListener("pointerup",up);link.addEventListener("pointercancel",away);
  return ()=>{link.removeEventListener("pointerenter",over);link.removeEventListener("pointerleave",away);link.removeEventListener("pointerdown",down);link.removeEventListener("pointerup",up);link.removeEventListener("pointercancel",away);};
}

export function CoreInteractions(){
  useGSAP(()=>{
    const scope=document.querySelector<HTMLElement>(".at-site");if(!scope)return;
    const mm=gsap.matchMedia();
    mm.add(fine,()=>{
      const installed=new Map<HTMLElement,{ctx:gsap.Context;end:()=>void}>();
      const clear=(node:HTMLElement)=>{const value=installed.get(node);if(value){value.end();value.ctx.revert();installed.delete(node);}};
      const rescan=()=>{
        for(const node of installed.keys())if(!scope.contains(node))clear(node);
        const objects=scope.querySelectorAll<HTMLElement>('[data-at-core-surface], .at-contact .at-text-link, .at-footer a, .at-archive-empty a.at-text-link');
        objects.forEach(node=>{
          if(installed.has(node))return;
          let end=()=>{};
          const ctx=gsap.context(()=>{end=node.dataset.atCoreSurface?bindPerspective(node):bindLink(node);},node);
          installed.set(node,{ctx,end});
        });
      };
      rescan();
      // Real roster changes and modal close/open do not need a permanent
      // RAF or new event handlers on nodes that have already been mounted.
      const observer=new MutationObserver(rescan);
      scope.querySelectorAll("#events,#team,#gallery").forEach(node=>observer.observe(node,{childList:true,subtree:true}));
      return ()=>{observer.disconnect();for(const node of installed.keys())clear(node);};
    });
    return ()=>mm.revert();
  });
  return null;
}
