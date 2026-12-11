"use client";

import { useCallback, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { bindMagnet, gsap, motion, SplitText, useGSAP } from "./motion";
import { ProximityWord, bindVariableProximity } from "./PointerInteractions";
import LogoGlass, { makeGlassView, type GlassView } from "./LogoGlass";

export default function Hero(){
  const root=useRef<HTMLElement>(null), view=useRef<GlassView>(makeGlassView()), repaint=useRef<(()=>void)|null>(null);
  const played=useRef(false);
  const register=useCallback((fn:(()=>void)|null)=>{repaint.current=fn;},[]);
  useGSAP(()=>{
    const scene=root.current;if(!scene)return;
    const mm=gsap.matchMedia();
    mm.add({ animate:"(prefers-reduced-motion: no-preference)", fine:motion.desktop },({conditions})=>{
      if(!conditions?.animate)return;
      const header=document.querySelector(".at-nav-shell");
      const heading=scene.querySelector<HTMLElement>("#at-title");
      const copy=scene.querySelector<HTMLElement>(".at-hero-actions > p");
      let intro:gsap.core.Timeline|undefined;
      let split:ReturnType<typeof SplitText.create>|undefined;
      if(!played.current){
        played.current=true;
        if((!location.hash||location.hash==="#top")&&scrollY<110){
          // Mask supporting lines using LEYqezo; structural headline masks
          // keep the three existing words independent of later scroll tweens.
          if(copy)split=SplitText.create(copy,{type:"lines",mask:"lines",aria:"auto"});
          intro=gsap.timeline({defaults:{ease:"power3.out"},onComplete:()=>split?.revert()});
          if(header)intro.from(header,{y:-14,opacity:.7,duration:.57,clearProps:"transform,opacity"},0);
          intro.from("[data-at-enter-word]",{yPercent:119,rotation:2,duration:.85,stagger:.085,transformOrigin:"left bottom"},.06)
            .from("[data-at-world-in]",{y:45,scale:.84,rotation:-3,opacity:.06,duration:1.16,ease:"power3.out"},.10)
            .from(".at-hero-label",{y:8,opacity:0,duration:.56},.11)
            .from(".at-action-pair>a",{y:14,opacity:0,duration:.57,stagger:.08},.58);
          if(split?.lines.length)intro.from(split.lines,{yPercent:92,duration:.62,stagger:.063},.38);
        }
      }
      const finish=()=>{if(intro?.isActive())intro.progress(1);};
      const skipOnScroll=()=>{if(scrollY>110)finish();};
      scene.addEventListener("focusin",finish);
      window.addEventListener("scroll",skipOnScroll,{passive:true});
      const cleanEntrance=()=>{
        scene.removeEventListener("focusin",finish);
        window.removeEventListener("scroll",skipOnScroll);
        split?.revert();
      };
      const paint=()=>repaint.current?.();
      if(!conditions.fine||matchMedia("(any-pointer: coarse)").matches)return cleanEntrance;
      const cleanWeight=heading?bindVariableProximity(heading):()=>{};
      const x=gsap.quickTo(view.current,"x",{duration:.58,ease:motion.settle,onUpdate:paint});
      const y=gsap.quickTo(view.current,"y",{duration:.58,ease:motion.settle,onUpdate:paint});
      const mist=gsap.quickTo(scene.querySelector("[data-at-ambience]"),"x",{duration:.64,ease:motion.settle});
      const glass=scene.querySelector<HTMLCanvasElement>(".at-glass-canvas");
      let opened=false;
      // dotComb's hinge + eased fold timeline, applied to the three actual
      // alpha regions of the existing AXIOS artwork instead of a new sculpture.
      const unfold=gsap.timeline({paused:true,onUpdate:paint,defaults:{duration:.64,ease:"power3.inOut"}});
      unfold.to(view.current.blades[0],{rx:-.53,ry:.43,rz:-.084,x:-.093,y:.032,z:.14},0)
        .to(view.current.blades[1],{rx:.34,ry:-.58,rz:.098,x:.104,y:.018,z:.20},.075)
        .to(view.current.blades[2],{rx:.61,ry:.14,rz:-.055,x:-.023,y:-.076,z:.10},.15);
      const reveal=(next:boolean)=>{
        if(next===opened)return;
        opened=next;
        if(next){scene.dataset.atBladeOpen="";unfold.play();}
        else{delete scene.dataset.atBladeOpen;unfold.reverse();}
      };
      const pointer=(event:PointerEvent)=>{
        if(event.pointerType==="touch")return;
        const g=glass?.getBoundingClientRect();
        let inside=false;
        if(g&&g.width&&g.height&&glass?.dataset.atBladeCount==="3"){
          const ux=(event.clientX-g.left)/g.width,uy=(event.clientY-g.top)/g.height;
          inside=ux>.13&&ux<.87&&uy>.13&&uy<.88;
        }
        reveal(inside);
        const r=scene.getBoundingClientRect();
        const u=gsap.utils.clamp(-.5,.5,(event.clientX-r.left)/r.width-.5);
        const v=gsap.utils.clamp(-.5,.5,(event.clientY-r.top)/r.height-.5);
        x(u*1.03);y(-v*.72);mist(u*49);
      };
      const leave=()=>{reveal(false);x(0);y(0);mist(0);};
      scene.addEventListener("pointermove",pointer,{passive:true});scene.addEventListener("pointerleave",leave);window.addEventListener("blur",leave);
      const magnets=Array.from(scene.querySelectorAll<HTMLElement>("[data-at-magnet]"),bindMagnet);
      return ()=>{scene.removeEventListener("pointermove",pointer);scene.removeEventListener("pointerleave",leave);cleanEntrance();cleanWeight();delete scene.dataset.atBladeOpen;window.removeEventListener("blur",leave);magnets.forEach(clean=>clean());};
    },root);
    return ()=>mm.revert();
  },{scope:root});

  return <section ref={root} id="top" className="at-hero" aria-labelledby="at-title" data-enter>
    <div className="at-hero-sky" data-at-ambience data-speed="clamp(.94)" aria-hidden="true"/>
    <div className="at-world-slot" data-speed="clamp(.84)" aria-hidden="true"><div className="at-world" data-at-world-out><div data-at-world-in><LogoGlass view={view} register={register}/></div></div></div>
    <div className="at-container at-hero-inner">
      <div className="at-hero-copy">
        <p className="at-hero-label">AXIOS Development Club <span>·</span> IIIT Bhopal</p>
        <h1 id="at-title" aria-label="Think. Create. Repeat."><span><b data-at-word><span data-at-scroll-word><span data-at-enter-word><ProximityWord word="Think."/></span></span>{" "}<span data-at-scroll-word><span data-at-enter-word><ProximityWord word="Create."/></span></span></b></span><span><b data-at-word><span data-at-scroll-word><span data-at-enter-word><ProximityWord word="Repeat."/></span></span></b></span></h1>
        <div className="at-hero-actions" data-at-intro><p>Six technical domains. A place to learn by building alongside other students at IIIT Bhopal.</p><div className="at-action-pair">
          <a className="at-magnet" href="#domains" data-at-magnet><span className="at-button at-button-primary">Explore domains <ArrowUpRight size={17}/></span></a>
          <a className="at-magnet" href="#about" data-at-magnet><span className="at-text-link">Meet AXIOS <ArrowDown size={16}/></span></a>
        </div></div>
      </div>
    </div>
    <svg className="at-seam" viewBox="0 0 1440 138" preserveAspectRatio="none" aria-hidden="true">
      <defs><filter id="at-liquid-edge" x="-10%" y="-50%" width="120%" height="200%" colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation="10"/><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -9"/></filter></defs>
      <g filter="url(#at-liquid-edge)" fill="#eff7f9"><ellipse data-at-seam-back cx="645" cy="86" rx="490" ry="65"/><ellipse data-at-seam-front cx="1080" cy="66" rx="510" ry="57"/><rect x="-25" y="105" width="1500" height="60"/></g>
      <rect x="0" y="124" width="1440" height="15" fill="#eff7f9"/>
    </svg>
  </section>;
}
