"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { events, photos } from "./content";
import { createPortal } from "react-dom";
import { MediaPerspective } from "./MediaPerspective";
import { motion } from "./motion";

export function Events() {
  const rail=useRef<HTMLDivElement>(null),root=useRef<HTMLElement>(null);
  const jump=(n:number)=>{const el=rail.current;if(el)el.scrollBy({left:n*Math.round(el.clientWidth*.82),behavior:matchMedia(motion.reduce).matches?"instant":"smooth"});};
  return <section ref={root} id="events" className="at-section at-events" aria-labelledby="at-events-title"><div className="at-container">
    <div className="at-events-head"><div><h2 id="at-events-title">Events</h2></div><div>{events.length>1&&<div className="at-arrows"><button aria-label="Previous event" type="button" onClick={()=>jump(-1)}><ArrowLeft/></button><button aria-label="Next event" type="button" onClick={()=>jump(1)}><ArrowRight/></button></div>}</div></div>
    {events.length ? <div className="at-event-rail" ref={rail} tabIndex={0} aria-label="Event cards" onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();jump(e.key==="ArrowRight"?1:-1);}}}>{events.map(item=><article key={item.id} data-preview-src={item.artwork.src}><MediaPerspective><Image src={item.artwork.src} alt={item.artwork.alt} width={800} height={540} unoptimized/></MediaPerspective><div><time>{item.date}</time><h3>{item.title}</h3><p>{item.summary}</p>{item.href&&<a className="at-text-link" href={item.href}>Read recap <ArrowUpRight size={16}/></a>}</div></article>)}</div> :
    <div className="at-archive-empty"><div><h3>No event recaps yet</h3><p>Published posters and recaps will be collected here once the club has approved them.</p></div></div>}
  </div></section>;
}

export function Gallery() {
  const [active,setActive]=useState<number|null>(null);
  const dialog=useRef<HTMLDialogElement>(null),opener=useRef<HTMLElement|null>(null);
  const photo=active===null?null:photos[active];
  const close=()=>{dialog.current?.close();setActive(null);opener.current?.focus();};
  useEffect(()=>{if(active!==null&&!dialog.current?.open)dialog.current?.showModal();},[active]);
  const shift=(n:number)=>setActive(i=>i===null?null:(i+n+photos.length)%photos.length);
  return <section id="gallery-archive" className="at-section at-gallery" data-atc-reveal-group aria-labelledby="at-gallery-archive-title"><div className="at-container">
    <div className="at-gallery-head"><div><h2 id="at-gallery-archive-title" data-atc-reveal>Gallery</h2></div>{!photos.length&&<p data-atc-reveal>The photo archive isn&apos;t published yet.</p>}</div>
    {photos.length?<div className="at-photo-grid">{photos.map((item,i)=><button type="button" key={item.id} data-atc-reveal="card" onClick={e=>{opener.current=e.currentTarget;setActive(i);}} aria-label={"Open: "+item.alt}><MediaPerspective><Image src={item.src} alt={item.alt} width={920} height={640} unoptimized/></MediaPerspective>{item.caption&&<span>{item.caption}</span>}</button>)}</div>:null}
    {photo&&createPortal(<dialog ref={dialog} aria-label="AXIOS photo viewer" className="at-photo-dialog" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}} onKeyDown={e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();shift(e.key==="ArrowRight"?1:-1);}}}>
      {photo&&<div className="at-photo-view"><button type="button" className="at-photo-close" aria-label="Close photograph" onClick={close}><X/></button><Image src={photo.src} alt={photo.alt} width={1300} height={960} unoptimized/><div><p>{photo.caption??photo.alt}</p>{photos.length>1&&<div className="at-arrows"><button type="button" aria-label="Previous photo" onClick={()=>shift(-1)}><ArrowLeft/></button><button type="button" aria-label="Next photo" onClick={()=>shift(1)}><ArrowRight/></button></div>}</div></div>}
    </dialog>,document.body)}
  </div></section>;
}
