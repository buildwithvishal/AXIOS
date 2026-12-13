"use client";

import type { RefObject } from "react";
import { gsap, motion, useGSAP } from "./motion";

export function useCoordinatorRow(root:RefObject<HTMLElement|null>) {
  useGSAP(()=>{
    const section=root.current;
    if(!section)return;
    const media=gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",()=>{
      const list=section.matches("ul")?section:section.querySelector("ul");
      if(!list)return;
      const poses=Array.from(list.children).flatMap(slot=>{
        const card=slot.querySelector("article");
        const portrait=slot.querySelector("img");
        if(!card||!portrait)return [];
        const options={duration:.38,ease:motion.settle};
        return [{slot,scaleX:gsap.quickTo(card,"scaleX",options),scaleY:gsap.quickTo(card,"scaleY",options),portraitX:gsap.quickTo(portrait,"scaleX",options),portraitY:gsap.quickTo(portrait,"scaleY",options)}];
      });
      let pointer:Element|null=null;
      let focused:Element|null=null;
      const slotAt=(target:EventTarget|null)=>target instanceof Element?target.closest("[data-atc-student-slot]"):null;
      const apply=()=>{
        const active=pointer??focused;
        for(const pose of poses) {
          const selected=pose.slot===active;
          const scale=active?(selected?1.045:.965):1;
          pose.scaleX(scale);pose.scaleY(scale);
          pose.portraitX(selected?1.045:1);pose.portraitY(selected?1.045:1);
        }
      };
      const updatePointer=(event:PointerEvent)=>{
        if(event.pointerType!=="mouse")return;
        const slot=slotAt(event.target);
        if(slot===pointer)return;
        pointer=slot;apply();
      };
      const leave=()=>{pointer=null;apply();};
      const focus=(event:FocusEvent)=>{focused=slotAt(event.target);apply();};
      const blur=(event:FocusEvent)=>{focused=slotAt(event.relatedTarget);apply();};
      list.addEventListener("pointermove",updatePointer,{passive:true});
      list.addEventListener("pointerleave",leave,{passive:true});
      list.addEventListener("focusin",focus);
      list.addEventListener("focusout",blur);
      return ()=>{
        list.removeEventListener("pointermove",updatePointer);
        list.removeEventListener("pointerleave",leave);
        list.removeEventListener("focusin",focus);
        list.removeEventListener("focusout",blur);
      };
    });
    return ()=>media.revert();
  },{scope:root});
}
