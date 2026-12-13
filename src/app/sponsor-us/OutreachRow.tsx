"use client";

import Image from "next/image";
import { useRef } from "react";
import { ContactIcon } from "@/app/contact/ContactIcon";
import { useCoordinatorRow } from "@/components/atlas/useCoordinatorRow";
import type { OutreachMember } from "./sponsorContent";

export function OutreachRow({id,title,members}:{id:string;title:string;members:OutreachMember[]}) {
  const row=useRef<HTMLUListElement>(null);
  useCoordinatorRow(row);
  return <div className="ats-outreach-group">
    <h3 id={id} data-atc-reveal>{title}</h3>
    <ul className="atc-roster ats-outreach-row" ref={row} data-row={members.length} aria-labelledby={id}>
      {members.map(person=><li key={person.id} data-atc-student-slot data-atc-reveal>
        <article className="atc-person">
          <div className="atc-portrait-frame"><Image className="atc-portrait" src={person.portrait}
            alt="" width={640} height={432} sizes="(max-width: 520px) 90vw, (max-width: 900px) 45vw, 300px"/></div>
          <div className="atc-person-copy">
            <h4>{person.name}</h4>
            <p className="ats-role">{person.designation}</p>
            <p className="ats-contact-pending">{person.contactText}</p>
            <div className="atc-person-social" aria-hidden="true">
              <span title="Email not yet published"><ContactIcon type="email"/></span>
              <span title="LinkedIn not yet published"><ContactIcon type="linkedin"/></span>
            </div>
          </div>
        </article>
      </li>)}
    </ul>
  </div>;
}

