"use client";

import Image from "next/image";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap,motion,ScrollTrigger,useGSAP } from "./motion";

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
    const page=document.getElementById("smooth-content");
    if(!page)return;
    const ids=["top",...nav.map(([id])=>id),"contact"];
    const sections=ids.map(id=>document.getElementById(id));
    let frame=0,dirty=true,limit=0,published="";
    let offsets:number[]=[];
    const publish=(id:string|undefined)=>{
      const next=id==="top"?"":id??"";
      if(next!==published){published=next;setCurrent(next);}
    };
    const sync=()=>{if(frame)return;frame=requestAnimationFrame(()=>{
      frame=0;
      // All natural slots move in the same smooth-content coordinate space.
      // Read one live offset per frame; remeasure individual slots only on reflow.
      const top=page.getBoundingClientRect().top;
      if(dirty){
        dirty=false;
        limit=document.documentElement.scrollHeight-innerHeight-6;
        offsets=sections.map(node=>{
          const slot=node?.parentElement?.classList.contains("pin-spacer")?node.parentElement:node;
          return (slot?.getBoundingClientRect().top??Infinity)-top;
        });
      }
      let active:string|undefined;
      const edge=Math.min(175,innerHeight*.26)-top;
      for(let i=0;i<ids.length;i++)if(offsets[i]<=edge)active=ids[i];
      publish(scrollY>=limit&&location.hash!=="#gallery"?"contact":active);
    });};
    const invalidate=()=>{dirty=true;sync();};
    const jump=(e:Event)=>publish((e as CustomEvent<string>).detail);
    const resize=new ResizeObserver(invalidate);
    resize.observe(page);
    sections.forEach(node=>{if(node)resize.observe(node);});
    ScrollTrigger.addEventListener("refresh",invalidate);
    window.addEventListener("axios-section-jump",jump);window.addEventListener("hashchange",sync);
    sync();window.addEventListener("scroll",sync,{passive:true});window.addEventListener("resize",invalidate);
    window.addEventListener("axios-scroll-frame",sync);
    return()=>{
      cancelAnimationFrame(frame);resize.disconnect();ScrollTrigger.removeEventListener("refresh",invalidate);
      window.removeEventListener("axios-section-jump",jump);window.removeEventListener("hashchange",sync);
      window.removeEventListener("scroll",sync);window.removeEventListener("resize",invalidate);
      window.removeEventListener("axios-scroll-frame",sync);
    };
  },[]);
  useEffect(()=>{
    const header=root.current;
    if(!header||!("IntersectionObserver" in window))return;
    const darkSurfaces=document.querySelectorAll(
      '.at-about-piece[data-at-cursor-surface="dark"], .at-cylinder-stage, .at-footer',
    );
    let observer:IntersectionObserver|undefined;
    const watch=()=>{
      observer?.disconnect();
      // Observe only the fixed header band, rather than hit-testing on each scroll frame.
      const top=Math.round(parseFloat(getComputedStyle(header).top)||0);
      const bottom=Math.max(0,innerHeight-top-header.offsetHeight);
      const underGlass=new Set<Element>();
      observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(entry.isIntersecting)underGlass.add(entry.target);
          else underGlass.delete(entry.target);
        });
        header.toggleAttribute("data-glass-contrast",underGlass.size>0);
      },{rootMargin: -top+"px 0px "+-bottom+"px 0px"});
      darkSurfaces.forEach(surface=>observer?.observe(surface));
    };
    watch();
    window.addEventListener("resize",watch,{passive:true});
    return()=>{
      observer?.disconnect();
      window.removeEventListener("resize",watch);
      header.removeAttribute("data-glass-contrast");
    };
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
