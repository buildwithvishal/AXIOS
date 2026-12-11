"use client";

import { gsap } from "./motion";

/** React Bits VariableProximity, David Haz. See licenses/react-bits.md. */
const edge=Math.exp(-2);
function strengthAt(distance:number,radius:number){
  if(distance>=radius)return 0;
  return (Math.exp(-2*(distance/radius)**2)-edge)/(1-edge);
}

export function ProximityWord({word}:{word:string}){
  return <>{Array.from(word,(glyph,i)=><span key={i} className="at-proximity-slot" data-at-letter={glyph} aria-hidden="true"><span data-at-ink>{glyph}</span></span>)}</>;
}

export function bindVariableProximity(heading:HTMLElement){
  const letters=Array.from(heading.querySelectorAll<HTMLElement>("[data-at-ink]"));
  const from=620,to=700,radius=122;
  const input=letters.map(letter=>{
    const state={level:0};
    return gsap.quickTo(state,"level",{ease:"power2.out",duration:.27,onUpdate:()=>{
      const s=state.level;
      letter.style.fontVariationSettings=`"wght" ${(from+(to-from)*s).toFixed(1)}`;
      letter.style.transform=`translateY(${(-4*s).toFixed(2)}px)`;
    }});
  });
  let rAF=0, px=0,py=0;
  const update=()=>{
    rAF=0;
    // Match the upstream distance-to-letter-centre math; measure fixed-width
    // glyph slots first so changing the visible font weight cannot move them.
    const amounts=letters.map(letter=>{
      const r=letter.parentElement!.getBoundingClientRect();
      return strengthAt(Math.hypot(px-r.left-r.width/2,py-r.top-r.height/2),radius);
    });
    amounts.forEach((value,i)=>input[i](value));
  };
  const move=(e:PointerEvent)=>{if(e.pointerType!=="mouse")return;px=e.clientX;py=e.clientY;if(!rAF)rAF=requestAnimationFrame(update);};
  const leave=()=>{cancelAnimationFrame(rAF);rAF=0;input.forEach(set=>set(0));};
  heading.addEventListener("pointermove",move,{passive:true});
  heading.addEventListener("pointerleave",leave);
  window.addEventListener("blur",leave);
  return ()=>{
    cancelAnimationFrame(rAF);
    heading.removeEventListener("pointermove",move);
    heading.removeEventListener("pointerleave",leave);
    window.removeEventListener("blur",leave);
    letters.forEach(ch=>{ch.style.removeProperty("font-variation-settings");ch.style.removeProperty("transform");});
  };
}
