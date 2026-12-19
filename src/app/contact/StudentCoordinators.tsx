"use client";

import Image from "next/image";
import { useRef } from "react";
import { useCoordinatorRow } from "@/components/atlas/useCoordinatorRow";
import { studentCoordinators } from "./details";
import { MemberContactLinks } from "./MemberContactLinks";

export function StudentCoordinators() {
  const root=useRef<HTMLElement>(null);
  useCoordinatorRow(root);
  return <section className="at-section atc-directory atc-students" ref={root} data-atc-reveal-group aria-labelledby="atc-students">
    <div className="at-container wrap atc-directory-grid">
      <h2 id="atc-students" data-at-cursor-heading data-atc-reveal>Student Coordinators</h2>
      <ul className="atc-roster">{studentCoordinators.map(person=><li key={person.id} data-atc-student-slot data-atc-reveal="card">
        <article className="atc-person">
          <div className="atc-portrait-frame"><Image className="atc-portrait" src={person.portrait}
            alt={"Portrait of "+person.name} loading="lazy" width={640} height={432} sizes="(max-width: 520px) 90vw, (max-width: 920px) 46vw, 360px"/></div>
          <div className="atc-person-copy">
            <h3>{person.name}</h3>
            <p className="atc-designation">{person.designation}</p>
            <MemberContactLinks name={person.name} email={person.email} linkedIn={person.linkedIn}/>
          </div>
        </article>
      </li>)}</ul>
    </div>
  </section>;
}

