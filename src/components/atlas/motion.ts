"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { Flip } from "gsap/Flip";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, Flip, SplitText);
export { gsap, useGSAP, ScrollTrigger, ScrollSmoother, Flip, SplitText };
export const motion = { settle:"power3.out", quiet:.44, enter:.74, reduce:"(prefers-reduced-motion: reduce)", desktop:"(min-width: 861px) and (hover: hover) and (pointer: fine)" } as const;

/** GreenSock azmKBBJ magnetic hit-area mapping with independent arrow/press feedback. */
export function bindMagnet(zone:HTMLElement){
  const button=zone.firstElementChild;if(!button)return ()=>{};
  const arrow=button.querySelector("svg");
  const x=gsap.quickTo(button,"x",{duration:.38,ease:motion.settle});
  const y=gsap.quickTo(button,"y",{duration:.38,ease:motion.settle});
  const squeeze=gsap.quickTo(button,"scale",{duration:.22,ease:motion.settle});
  const bearing=arrow?gsap.quickTo(arrow,"rotation",{duration:.27,ease:motion.settle}):null;
  const arrowX=arrow?gsap.quickTo(arrow,"x",{duration:.27,ease:motion.settle}):null;
  let pressed=false;
  const pointer=(e:PointerEvent)=>{
    if(e.pointerType!=="mouse")return;
    const r=zone.getBoundingClientRect();
    const nx=gsap.utils.clamp(-1,1,gsap.utils.mapRange(r.left,r.right,-1,1,e.clientX));
    const ny=gsap.utils.clamp(-1,1,gsap.utils.mapRange(r.top,r.bottom,-1,1,e.clientY));
    x(nx*9);y(ny*6);
    bearing?.(-6+ny*8);arrowX?.(3+nx*3);
  };
  const press=(e:PointerEvent)=>{if(e.pointerType==="mouse"&&e.button===0){pressed=true;squeeze(.96);}};
  const release=()=>{if(pressed){pressed=false;squeeze(1);}};
  const rest=()=>{x(0);y(0);bearing?.(0);arrowX?.(0);release();};
  zone.addEventListener("pointermove",pointer,{passive:true});
  zone.addEventListener("pointerleave",rest);zone.addEventListener("focus",rest);
  zone.addEventListener("pointerdown",press,{passive:true});window.addEventListener("pointerup",release,{passive:true});
  window.addEventListener("pointercancel",rest);
  return ()=>{
    zone.removeEventListener("pointermove",pointer);zone.removeEventListener("pointerleave",rest);zone.removeEventListener("focus",rest);
    zone.removeEventListener("pointerdown",press);window.removeEventListener("pointerup",release);window.removeEventListener("pointercancel",rest);
  };
}
