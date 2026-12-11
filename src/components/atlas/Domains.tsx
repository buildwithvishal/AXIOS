"use client";

import { type CSSProperties, type KeyboardEvent, useRef, useState } from "react";
import { ArrowUpRight, Brain, Braces, Cloud, Cpu, Database, Smartphone } from "lucide-react";
import { bindProximityGrid } from "./CoreInteractions";
import { domains } from "@/data/siteContent";
import { Flip, gsap, motion, useGSAP } from "./motion";

const icons=[Braces,Smartphone,Cloud,Database,Brain,Cpu];

export default function Domains() {
  const [active,setActive]=useState(0);
  const root=useRef<HTMLElement>(null),indicator=useRef<HTMLSpanElement>(null);
  const state=useRef<ReturnType<typeof Flip.getState>|null>(null);
  const d=domains[active], Icon=icons[active];
  const select=(n:number,focus=false)=>{
    if(n!==active&&indicator.current?.offsetWidth&&!matchMedia(motion.reduce).matches) state.current=Flip.getState(indicator.current);
    setActive(n);
    if(focus)root.current?.querySelector<HTMLButtonElement>("#domain-tab-"+n)?.focus();
  };
  const keys=(e:KeyboardEvent<HTMLButtonElement>,n:number)=>{
    const count=domains.length;
    const next=e.key==="Home"?0:e.key==="End"?count-1:e.key==="ArrowDown"||e.key==="ArrowRight"?(n+1)%count:e.key==="ArrowUp"||e.key==="ArrowLeft"?(n+count-1)%count:null;
    if(next!==null){e.preventDefault();select(next,true);}
  };
  useGSAP(()=>{
    if(!state.current||matchMedia(motion.reduce).matches)return;
    const before=state.current;state.current=null;
    Flip.from(before,{targets:indicator.current,duration:.36,ease:motion.settle});
    gsap.from("[data-at-domain-in]",{clipPath:"inset(0 0 93% 0)",y:8,stagger:.045,duration:motion.quiet,ease:motion.settle,clearProps:"all"});
  },{scope:root,dependencies:[active],revertOnUpdate:true});
  useGSAP(()=>{
    const rail=root.current?.querySelector<HTMLElement>(".at-domain-tabs");
    if(!rail)return;
    const mm=gsap.matchMedia();
    mm.add("(min-width: 861px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",()=>bindProximityGrid(rail));
    return ()=>mm.revert();
  },{scope:root});
  return <section id="domains" ref={root} className="at-section at-domains" aria-labelledby="at-domains-title"><div className="at-container">
    <div className="at-domain-head"><div><h2 id="at-domains-title">Find your domain</h2></div><p>Explore a domain to see what its students work on, from interfaces and infrastructure to intelligent systems and hardware.</p></div>
    <div className="at-explorer">
      <div className="at-domain-tabs" role="tablist" aria-label="Technical domains" style={{"--active-domain":active} as CSSProperties}>
        <span ref={indicator} aria-hidden="true" className="at-domain-indicator"/>
        {domains.map((item,i)=><button key={item.id} id={"domain-tab-"+i} role="tab" type="button" aria-controls="domain-panel" aria-selected={active===i} tabIndex={active===i?0:-1} onClick={()=>select(i)} onKeyDown={e=>keys(e,i)}><b data-dock-label>{item.name}</b><ArrowUpRight size={16}/></button>)}
      </div>
      <div id="domain-panel" data-at-core-surface="domain" role="tabpanel" tabIndex={0} aria-labelledby={"domain-tab-"+active} className={"at-domain-panel at-domain-"+active}>
        <div className="at-domain-drawing" data-speed="clamp(1.035)" data-lag=".12" aria-hidden="true"><span className="at-domain-glyph" data-at-domain-piece><span className="at-domain-pose" data-at-pose><span data-at-follow><Icon size={91} strokeWidth={.86}/></span></span></span><i data-at-domain-piece><span data-at-core-leaf/></i><i data-at-domain-piece><span data-at-core-leaf/></i></div>
        
        <h3 data-at-domain-in>{d.name}</h3><p data-at-domain-in>{d.description}</p>
        <ul data-at-domain-in aria-label="Focus areas">{d.focus.map(t=><li key={t}>{t}</li>)}</ul>
      </div>
    </div>
  </div></section>;
}
