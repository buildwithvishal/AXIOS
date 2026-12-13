"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap,motion,ScrollTrigger,useGSAP } from "./motion";

import { siteNav as nav, siteHref } from "./siteNav";
const trackedSections = ["top","about","domains","journey","events","team","sponsors","gallery","contact"] as const;

export default function Navbar({contactPage=false,sponsorPage=false,teamPage=false}:{contactPage?:boolean;sponsorPage?:boolean;teamPage?:boolean}) {
  const dedicated=contactPage?"contact":sponsorPage?"sponsors":teamPage?"team":null;
  const [open,setOpen] = useState(false);
  const [current,setCurrent] = useState("top");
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
      const selected=()=>rail.querySelector("a[aria-current]");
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
    if(dedicated)return;
    const page=document.getElementById("smooth-content");
    if(!page)return;
    const ids=trackedSections;
    const sections=ids.map(id=>document.getElementById(id));
    let frame=0,dirty=true,limit=0,published="top";
    let offsets:number[]=[];
    const publish=(id:string|undefined)=>{
      const next=id && nav.some(([linkId])=>linkId===id)?id:"";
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
      if(scrollY>=limit){
        // Near the footer, multiple anchors can share the same maximum scroll position.
        // Keep the requested visible section active when its offset cannot be reached.
        const requested=location.hash.slice(1);
        const index=ids.findIndex(id=>id===requested);
        const clamped=index>=0&&Number.isFinite(offsets[index])&&offsets[index]-96>=limit;
        publish(clamped?requested:"contact");
      }else publish(active);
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
  },[dedicated]);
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
  const Brand=dedicated?Link:"a";
  return <header ref={root} className="at-nav" data-at-cursor-compact><div className="at-nav-shell">
    <Brand className="at-brand" href={dedicated?"/":"#top"} onClick={()=>setOpen(false)} aria-label="AXIOS Development Club home">
      <Image src="/axios-logo.png" alt="" width={44} height={44} preload/><span><strong>AXIOS</strong><small>Development Club</small></span>
    </Brand>
    <nav ref={menu} id="at-nav-menu" data-open={open} aria-label="Primary">
      <span ref={pill} className="at-nav-indicator" aria-hidden="true"/>
      {nav.map(([id,label])=>{
        const hasRoute=id==="contact"||id==="sponsors"||id==="team";
        const Target=dedicated||hasRoute?Link:"a";
        const href=dedicated||hasRoute?siteHref(id):"#"+id;
        return <Target key={id} href={href} onClick={()=>setOpen(false)}
          aria-current={dedicated?(id===dedicated?"page":undefined):(current===id?"location":undefined)}>{label}</Target>;
      })}
    </nav>
    <button ref={toggle} className="at-menu" type="button" aria-controls="at-nav-menu" aria-expanded={open} aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
