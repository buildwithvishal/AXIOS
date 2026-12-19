"use client";

import Image from "next/image";
import { useRef } from "react";
import { MemberContactLinks } from "@/app/contact/MemberContactLinks";
import { useCoordinatorRow } from "@/components/atlas/useCoordinatorRow";
import type { OutreachMember } from "./sponsorContent";

export function OutreachRow({id,label,members}:{id:"lead"|"executives";label:string;members:readonly OutreachMember[]}) {
  const row=useRef<HTMLUListElement>(null);
  useCoordinatorRow(row);
  return <ul className="atc-roster ats-outreach-row" ref={row} data-outreach-group={id} aria-label={label}>
      {members.map(person=><li key={person.id} data-atc-student-slot data-atc-reveal="card">
        <article className="atc-person">
          <div className="atc-portrait-frame"><Image className="atc-portrait" src={person.portrait}
            alt={person.hasPortrait?"Portrait of "+person.name:""} loading="lazy" width={640} height={432} sizes="(max-width: 520px) 90vw, (max-width: 900px) 45vw, 300px"/></div>
          <div className="atc-person-copy">
            <h4>{person.name}</h4>
            <p className="ats-role">{person.designation}</p>
            <MemberContactLinks name={person.name} email={person.email} linkedIn={person.linkedIn}/>
          </div>
        </article>
      </li>)}
  </ul>;
}

