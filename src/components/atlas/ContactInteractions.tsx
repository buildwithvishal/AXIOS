"use client";

import Image from "next/image";
import { ArrowUpRight, ChevronDown, Mail, Phone } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { gsap, motion, useGSAP } from "./motion";
import type { Person } from "./content";
import { installContactReveals } from "@/app/contact/contactReveal";
import { fields, validateSubmission } from "@/app/contact/submission";

export function ContactMotion({children}:{children:ReactNode}) {
  const scope=useRef<HTMLDivElement>(null);
  useGSAP(()=>{
    const media=gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)",()=>{
      // Footer is a sibling inside the same Contact-only scrolling content.
      const page=scope.current?.closest<HTMLElement>("#atc-scroll-content, #ats-scroll-content, #att-scroll-content, #atg-scroll-content");
      if(page)return installContactReveals(page);
    });
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",()=>{
      // Match the Domains selector: move the contents, not the hit area.
      const rows=gsap.utils.toArray<HTMLElement>("[data-atc-method]",scope.current??undefined);
      const dispose=rows.map(row=>{
        const inner=row.querySelector<HTMLElement>(".atc-method-inner");
        if(!inner)return ()=>{};
        const options={duration:.30,ease:motion.settle};
        const sx=gsap.quickTo(inner,"scaleX",options),sy=gsap.quickTo(inner,"scaleY",options),x=gsap.quickTo(inner,"x",options);
        let pointer=false,focus=false;
        const paint=()=>{const active=pointer||focus;sx(active?1.024:1);sy(active?1.024:1);x(active?3:0);};
        const enter=(event:PointerEvent)=>{if(event.pointerType==="mouse"){pointer=true;paint();}};
        const leave=()=>{pointer=false;paint();};
        const focusIn=()=>{focus=true;paint();};
        const focusOut=(event:FocusEvent)=>{if(event.relatedTarget instanceof Node&&row.contains(event.relatedTarget))return;focus=false;paint();};
        row.addEventListener("pointerenter",enter,{passive:true});
        row.addEventListener("pointerleave",leave,{passive:true});
        row.addEventListener("focusin",focusIn);
        row.addEventListener("focusout",focusOut);
        return ()=>{row.removeEventListener("pointerenter",enter);row.removeEventListener("pointerleave",leave);row.removeEventListener("focusin",focusIn);row.removeEventListener("focusout",focusOut);};
      });
      return ()=>dispose.forEach(disconnect=>disconnect());
    });

    return ()=>media.revert();
  },{scope});
  return <div className="atc-motion" ref={scope}>{children}</div>;
}

export function ContactForm({idPrefix="atc-form"}:{idPrefix?:string}) {
  const [status,setStatus]=useState<{kind:"idle"|"pending"|"success"|"error";message:string}>({kind:"idle",message:""});
  const sending=useRef(false);
  async function onSubmit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form=event.currentTarget;
    const body=Object.fromEntries(new FormData(form));
    const validated=validateSubmission(body);
    if ("error" in validated) {
      setStatus({kind:"error",message:validated.error});
      return;
    }
    sending.current=true;
    setStatus({kind:"pending",message:"Sending your message…"});
    try {
      const response=await fetch("/api/contact",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({...validated.data,website:body.website}),
      });
      const result=await response.json() as {ok?:boolean;message?:string};
      const accepted=response.ok&&result.ok===true;
      if (accepted) form.reset();
      setStatus({kind:accepted?"success":"error",message:result.message??"We couldn’t confirm delivery. Please email AXIOS directly."});
    } catch {
      setStatus({kind:"error",message:"We couldn’t confirm delivery. Please email AXIOS directly."});
    } finally {
      sending.current=false;
    }
  }
  const pending=status.kind==="pending";
  return <form className="atc-form" data-atc-reveal method="post" action="/api/contact" aria-labelledby={idPrefix+"-title"} aria-describedby={idPrefix+"-note"} onSubmit={onSubmit}>
    <h2 id={idPrefix+"-title"} data-atc-reveal>Send a message</h2>
    <p id={idPrefix+"-note"}>Use an email address where the AXIOS team can reply.</p>
    <fieldset className="atc-fields" disabled={pending}>
      <label>Your Name<input name="name" autoComplete="name" required maxLength={fields.name}/></label>
      <label>Your Email<input name="email" type="email" autoComplete="email" required maxLength={fields.email}/></label>
      <label className="atc-field-full">Subject<input name="subject" required maxLength={fields.subject}/></label>
      <label className="atc-field-full">Your Message<textarea name="message" rows={4} required maxLength={fields.message}/></label>
      <div className="atc-trap" aria-hidden="true"><label>Leave blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    </fieldset>
    <button type="submit" className="at-button at-button-primary" disabled={pending}>{pending?"Sending…":"Send Message"} <ArrowUpRight size={16} aria-hidden="true"/></button>
    <p className="atc-form-status" data-status={status.kind} role="status">{status.message}</p>
  </form>;
}


export function CoordinatorDirectory({id,title,coordinators}:{id:string;title:string;coordinators:Person[]}) {
  const group=useRef<HTMLElement>(null);
  const [expanded,setExpanded]=useState<string|null>(null);
  const [hovered,setHovered]=useState<string|null>(null);

  const move=useRef<(id:string|null)=>void>(()=>{});
  useGSAP(()=>{
    const media=gsap.matchMedia();
    media.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",()=>{
      const cards=gsap.utils.toArray<HTMLElement>("[data-atc-card]",group.current??undefined);
      if(!cards.length)return;
      const poses=cards.map(card=>({
        id:card.dataset.atcCard,
        lift:gsap.quickTo(card,"y",{duration:.28,ease:motion.settle}),
        scale:gsap.quickTo(card,"scale",{duration:.28,ease:motion.settle}),
      }));
      move.current=id=>poses.forEach(pose=>{
        pose.lift(id===pose.id?-5:0);
        pose.scale(!id||id===pose.id?1:.985);
      });
      return ()=>{move.current=()=>{};};
    });
    return ()=>media.revert();
  },{scope:group});
  useEffect(()=>move.current(hovered??expanded),[hovered,expanded]);
  useGSAP(()=>{
    if(!expanded||matchMedia(motion.reduce).matches)return;
    const detail=group.current?.querySelector<HTMLElement>("[data-atc-detail]:not([hidden])");
    if(detail)gsap.from(detail,{opacity:0,y:6,duration:.24,ease:motion.settle});
  },{scope:group,dependencies:[expanded],revertOnUpdate:true});

  return <section className="at-section atc-directory" ref={group} data-atc-reveal-group aria-labelledby={id}>
    <div className="at-container wrap atc-directory-grid">
      <h2 id={id} data-at-cursor-heading data-atc-reveal>{title}</h2>
      {coordinators.length?<ul className="atc-roster">
        {coordinators.map(person=>{
          const open=expanded===person.id;
          const panel=id+"-"+person.id;
          const info=Boolean(person.email||person.phone||person.href);
          return <li key={person.id} data-atc-reveal="card" onPointerEnter={event=>{if(event.pointerType==="mouse")setHovered(person.id);}}
            onPointerLeave={()=>setHovered(null)}>
            <article className="atc-person" data-atc-card={person.id}>
              {person.photo&&<Image className="atc-portrait" src={person.photo.src} alt={person.photo.alt}
                width={560} height={420} sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 360px"/>}
              <div className="atc-person-copy">
                <h3>{person.name}</h3><p>{person.role}</p>
                {info&&<><button type="button" className="atc-disclosure" aria-expanded={open} aria-controls={panel}
                  onClick={()=>setExpanded(open?null:person.id)}>Contact details<span className="sr-only"> for {person.name}</span><ChevronDown size={16} aria-hidden="true"/></button>
                  <div id={panel} className="atc-person-links" data-atc-detail hidden={!open}>
                    {person.email&&<a href={"mailto:"+person.email}><Mail className="atc-contact-icon" aria-hidden="true"/>{person.email}</a>}
                    {person.phone&&<a href={"tel:"+person.phone.replace(/[^+0-9]/g,"")}><Phone className="atc-contact-icon" aria-hidden="true"/>{person.phone}</a>}
                    {person.href&&<a href={person.href}>Profile <ArrowUpRight size={14} aria-hidden="true"/></a>}
                  </div></>}
              </div>
            </article>
          </li>;
        })}
      </ul>:<p className="atc-empty" data-atc-reveal>Coordinator details haven&apos;t been published yet.</p>}
    </div>
  </section>;
}

export function ContactMap({query}:{query:string}) {
  // Keep the iframe passive so wheel and touch gestures stay on the page.
  // The existing directions link opens the interactive map separately.
  return <div className="atc-map" data-atc-reveal>
    <iframe src={"https://maps.google.com/maps?q="+encodeURIComponent(query)+"&output=embed"}
      title="Map of Indian Institute of Information Technology Bhopal, New Teaching Block (NTB)"
      loading="eager" referrerPolicy="strict-origin-when-cross-origin" tabIndex={-1}/>
  </div>;
}

