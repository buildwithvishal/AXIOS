import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/components/atlas/Navbar";
import SmoothScene from "@/components/atlas/SmoothScene";
import { CubertoCursor } from "@/components/atlas/CubertoCursor";
import { ContactMotion } from "@/components/atlas/ContactInteractions";
import { ContactLocation } from "@/components/atlas/ContactLocation";
import { ContactFooter } from "@/components/atlas/ContactFooter";
import { OutreachRow } from "./OutreachRow";
import { outreachGroups, sponsorPlaceholders } from "./sponsorContent";
import "../atlas.css";
import "../contact/contact.css";
import "./sponsor.css";

export const metadata: Metadata={
  title:"Sponsor Us | AXIOS Development Club",
  description:"Partner with AXIOS at IIIT Bhopal and support a community of student developers.",
};

export default function SponsorUsPage() {
  return <div className="at-site atc-site ats-site">
    <CubertoCursor/>
    <a href="#ats-main" className="at-skip">Skip to content</a>
    <Navbar sponsorPage/>
    <SmoothScene variant="sponsor">
      <ContactMotion>
        <main id="ats-main" tabIndex={-1}>
          <section id="ats-top" className="atc-intro" aria-labelledby="ats-title">
            <div className="at-container wrap">
              <h1 id="ats-title" data-at-cursor-heading>
                <span className="atc-mask"><span data-atc-enter>Let&apos;s grow</span></span>{" "}
                <span className="atc-mask"><span data-atc-enter>together.</span></span>
              </h1>
              <p data-atc-intro>Partner with AXIOS and help shape a community of curious minds, passionate developers and future innovators.</p>
            </div>
          </section>
          <section className="at-section ats-sponsors" data-atc-reveal-group aria-labelledby="ats-sponsors-title">
            <div className="at-container wrap ats-sponsor-layout">
              <div>
                <h2 id="ats-sponsors-title" data-at-cursor-heading data-atc-reveal>Our Sponsors</h2>
                <p className="ats-section-note" data-atc-reveal>These placeholders aren&apos;t endorsements or current sponsorships. Approved sponsor details will appear here.</p>
              </div>
              <ul className="ats-sponsor-grid">
                {sponsorPlaceholders.map(entry=><li key={entry.id} data-atc-reveal>
                  <div className="ats-sponsor-card">
                    <div className="ats-logo-slot"><Image src={entry.logo} alt="" width={144} height={96} sizes="120px"/></div>
                    <h3>{entry.name}</h3>
                  </div>
                </li>)}
              </ul>
            </div>
          </section>
          <section className="at-section atc-directory atc-students ats-outreach" data-atc-reveal-group aria-labelledby="ats-outreach-title">
            <div className="at-container wrap ats-outreach-layout">
              <div>
                <h2 id="ats-outreach-title" data-at-cursor-heading data-atc-reveal>PR &amp; Outreach Team</h2>
                <p className="ats-section-note" data-atc-reveal>Team names and contact details are placeholders until the roster is published.</p>
              </div>
              <div className="ats-outreach-groups">
                {outreachGroups.map(row=><OutreachRow key={row.id} id={"ats-"+row.id} title={row.title} members={row.members}/>)}
              </div>
            </div>
          </section>
          <ContactLocation variant="sponsor"/>
        </main>
      </ContactMotion>
      <ContactFooter variant="sponsor"/>
    </SmoothScene>
  </div>;
}

