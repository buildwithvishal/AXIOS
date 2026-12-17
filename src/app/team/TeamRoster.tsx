"use client";

import Image from "next/image";
import { Phone } from "lucide-react";
import { type MouseEvent, useRef, useState } from "react";
import { ContactIcon } from "@/app/contact/ContactIcon";
import { telHref } from "@/app/contact/details";
import { useCoordinatorRow } from "@/components/atlas/useCoordinatorRow";
import type { TeamMember } from "@/data/axiosMembers";
import { useClothWave } from "./useClothWave";

function Profile({person,wave,showPhone}:{person:TeamMember;wave:boolean;showPhone:boolean}) {
  return <article className="atc-person" data-att-wave-face={wave?true:undefined}>
    <div className="atc-portrait-frame">
      <Image className="atc-portrait" src={person.portrait} alt={person.hasPortrait?"Portrait of "+(person.name||person.designation||"AXIOS member"):""} loading="lazy" width={640} height={432}
        sizes={wave?"(max-width: 365px) 88vw, (max-width: 560px) 45vw, (max-width: 860px) 30vw, (min-width: 1251px) 24vw, 28vw":"(max-width: 365px) 88vw, (max-width: 620px) 45vw, 295px"}/>
    </div>
    <div className="atc-person-copy">
      <h3>{person.name||person.designation}</h3>
      {person.name&&person.designation&&<p className="att-designation">{person.designation}</p>}
      {showPhone&&person.phone?<a className="atc-person-phone" href={telHref(person.phone)}><Phone className="atc-contact-icon" aria-hidden="true"/>{person.phone}</a>:null}
      <div className="atc-person-social">
        {person.email?<a href={"mailto:"+person.email} aria-label={"Email "+person.name}><ContactIcon type="email"/></a>:
          <span aria-hidden="true" title="Email not yet published"><ContactIcon type="email"/></span>}
        {person.linkedIn?<a href={person.linkedIn} aria-label={person.name+" on LinkedIn"} target="_blank" rel="noreferrer"><ContactIcon type="linkedin"/></a>:
          <span aria-hidden="true" title="LinkedIn not yet published"><ContactIcon type="linkedin"/></span>}
      </div>
    </div>
  </article>;
}

export function TeamRoster({members,mode,id}:{members:TeamMember[];mode:"static"|"pair"|"wave";id:string}) {
  const list=useRef<HTMLUListElement>(null);
  const wave=mode==="wave";
  const [tapped,setTapped]=useState<string|null>(null);
  useClothWave(list,wave);
  const paired=mode==="pair";
  function tap(event:MouseEvent<HTMLUListElement>) {
    if(!wave)return;
    const native=event.nativeEvent as MouseEvent["nativeEvent"] & {pointerType?:string};
    if(native.pointerType!=="touch"&&!matchMedia("(hover: none)").matches)return;
    const slot=event.target instanceof Element?event.target.closest<HTMLElement>("[data-att-wave-slot]"):null;
    const key=slot?.dataset.attWaveSlot??null;
    setTapped(old=>old===key?null:key);
  }
  const cards=members.map((person,i)=><li key={person.id}
    data-atc-student-slot={paired?true:undefined}
    data-atc-reveal={paired?undefined:true}
    data-atc-reveal-side={paired?(i%2===0?"left":"right"):undefined}
    data-att-wave-slot={wave?person.id:undefined}
    data-att-tapped={tapped===person.id?true:undefined}>
    <Profile person={person} wave={wave} showPhone={paired}/>
  </li>);
  if(paired)return <div className="att-coordinator-rows">
    {Array.from({length:Math.ceil(cards.length/2)},(_,i)=>
      <CoordinatorPair id={id} key={i}>{cards.slice(i*2,i*2+2)}</CoordinatorPair>)}
  </div>;
  return <ul ref={list} className={"atc-roster att-roster att-"+mode} data-att-roster={id} aria-labelledby={id} onClick={wave?tap:undefined}>{cards}</ul>;
}

function CoordinatorPair({id,children}:{id:string;children:React.ReactNode}) {
  const root=useRef<HTMLUListElement>(null);
  useCoordinatorRow(root);
  return <ul ref={root} className="atc-roster att-roster att-pair" data-atc-reveal-pair data-att-roster={id} aria-labelledby={id}>{children}</ul>;
}

