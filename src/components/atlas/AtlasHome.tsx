import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import SmoothScene from "./SmoothScene";
import { ContactFooter } from "./ContactFooter";
import Navbar from "./Navbar";
import { CubertoCursor } from "./CubertoCursor";
import { CoreInteractions } from "./CoreInteractions";
import Hero from "./Hero";
import Domains from "./Domains";
import { About } from "./About";
import { Events } from "./Archive";
import { ContactMethods } from "./ContactMethods";
import { ContactForm } from "./ContactInteractions";
import { collaborators, sponsors, type Partner } from "./content";

function PartnerRow({ id, title, entries }: { id:string; title:string; entries:Partner[] }) {
  return <section id={id} className={"at-section at-partners "+(id==="collaborations"?"at-partners-first":"at-partners-last")} aria-labelledby={id+"-title"}><div className="at-container">
    {id==="collaborations"&&<div className="at-partner-head"><h2>Who we work with</h2></div>}
    <div className="at-partner-row">
    <h3 id={id+"-title"}>{title}</h3>
    {entries.length?<ul>{entries.map(item=><li key={item.id}>
      {item.logo&&<Image src={item.logo.src} alt={item.logo.alt} width={144} height={65} unoptimized/>}
      {item.href?<a className="at-text-link" href={item.href}>{item.name} <ArrowUpRight size={15}/></a>:<span>{item.name}</span>}
      {item.credit&&<small>{item.credit}</small>}
    </li>)}</ul>:<p>No {id==="collaborations"?"collaborations":"sponsors"} published yet.</p>}
  </div></div></section>;
}

export default function AtlasHome() {
  return <div className="at-site">
    <CubertoCursor/><CoreInteractions/>
    <a href="#at-main" className="at-skip">Skip to content</a><Navbar/>
    <SmoothScene><main id="at-main" tabIndex={-1}>
      <Hero/><About/><Domains/><Events/>
        <PartnerRow id="collaborations" title="Collaborations" entries={collaborators}/>
        <PartnerRow id="sponsors" title="Sponsors" entries={sponsors}/>
      <section id="gallery" className="at-section at-gallery" aria-labelledby="at-gallery-title">
        <div className="at-container"><div className="at-gallery-head">
          <div><h2 id="at-gallery-title">Gallery</h2></div>
          <Link className="at-text-link" href="/gallery">Our Gallery <ArrowUpRight size={17} aria-hidden="true"/></Link>
        </div></div>
      </section>
      <section id="contact" className="at-section at-contact at-home-reach" aria-labelledby="at-contact-title">
        <div className="at-container atc-reach-grid"><ContactMethods home/><ContactForm idPrefix="at-home-form"/></div>
      </section>
    </main>
    <ContactFooter variant="home"/></SmoothScene>
  </div>;
}
