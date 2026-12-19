"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap,motion,useGSAP } from "./motion";

import { siteNav as nav, siteHref } from "./siteNav";

export default function Navbar({contactPage=false,sponsorPage=false,teamPage=false,galleryPage=false}:{contactPage?:boolean;sponsorPage?:boolean;teamPage?:boolean;galleryPage?:boolean}) {
  const dedicated=contactPage?"contact":sponsorPage?"sponsors":teamPage?"team":galleryPage?"gallery":null;
  const [open,setOpen] = useState(false);
  const pathname=usePathname();
  const active=pathname==="/events"?"events":nav.find(([id])=>siteHref(id)===pathname)?.[0];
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
      const hovered=(e:PointerEvent)=>{if(e.pointerType==="touch")return;const link=e.target instanceof Element?e.target.closest("a"):null;place(link??selected());};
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
  useEffect(()=>{
    // Native hash jumps (notably on touch) can create a history entry with
    // no Next.js route state. Keep that state so Back restores this page.
    // The browser still owns anchor scrolling; the active link ignores the hash.
    const routeState=window.history.state;
    if(!pathname||!routeState)return;
    const preserveRoute=()=>{
      if(window.location.pathname===pathname&&window.history.state===null){
        window.history.replaceState(routeState,"",window.location.href);
      }
    };
    window.addEventListener("hashchange",preserveRoute);
    return ()=>window.removeEventListener("hashchange",preserveRoute);
  },[pathname]);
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
        const hasRoute=id==="contact"||id==="sponsors"||id==="team"||id==="gallery";
        const Target=dedicated||hasRoute?Link:"a";
        const href=dedicated||hasRoute?siteHref(id):"#"+id;
        return <Target key={id} href={href} onClick={()=>setOpen(false)}
          aria-current={active===id?"page":undefined}>{label}</Target>;
      })}
    </nav>
    <button ref={toggle} className="at-menu" type="button" aria-controls="at-nav-menu" aria-expanded={open} aria-label={open?"Close menu":"Open menu"} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
  </div></header>;
}
