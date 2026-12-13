import Link from "next/link";
import { ArrowUp, Mail, MapPin, Phone } from "lucide-react";
import { primaryEmail } from "@/app/contact/details";
import { institution, building } from "./ContactLocation";
import { siteHref, siteNav } from "./siteNav";

export function ContactFooter({variant="contact"}:{variant?:"contact"|"sponsor"|"team"}) {
  const sponsor=variant==="sponsor";
  const team=variant==="team";
  return <footer className="at-footer" data-atc-reveal-group><div className="at-container">
    <div data-atc-reveal><strong data-at-cursor-heading>AXIOS</strong><span>Development Club · {institution}</span>
      <div className="atc-footer-contact">
        <a href={"mailto:"+primaryEmail}><Mail className="atc-contact-icon" aria-hidden="true"/>Email AXIOS</a>
        {(sponsor||team)?<Link href="/contact#atc-call"><Phone className="atc-contact-icon" aria-hidden="true"/>Call Us</Link>
          :<a href="#atc-call"><Phone className="atc-contact-icon" aria-hidden="true"/>Call Us</a>}
        {team?<Link href="/contact#atc-location"><MapPin className="atc-contact-icon" aria-hidden="true"/>{building}</Link>:
          <a href={sponsor?"#ats-location":"#atc-location"}><MapPin className="atc-contact-icon" aria-hidden="true"/>{building}</a>}
      </div>
    </div>
    <nav aria-label="Footer" data-atc-reveal>{siteNav.map(([id,label])=><Link key={id} href={siteHref(id)}>{label}</Link>)}</nav>
    <a className="at-text-link" data-atc-reveal href={team?"#att-top":sponsor?"#ats-top":"#atc-top"}>Back to top <ArrowUp size={17} aria-hidden="true"/></a>
  </div></footer>;
}

