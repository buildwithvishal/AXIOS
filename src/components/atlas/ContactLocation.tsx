import { ArrowUpRight, MapPin } from "lucide-react";
import { primaryEmail, linkedin, instagram } from "@/app/contact/details";
import { ContactIcon } from "@/app/contact/ContactIcon";
import { ContactMap } from "./ContactInteractions";

export const institution = "Indian Institute of Information Technology Bhopal";
export const building = "New Teaching Block (NTB)";
const campus = "IIIT Bhopal, New Teaching Block, MANIT Campus, Bhopal";
const directions = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(campus);

export function ContactSocial({includeEmail=true}:{includeEmail?:boolean}) {
  const items=[
    {type:"email",label:"Email AXIOS",href:"mailto:"+primaryEmail},
    {type:"linkedin",label:"AXIOS on LinkedIn",href:linkedin,external:true},
    {type:"instagram",label:"AXIOS on Instagram",href:instagram,external:true},
  ] as const;
  return <div className="atc-social">
    <h3 data-atc-reveal>Let&apos;s connect.</h3>
    <ul>{items.filter(item=>includeEmail||item.type!=="email").map(item=><li key={item.type} data-atc-reveal>
      <a className="atc-social-link" href={item.href} aria-label={item.label} title={item.label}
        target={"external" in item?"_blank":undefined} rel={"external" in item?"noopener noreferrer":undefined}>
        <ContactIcon type={item.type}/>
      </a>
    </li>)}</ul>
  </div>;
}


export function ContactLocation({variant="contact"}:{variant?:"contact"|"sponsor"}) {
  const id=variant==="sponsor"?"ats-location":"atc-location";
  return <section className="at-section atc-location" data-atc-reveal-group id={id} aria-labelledby={id+"-heading"}>
          <div className="at-container wrap atc-location-grid">
            <div><h2 id={id+"-heading"} data-at-cursor-heading data-atc-reveal>Find us on campus</h2>
              <address className="atc-location-address" data-atc-reveal><MapPin className="atc-contact-icon" aria-hidden="true"/><span>{institution}<br/>{building}, MANIT Campus<br/>Bhopal, Madhya Pradesh</span></address>
              <a className="at-text-link atc-location-link" data-atc-reveal href={directions} target="_blank" rel="noreferrer">Open in Google Maps <ArrowUpRight size={16} aria-hidden="true"/></a>
              <ContactSocial/>
            </div>
            <ContactMap query={campus}/>
          </div>
        </section>;
}
