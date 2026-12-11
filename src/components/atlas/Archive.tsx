"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { events, people, photos } from "./content";
import { createPortal } from "react-dom";
import { MediaPerspective } from "./MediaPerspective";
import { animatePortraits } from "./ScrollChapters";
import { Flip, gsap, motion, useGSAP } from "./motion";

const groups = [["coordination","Club coordination"],["domains","Domain leads"],["faculty","Faculty coordination"]] as const;

export function Events() {
  const rail=useRef<HTMLDivElement>(null),root=useRef<HTMLElement>(null);
  const jump=(n:number)=>{const el=rail.current;if(el)el.scrollBy({left:n*Math.round(el.clientWidth*.82),behavior:matchMedia(motion.reduce).matches?"instant":"smooth"});};
  return <section ref={root} id="events" className="at-section at-events" aria-labelledby="at-events-title"><div className="at-container">
    <div className="at-events-head"><div><h2 id="at-events-title">Events</h2></div><div>{events.length>1&&<div className="at-arrows"><button aria-label="Previous event" type="button" onClick={()=>jump(-1)}><ArrowLeft/></button><button aria-label="Next event" type="button" onClick={()=>jump(1)}><ArrowRight/></button></div>}</div></div>
    {events.length ? <div className="at-event-rail" ref={rail} tabIndex={0} aria-label="Event cards" onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();jump(e.key==="ArrowRight"?1:-1);}}}>{events.map(item=><article key={item.id} data-preview-src={item.artwork.src}><MediaPerspective><Image src={item.artwork.src} alt={item.artwork.alt} width={800} height={540} unoptimized/></MediaPerspective><div><time>{item.date}</time><h3>{item.title}</h3><p>{item.summary}</p>{item.href&&<a className="at-text-link" href={item.href}>Read recap <ArrowUpRight size={16}/></a>}</div></article>)}</div> :
    <div className="at-archive-empty"><div><h3>No event recaps yet</h3><p>Published posters and recaps will be collected here once the club has approved them.</p></div></div>}
  </div></section>;
}

export function Team() {
  const [key,setKey]=useState<(typeof groups)[number][0]>(groups[0][0]);
  const root=useRef<HTMLElement>(null), hasSwitched=useRef(false);
  const filtered=people.filter(p=>p.group===key);
  useGSAP(()=>{
    if(!hasSwitched.current||matchMedia(motion.reduce).matches)return;
    gsap.from("[data-at-roster]",{opacity:.4,y:7,duration:motion.quiet,ease:motion.settle,clearProps:"all"});
  },{scope:root,dependencies:[key],revertOnUpdate:true});
  useGSAP(()=>{ const node=root.current;if(!node)return;const media=gsap.matchMedia();media.add("(min-width: 861px) and (hover: hover) and (prefers-reduced-motion: no-preference)",()=>{ animatePortraits(node); });return ()=>media.revert(); },{scope:root,dependencies:[key],revertOnUpdate:true});
  return <section id="team" ref={root} className="at-section at-team" aria-labelledby="at-team-title"><div className="at-container at-team-layout">
    <div><h2 id="at-team-title">The AXIOS team</h2><p>Club coordinators, domain and assistant leads, research roles, and faculty coordination.</p></div>
    <div className="at-roster"><div className="at-team-switch" aria-label="Team groups">{groups.map(([id,label])=><button key={id} type="button" aria-pressed={key===id} aria-controls="at-roster-body" onClick={()=>{hasSwitched.current=true;setKey(id);}}>{label}</button>)}</div>
    <div id="at-roster-body" data-at-roster aria-live="polite"><h3>{groups.find(([id])=>id===key)?.[1]}</h3>{filtered.length?<ul className="at-portraits">{filtered.map(p=><li key={p.id} data-preview-src={p.photo?.src}>{p.photo&&<MediaPerspective portrait><Image src={p.photo.src} alt={p.photo.alt} width={360} height={450} unoptimized/></MediaPerspective>}<h4>{p.name}</h4><p>{p.role}</p>{p.href&&<a className="at-text-link" href={p.href}>Profile <ArrowUpRight size={15}/></a>}</li>)}</ul>:<p>This roster isn&apos;t published yet.</p>}</div></div>
  </div></section>;
}

export function Gallery() {
  const [active,setActive]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLElement|null>(null),root=useRef<HTMLElement>(null);
  useGSAP(()=>{
    const gallery=root.current?.querySelector<HTMLElement>(".at-photo-grid");
    if(!gallery||photos.length<3)return;
    const cards=Array.from(gallery.querySelectorAll("button"));
    const mm=gsap.matchMedia();
    mm.add(`${motion.desktop} and (prefers-reduced-motion: no-preference)`,()=>{
      gallery.classList.add("at-photo-compact");
      const finalLayout=Flip.getState(cards);
      gallery.classList.remove("at-photo-compact");
      const flip=Flip.to(finalLayout,{targets:cards,scale:true,paused:true,ease:"none",simple:true});
      gsap.timeline({scrollTrigger:{id:"axios-photo-formation",trigger:gallery,start:"top 90%",end:"top 35%",scrub:.6}})
        .fromTo(flip,{progress:1},{progress:0,duration:1,ease:"none"});
      return ()=>{flip.kill();gsap.set(cards,{clearProps:"transform,transformOrigin"});};
    });
    return ()=>mm.revert();
  },{scope:root});
  const photo=active===null?null:photos[active];
  const close=()=>{dialog.current?.close();setActive(null);opener.current?.focus();};
  useEffect(()=>{if(active!==null&&!dialog.current?.open)dialog.current?.showModal();},[active]);
  const shift=(n:number)=>setActive(i=>i===null?null:(i+n+photos.length)%photos.length);
  return <section ref={root} id="gallery" className="at-section at-gallery" aria-labelledby="at-gallery-title"><div className="at-container">
    <div className="at-gallery-head"><div><h2 id="at-gallery-title">Gallery</h2></div>{!photos.length&&<p>The photo archive isn&apos;t published yet.</p>}</div>
    {photos.length?<div className="at-photo-grid">{photos.map((item,i)=><button type="button" key={item.id} onClick={e=>{opener.current=e.currentTarget;setActive(i);}} aria-label={"Open: "+item.alt}><MediaPerspective><Image src={item.src} alt={item.alt} width={920} height={640} unoptimized/></MediaPerspective>{item.caption&&<span>{item.caption}</span>}</button>)}</div>:null}
    {photo&&createPortal(<dialog ref={dialog} aria-label="AXIOS photo viewer" className="at-photo-dialog" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();shift(e.key==="ArrowRight"?1:-1);}}}>
      {photo&&<div className="at-photo-view"><button type="button" className="at-photo-close" aria-label="Close photograph" onClick={close}><X/></button><Image src={photo.src} alt={photo.alt} width={1300} height={960} unoptimized/><div><p>{photo.caption??photo.alt}</p>{photos.length>1&&<div className="at-arrows"><button type="button" aria-label="Previous photo" onClick={()=>shift(-1)}><ArrowLeft/></button><button type="button" aria-label="Next photo" onClick={()=>shift(1)}><ArrowRight/></button></div>}</div></div>}
    </dialog>,document.body)}
  </div></section>;
}
