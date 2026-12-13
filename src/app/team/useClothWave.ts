"use client";

import type { RefObject } from "react";
import { gsap, useGSAP } from "@/components/atlas/motion";

const finePointer="(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const clamp=gsap.utils.clamp;
type Pulse={x:number;y:number;time:number;strength:number};
type Point={clientX:number;clientY:number;x:number;y:number;time:number;speed:number};

function bindWave(grid:HTMLUListElement) {
  const cards=Array.from(grid.children).flatMap(slot=>{
    const face=slot.querySelector<HTMLElement>("[data-att-wave-face]");
    if(!(slot instanceof HTMLElement)||!face)return [];
    const surface={set pose(value:string){face.style.transform=value;}};
    return [{slot,face,write:gsap.quickSetter(surface,"pose"),cx:0,cy:0,y:0,rx:0,ry:0,scale:1,painted:""}];
  });
  if(!cards.length)return;

  let geometryDirty=true,originDirty=true,left=0,top=0,visible=false;
  let pointer:Point|null=null,selected:HTMLElement|null=null,raised:HTMLElement|null=null;
  let frame=0,lastFrame=0,lastPulse=0;
  const pulses:Pulse[]=[];
  const measure=()=>{
    if(geometryDirty){
      for(const card of cards){
        card.cx=card.slot.offsetLeft+card.slot.offsetWidth*.5;
        card.cy=card.slot.offsetTop+card.slot.offsetHeight*.5;
      }
      geometryDirty=false;
    }
    if(originDirty){
      const rect=grid.getBoundingClientRect();
      left=rect.left;top=rect.top;originDirty=false;
    }
  };
  const hit=(target:EventTarget|null)=>{
    const slot=target instanceof Element?target.closest<HTMLElement>("[data-att-wave-slot]"):null;
    return slot?.parentElement===grid?slot:null;
  };
  const raise=(slot:HTMLElement|null)=>{
    if(raised===slot)return;
    raised?.removeAttribute("data-att-raised");
    raised=slot;
    raised?.setAttribute("data-att-raised","");
  };
  const wipe=()=>{
    cancelAnimationFrame(frame);frame=0;lastFrame=0;
    pointer=null;selected=null;pulses.length=0;raise(null);
    for(const card of cards){
      card.y=0;card.rx=0;card.ry=0;card.scale=1;card.painted="";
      card.face.style.removeProperty("transform");
    }
  };

  function queue(){if(visible&&!frame)frame=requestAnimationFrame(render);}
  function render(now:number){
    frame=0;
    if(!visible)return;
    const originChanged=originDirty;
    measure();
    if(pointer&&originChanged){
      pointer.x=pointer.clientX-left;pointer.y=pointer.clientY-top;
      const under=document.elementFromPoint(pointer.clientX,pointer.clientY);
      if(!grid.contains(under)){pointer=null;selected=null;pulses.length=0;}
      else selected=hit(under);
    }
    raise(selected);
    const dt=lastFrame?Math.min(now-lastFrame,48):16;
    lastFrame=now;
    const alpha=1-Math.exp(-dt/72);
    while(pulses.length&&now-pulses[0].time>520)pulses.shift();
    const velocity=pointer?pointer.speed*Math.exp(-(now-pointer.time)/86):0;
    // Focus begins on contact, then takes over as pointer energy dissipates.
    const focus=selected?.isConnected?1-.72*clamp(0,1,velocity):0;
    let moving=velocity>.012||pulses.length>0;
    for(const card of cards){
      const dx=pointer?card.cx-pointer.x:0,dy=pointer?card.cy-pointer.y:0;
      const near=pointer?Math.exp(-(dx*dx+dy*dy)/51000):0;
      let ripple=0;
      for(const pulse of pulses){
        const px=card.cx-pulse.x,py=card.cy-pulse.y;
        const distance=Math.hypot(px,py);
        const phase=now-pulse.time-distance*.56;
        if(phase>=0){
          const falloff=Math.exp(-(distance*distance)/63000);
          ripple+=Math.sin(phase/42)*Math.exp(-phase/102)*falloff*pulse.strength*7.4;
        }
      }
      const focused=card.slot===selected;
      const energy=near*velocity;
      const y=clamp(-10,9,ripple-energy*4.8-(focused?focus*2.2:0));
      const rx=clamp(-2.8,2.8,energy*(-dy/58)+ripple*.16);
      const ry=clamp(-2.8,2.8,energy*(dx/57));
      const scale=1+(focused ? .045*focus : -.031*focus)+energy*.006;
      const settle=(current:number,target:number,epsilon:number)=>{
        const next=current+(target-current)*alpha;
        if(Math.abs(next-target)<epsilon)return target;
        moving=true;return next;
      };
      card.y=settle(card.y,y,.07);card.rx=settle(card.rx,rx,.045);
      card.ry=settle(card.ry,ry,.045);card.scale=settle(card.scale,scale,.00065);
      if(card.y||card.rx||card.ry||card.scale!==1){
        // One non-inherited 2D transform write, and only when the pose changes.
        // Scale and a small tilt imply depth without forcing a 3D layer per card.
        const pose="translateY("+card.y.toFixed(2)+"px) rotate("+(card.ry*.58).toFixed(2)+"deg) skewX("+(card.rx*.42).toFixed(2)+"deg) scale("+card.scale.toFixed(4)+")";
        if(pose!==card.painted){card.write(pose);card.painted=pose;}
      }else if(card.painted){card.face.style.removeProperty("transform");card.painted="";}
    }
    if(moving)queue();else lastFrame=0;
  }

  const onMove=(event:PointerEvent)=>{
    if(event.pointerType!=="mouse"||!visible)return;
    measure();
    const nextX=event.clientX-left,nextY=event.clientY-top,now=performance.now();
    const distance=pointer?Math.hypot(event.clientX-pointer.clientX,event.clientY-pointer.clientY):0;
    const dt=pointer?Math.max(8,now-pointer.time):16;
    const speed=distance>0?clamp(0,1,distance/dt/1.55):0;
    if(speed>.16&&now-lastPulse>33){
      if(pulses.length===3)pulses.shift();
      pulses.push({x:nextX,y:nextY,time:now,strength:speed});lastPulse=now;
    }
    pointer={clientX:event.clientX,clientY:event.clientY,x:nextX,y:nextY,time:now,speed};
    selected=hit(event.target);
    queue();
  };
  const leave=()=>{pointer=null;selected=null;pulses.length=0;queue();};
  const scroll=()=>{originDirty=true;if(pointer)queue();};
  const resize=new ResizeObserver(()=>{geometryDirty=true;originDirty=true;if(pointer)queue();});
  resize.observe(grid);
  const observer=new IntersectionObserver(([entry])=>{
    visible=!!entry?.isIntersecting;
    if(!visible)wipe();else originDirty=true;
  });
  observer.observe(grid);
  grid.addEventListener("pointermove",onMove,{passive:true});
  grid.addEventListener("pointerleave",leave,{passive:true});
  grid.addEventListener("pointercancel",leave,{passive:true});
  window.addEventListener("scroll",scroll,{passive:true});
  window.addEventListener("axios-scroll-frame",scroll);
  window.addEventListener("blur",leave);
  return ()=>{
    observer.disconnect();resize.disconnect();wipe();
    grid.removeEventListener("pointermove",onMove);
    grid.removeEventListener("pointerleave",leave);
    grid.removeEventListener("pointercancel",leave);
    window.removeEventListener("scroll",scroll);
    window.removeEventListener("axios-scroll-frame",scroll);
    window.removeEventListener("blur",leave);
  };
}

export function useClothWave(root:RefObject<HTMLUListElement|null>,enabled:boolean) {
  useGSAP(()=>{
    const grid=root.current;
    if(!enabled||!grid)return;
    const media=gsap.matchMedia();
    media.add(finePointer,()=>bindWave(grid));
    return ()=>media.revert();
  },{scope:root,dependencies:[enabled],revertOnUpdate:true});
}

