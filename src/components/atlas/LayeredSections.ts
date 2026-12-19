"use client";

import { gsap, ScrollTrigger } from "./motion";

type LayerRange={start:number;end:number};
const backdrop=(panel:HTMLElement)=>panel.querySelector<HTMLElement>(":scope > .at-container");
const natural=(panel:HTMLElement)=>panel.parentElement?.classList.contains("pin-spacer")?panel.parentElement:panel;

/** GreenSock gOMwveK measures each real panel instead of assuming one viewport.
 * BaowPwo/jOzqadN separate the held surface from animated descendants.
 * AXIOS leaves all panels in flow and measures the splice from pin spacers. */
export function installLayeredSections(page:HTMLElement, desktop:boolean){
  const panels=Array.from(page.querySelectorAll<HTMLElement>(":scope > main > section, :scope > footer"));
  const ranges:LayerRange[]=[];
  const footerEdge=page.querySelector<HTMLElement>(":scope > footer > [data-at-footer-edge]");
  const measure=()=>{
    const origin=page.getBoundingClientRect().top;
    const viewport=innerHeight;
    const available=Math.max(0,page.scrollHeight-viewport);
    const bounds=panels.map(panel=>{
      const slot=natural(panel),r=slot.getBoundingClientRect();
      return {top:r.top-origin,height:slot.offsetHeight||panel.offsetHeight};
    });
    // A released non-spacing pin retains its displacement. An incoming panel
    // with longer travel than its predecessor would eventually sit below its
    // painted edge, exposing a strip of page background between panels.
    let previous=Infinity;
    const travels=bounds.slice(0,-1).map((outgoing,i)=>{
      const incoming=bounds[i+1];
      const measured=Math.round(Math.min(i===0?viewport*.36:viewport*.24,outgoing.height*.46,incoming.height*.70));
      previous=Math.min(previous,Math.max(24,measured));
      return previous;
    });

    // Reserve late handoffs first. A short footer/partner panel cannot create
    // overlapping pin ranges or push its predecessor beyond native maxScroll.
    let cap=available;
    for(let i=bounds.length-2;i>=0;i--){
      const incoming=bounds[i+1],travel=travels[i];
      const nominal=Math.max(0,Math.round(incoming.top-viewport*.755));
      const end=Math.max(1,Math.min(cap,nominal+travel));
      const start=Math.max(0,end-travel);
      ranges[i]={start,end};
      cap=Math.max(1,start-12);
    }
  };
  measure();
  const context=gsap.context(()=>{
    if(desktop){
      gsap.set(panels,{zIndex:i=>i+1,position:"relative",isolation:"isolate"});
      ScrollTrigger.addEventListener("refreshInit",measure);
    }
    panels.slice(0,-1).forEach((outgoing,i)=>{
      const incoming=panels[i+1];
      const label=outgoing.id||"footer";
      const nextName=incoming.id||"footer";
      const chapter=gsap.timeline({
        defaults:{ease:"none"},
        scrollTrigger:{
          id:`axios-overlap-${label}-${nextName}`,
          trigger:outgoing,
          start:desktop?()=>ranges[i].start:`clamp(bottom ${i===0?88:91}%)`,
          end:desktop?()=>ranges[i].end:"clamp(bottom 61%)",
          scrub:true,pin:desktop,pinSpacing:false,invalidateOnRefresh:true,
          refreshPriority:desktop?panels.length-i:0,
          onToggle:incoming.matches("footer")&&footerEdge?({isActive})=>{
            if(isActive)footerEdge.style.willChange="opacity";
            else footerEdge.style.removeProperty("will-change");
          }:undefined,
        },
      });
      if(i===0){
        const art=outgoing.querySelector("[data-at-world-out]");
        const sky=outgoing.querySelector("[data-at-ambience]");
        const words=outgoing.querySelectorAll("[data-at-scroll-word]");
        const scale=desktop?1:.48;
        chapter.set(outgoing.querySelectorAll("#at-title > span"),{overflow:"visible"},.002);
        if(words.length===3)chapter
          .to(words[0],{xPercent:-20*scale,yPercent:-22*scale,rotation:-5*scale,duration:.65},0)
          .to(words[1],{xPercent:14*scale,yPercent:15*scale,rotation:4*scale,duration:.72},.09)
          .to(words[2],{xPercent:21*scale,yPercent:-22*scale,scale:1-.16*scale,duration:.84,transformOrigin:"left center"},.16);
        if(art)chapter.to(art,{xPercent:-5*scale,yPercent:-16*scale,scale:1-.22*scale,rotation:-5*scale,duration:1},0);
        if(sky)chapter.to(sky,{scale:1+.10*scale,opacity:1-.18*scale,duration:1},0);
      }else{
        const foreground=backdrop(outgoing);
        if(foreground)chapter.to(foreground,{y:desktop?-Math.min(24,outgoing.offsetHeight*.065):-6},0);
      }
      if(incoming.matches("footer")&&footerEdge){
        // Fade a prepainted edge; keep the handoff independent of footer content.
        chapter.fromTo(footerEdge,{opacity:0},{opacity:.115,duration:.43},0)
          .to(footerEdge,{opacity:0,duration:.57},.43);
      }else{
        // Keep the original 1s timeline span and scrub mapping without repainting a shadow.
        chapter.set({}, {}, 1);
      }
    });
  },page);
  return ()=>{
    if(desktop)ScrollTrigger.removeEventListener("refreshInit",measure);
    context.revert();
    footerEdge?.style.removeProperty("will-change");
  };
}

export function anchorBox(target:HTMLElement){
  return natural(target);
}
