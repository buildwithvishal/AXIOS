"use client";

import Image from "next/image";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap,motion,useGSAP } from "./motion";

const nav = [["about","About"],["domains","Domains"],["journey","Journey"],["events","Events"],["team","Team"],["gallery","Gallery"]] as const;

export default function Navbar() {
  const [open,setOpen] = useState(false);
  const [current,setCurrent] = useState("");
  const root=useRef<HTMLElement>(null),toggle=useRef<HTMLButtonElement>(null), pill=useRef<HTMLSpanElement>(null), menu=useRef<HTMLElement>(null);
  useGSAP(()=>{
    const rail=menu.current, glass=pill.current;
    if(!rail||!glass)return;
    const mm=gsap.matchMedia();
    mm.add("(min-width: 861px)",()=>{
      function place(target:Element|null,instant=false){
        const r=rail!.getBoundingClientRect(), b=target?.getBoundingClientRect();
        const properties={x:b?b.left-r.left-8:0,width:b?b.width+16:0,opacity:b?1:0};
        if(instant||matchMedia(motion.reduce).matches)gsap.set(glass,properties);
        else gsap.to(glass,{...properties,duration:.36,ease:motion.settle,overwrite:true});
      }
      const hovered=(e:PointerEvent)=>{if(e.pointerType==="touch")return;const link=e.target instanceof Element?e.target.closest("a"):null;if(link)place(link);};
      const selected=()=>rail.querySelector('[aria-current="location"]');
      const reset=()=>place(selected());
      const mutation=new MutationObserver(reset);mutation.observe(rail,{subtree:true,attributes:true,attributeFilter:["aria-current"]});
      const resize=new ResizeObserver(()=>place(selected(),true));resize.observe(rail);
      rail.addEventListener("pointerover",hovered);rail.addEventListener("pointerleave",reset);
      place(selected(),true);
      return ()=>{gsap.killTweensOf(glass);mutation.disconnect();resize.disconnect();rail.removeEventListener("pointerover",hovered);rail.removeEventListener("pointerleave",reset);};
    });
    return ()=>mm.revert();
  },{scope:root});
  useGSAP(()=>{
    if(!open||matchMedia(motion.desktop).matches||matchMedia(motion.reduce).matches)return;
    gsap.timeline({defaults:{ease:motion.settle}})
      .from(menu.current,{opacity:.2,y:-8,clipPath:"inset(0 0 100% 0 round 12px)",duration:.32})
      .from(".at-nav nav a",{y:5,opacity:.15,stagger:.023,duration:.24},.09);
  },{scope:root,dependencies:[open],revertOnUpdate:true});
  useEffect(() => {
    let frame=0;
    const sync=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;
      const ids=["top",...nav.map(([id])=>id),"contact"];
      const active=ids.filter(id=>{const node=document.getElementById(id);const slot=node?.parentElement?.classList.contains("pin-spacer")?node.parentElement:node;return (slot?.getBoundingClientRect().top??Infinity)<=Math.min(175,innerHeight*.26);}).at(-1);
      const atBottom=window.scrollY>=document.documentElement.scrollHeight-innerHeight-6;
      const currentId=atBottom&&location.hash!=="#gallery"?"contact":active;
      setCurrent(currentId==="top" ? "" : currentId ?? "");
    });};
    const jump=(e:Event)=>{const id=(e as CustomEvent<string>).detail;setCurrent(id==="top"?"":id);};
    window.addEventListener("axios-section-jump",jump);window.addEventListener("hashchange",sync);
    sync();window.addEventListener("scroll",sync,{passive:true});window.addEventListener("resize",sync);window.addEventListener("axios-scroll-frame",sync);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener("axios-section-jump",jump);window.removeEventListener("hashchange",sync);window.removeEventListener("scroll",sync);window.removeEventListener("resize",sync);window.removeEventListener("axios-scroll-frame",sync);};
  },[]);
  useEffect(()=>{
    if(!open)return;
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);toggle.current?.focus();}};
    const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false);};
    window.addEventListener("keydown",escape);window.addEventListener("pointerdown",outside,{passive:true});
    return()=>{window.removeEventListener("keydown",escape);window.removeEventListener("pointerdown",outside);};
  },[open]);
  return <header ref={root} className="at-nav" data-at-cursor-compact><div className="at-nav-shell">
    <a className="at-brand" href="#top" onClick={()=>setOpen(false)} aria-label="AXIOS Development Club home">
      <Image src="/axios-logo.png" alt="" width={44} height={44} preload/><span><strong>AXIOS</strong><small>Development Club</small></span>
    </a>
    <nav ref={menu} id="at-nav-menu" data-open={open} aria-label="Primary">
      <span ref={pill} className="at-nav-indicator" aria-hidden="true"/>
      {nav.map(([id,label])=><a key={id} href={"#"+id} onClick={()=>setOpen(false)} aria-current={current===id?"location":undefined}>{label}</a>)}
      <a className="at-mobile-contact" href="#contact" onClick={()=>setOpen(false)}>Contact</a>
    </nav>
    <a className="at-nav-contact" href="#contact" aria-current={current==="contact"?"location":undefined}>Contact <ArrowUpRight size={15}/></a>
    <button ref={toggle} className="at-menu" type="button" aria-controls="at-nav-menu" aria-expanded={open} aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
