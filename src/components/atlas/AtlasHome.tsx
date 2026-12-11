import Image from "next/image";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import SmoothScene from "./SmoothScene";
import Navbar from "./Navbar";
import { CubertoCursor } from "./CubertoCursor";
import { CoreInteractions } from "./CoreInteractions";
import Hero from "./Hero";
import Domains from "./Domains";
import { About, Journey } from "./Story";
import { Events, Gallery, Team } from "./Archive";
import { channels, collaborators, sponsors, type Partner } from "./content";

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
      <Hero/><About/><Domains/><Journey/><Events/><Team/>
        <PartnerRow id="collaborations" title="Collaborations" entries={collaborators}/>
        <PartnerRow id="sponsors" title="Sponsors" entries={sponsors}/>
      <Gallery/>
      <section id="contact" className="at-section at-contact" aria-labelledby="at-contact-title"><div className="at-container at-contact-layout">
        <div><h2 id="at-contact-title">Get in touch</h2></div>
        <div>{channels.length?<ul>{channels.map(x=><li key={x.href}><a className="at-text-link" href={x.href}>{x.label} · {x.value} <ArrowUpRight size={15}/></a></li>)}</ul>:<p>Official club contact links will appear here once they&apos;re verified.</p>}<a className="at-text-link" href="#team">Find the team <ArrowUpRight size={17}/></a></div>
      </div></section>
    </main>
    <footer className="at-footer"><div className="at-container">
      <div><strong data-at-cursor-heading>AXIOS</strong><span>Development Club · IIIT Bhopal</span></div>
      <nav aria-label="Footer"><a href="#domains">Domains</a><a href="#events">Events</a><a href="#team">Team</a></nav>
      <a className="at-text-link" href="#top">Back to top <ArrowUp size={17}/></a>
    </div></footer></SmoothScene>
  </div>;
}
