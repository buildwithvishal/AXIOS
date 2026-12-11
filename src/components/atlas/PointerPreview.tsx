"use client";

import { useEffect, useRef } from "react";
import { gsap, motion } from "./motion";

/** Follows only while hovering a real-media row; never substitutes the original image or cursor. */
export default function PointerPreview({ root }: { root: { current: HTMLElement | null } }) {
  const preview=useRef<HTMLDivElement>(null), image=useRef<HTMLImageElement>(null);
  useEffect(()=>{
    const zone=root.current, card=preview.current, picture=image.current;
    if(!zone||!card||!picture)return;
    const mm=gsap.matchMedia();
    mm.add(`${motion.desktop} and (prefers-reduced-motion: no-preference)`,()=>{
      const x=gsap.quickTo(card,"x",{duration:.38,ease:motion.settle});
      const y=gsap.quickTo(card,"y",{duration:.38,ease:motion.settle});
      const alpha=gsap.quickTo(card,"opacity",{duration:.23,ease:motion.settle});
      let active:HTMLElement|null=null;
      const reset=()=>{active=null;alpha(0);};
      const align=(event:PointerEvent)=>{
        if(event.pointerType==="touch")return;
        const target=event.target instanceof Element?event.target.closest<HTMLElement>("[data-preview-src]"):null;
        if(!target||!zone.contains(target)){if(active)reset();return;}
        const rect=zone.getBoundingClientRect();
        const px=Math.max(12,Math.min(rect.width-card.offsetWidth-12,event.clientX-rect.left+24));
        const py=event.clientY-rect.top-112;
        if(target!==active){
          active=target;const src=target.dataset.previewSrc;if(!src)return;
          picture.src=src;x(px,px);y(py,py);alpha(1);
        }else{x(px);y(py);}
      };
      const scroll=()=>{if(active)reset();};
      zone.addEventListener("pointermove",align,{passive:true});
      zone.addEventListener("pointerleave",reset);
      window.addEventListener("scroll",scroll,{passive:true});
      return ()=>{zone.removeEventListener("pointermove",align);zone.removeEventListener("pointerleave",reset);window.removeEventListener("scroll",scroll);picture.removeAttribute("src");};
    });
    return ()=>mm.revert();
  },[root]);
  return <div ref={preview} className="at-pointer-preview" aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img ref={image} alt=""/>
  </div>;
}
