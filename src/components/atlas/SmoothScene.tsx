"use client";

import { type ReactNode, useRef } from "react";
import { gsap, useGSAP, ScrollSmoother, ScrollTrigger } from "./motion";
import { installScrollChapters } from "./ScrollChapters";
import { anchorBox, installLayeredSections } from "./LayeredSections";

export default function SmoothScene({children,variant="home"}:{children:ReactNode;variant?:"home"|"contact"|"sponsor"|"team"|"gallery"}){
  const interior=variant!=="home";
  const prefix=variant==="gallery"?"atg-scroll":variant==="team"?"att-scroll":variant==="sponsor"?"ats-scroll":interior?"atc-scroll":"smooth";
  const wrapper=useRef<HTMLDivElement>(null),content=useRef<HTMLDivElement>(null);
  useGSAP(()=>{
    const mm=gsap.matchMedia();
    mm.add({
      animate:"(prefers-reduced-motion: no-preference)",
      desktop:"(min-width: 1024px) and (hover: hover) and (pointer: fine)",
    },({conditions})=>{
      const shell=wrapper.current,page=content.current;
      if(!shell||!page||!conditions?.animate)return;
      const desktop=!!conditions.desktop&&!matchMedia('(any-pointer: coarse)').matches;
      if(interior&&!desktop)return;
      if(desktop)document.documentElement.classList.add("at-smoothing");
      const smoother=desktop?ScrollSmoother.create({
        wrapper:shell,content:page,smooth:interior ? .23 : .38,smoothTouch:0,effects:!interior,
        normalizeScroll:false,onUpdate:()=>window.dispatchEvent(new Event("axios-scroll-frame")),
      }):null;
      const revertLayers=interior?undefined:installLayeredSections(page,desktop);
      const revertChapters=interior?undefined:installScrollChapters(page,!desktop);
      let frame=0,refreshFrame=0,live=true;
      const queueRefresh=()=>{if(!live||refreshFrame)return;refreshFrame=requestAnimationFrame(()=>{refreshFrame=0;if(live)ScrollTrigger.refresh();});};
      let size=[page.offsetWidth,page.offsetHeight];
      const observer=new ResizeObserver(([entry])=>{
        const box=entry?.borderBoxSize[0];
        if(!box)return;
        const next=[Math.round(box.inlineSize),Math.round(box.blockSize)];
        if(next[0]!==size[0]||next[1]!==size[1]){size=next;queueRefresh();}
      });
      observer.observe(page,{box:"border-box"});
      if(document.fonts.status==="loading")document.fonts.ready.then(queueRefresh);
      const go=(target:HTMLElement)=>{
        if(!smoother)return;
        smoother.scrollTo(target.id==="top"?0:Math.max(0,smoother.offset(anchorBox(target),"top 96px")),false);
        window.dispatchEvent(new CustomEvent("axios-section-jump",{detail:target.id}));
      };
      const restore=()=>{
        cancelAnimationFrame(frame);
        if(location.hash)frame=requestAnimationFrame(()=>{
          const target=document.getElementById(location.hash.slice(1));
          if(target)go(target);
        });
      };
      const align=(e:MouseEvent)=>{
        if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
        const link=e.target instanceof Element?e.target.closest<HTMLAnchorElement>('a[href^="#"]'):null;
        if(!link?.hash)return;
        const target=document.getElementById(link.hash.slice(1));
        if(!target||(interior&&!page.contains(target)))return;
        e.preventDefault();
        if(location.hash!==link.hash)history.pushState(null,"",link.hash);
        go(target);
        if(e.detail===0||link.classList.contains("at-skip")){
          if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");
          target.focus({preventScroll:true});
        }
      };
      if(smoother){
        document.addEventListener("click",align);
        window.addEventListener("popstate",restore);
        restore();
      }

      return ()=>{
        document.removeEventListener("click",align);
        window.removeEventListener("popstate",restore);
        cancelAnimationFrame(frame);
        revertChapters?.();
        live=false;observer.disconnect();cancelAnimationFrame(refreshFrame);
        revertLayers?.();
        smoother?.kill();
        document.documentElement.classList.remove("at-smoothing");
      };
    });
    return ()=>mm.revert();
  },{scope:wrapper,dependencies:[interior],revertOnUpdate:true});

  return <div id={prefix+"-wrapper"} ref={wrapper}><div id={prefix+"-content"} ref={content}>{children}</div></div>;
}
