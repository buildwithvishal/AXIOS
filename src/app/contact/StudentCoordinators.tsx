"use client";

import Image from "next/image";
import { Phone } from "lucide-react";
import { useRef } from "react";
import { useCoordinatorRow } from "@/components/atlas/useCoordinatorRow";
import { studentCoordinators, telHref } from "./details";
import { ContactIcon } from "./ContactIcon";

export function StudentCoordinators() {
  const root=useRef<HTMLElement>(null);
  useCoordinatorRow(root);
  return <section className="at-section atc-directory atc-students" ref={root} data-atc-reveal-group aria-labelledby="atc-students">
    <div className="at-container wrap atc-directory-grid">
      <h2 id="atc-students" data-at-cursor-heading data-atc-reveal>Student Coordinators</h2>
      <ul className="atc-roster">{studentCoordinators.map(person=><li key={person.id} data-atc-student-slot data-atc-reveal>
        <article className="atc-person">
          <div className="atc-portrait-frame"><Image className="atc-portrait" src={person.portrait}
            alt={"Portrait of "+person.name} loading="lazy" width={640} height={432} sizes="(max-width: 520px) 90vw, (max-width: 920px) 46vw, 360px"/></div>
          <div className="atc-person-copy">
            <h3>{person.name}</h3>
            <a className="atc-person-phone" href={telHref(person.phone)}><Phone className="atc-contact-icon" aria-hidden="true"/>{person.phone}</a>
            <div className="atc-person-social" aria-hidden="true">
              <span title="Email not yet published"><ContactIcon type="email"/></span>
              <span title="LinkedIn not yet published"><ContactIcon type="linkedin"/></span>
            </div>
          </div>
        </article>
      </li>)}</ul>
    </div>
  </section>;
}

