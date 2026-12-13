import type { Metadata } from "next";
import Navbar from "@/components/atlas/Navbar";
import SmoothScene from "@/components/atlas/SmoothScene";
import { CubertoCursor } from "@/components/atlas/CubertoCursor";
import { ContactMotion } from "@/components/atlas/ContactInteractions";
import { ContactFooter } from "@/components/atlas/ContactFooter";
import { TeamRoster } from "./TeamRoster";
import { team } from "./teamContent";
import "../atlas.css";
import "../contact/contact.css";
import "./team.css";

export const metadata:Metadata = {
  title:"Team | AXIOS Development Club",
  description:"Meet the students and coordinators behind AXIOS at IIIT Bhopal.",
};

export default function TeamPage() {
  return <div className="at-site atc-site att-site">
    <CubertoCursor/>
    <a href="#att-main" className="at-skip">Skip to content</a>
    <Navbar teamPage/>
    <SmoothScene variant="team">
      <ContactMotion>
        <main id="att-main" tabIndex={-1}>
          <section id="att-top" className="atc-intro" aria-labelledby="att-title">
            <div className="at-container wrap">
              <h1 id="att-title" data-at-cursor-heading>
                <span className="atc-mask"><span data-atc-enter>Meet the minds</span></span>{" "}
                <span className="atc-mask"><span data-atc-enter>behind AXIOS.</span></span>
              </h1>
              <p data-atc-intro>The people who bring ideas to life, build meaningful experiences and make AXIOS a community that grows together.</p>
            </div>
          </section>
          {team.map(group=>{
            const id="att-"+group.id;
            return <section className="at-section att-group" key={group.id} data-atc-reveal-group aria-labelledby={id}>
              <div className="at-container wrap">
                <h2 id={id} data-at-cursor-heading data-atc-reveal>{group.title}</h2>
                {group.description&&<p className="att-group-note" data-atc-reveal>{group.description}</p>}
                <TeamRoster id={id} members={group.members} mode={group.motion}/>
              </div>
            </section>;
          })}
        </main>
      </ContactMotion>
      <ContactFooter variant="team"/>
    </SmoothScene>
  </div>;
}

