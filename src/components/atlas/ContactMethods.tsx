import Link from "next/link";
import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { primaryEmail, institutionalEmail, studentCoordinators, telHref } from "@/app/contact/details";
import { ContactSocial, institution, building } from "./ContactLocation";

function ContactMethod({icon:Icon,label,children,id}:{icon:LucideIcon;label:string;children:ReactNode;id?:string}) {
  return <li data-atc-method data-atc-reveal id={id}>
    <div className="atc-method-inner">
      <Icon className="atc-contact-icon" aria-hidden="true"/>
      <div><h3>{label}</h3><div className="atc-address-links">{children}</div></div>
    </div>
  </li>;
}

export function ContactMethods({home=false}:{home?:boolean}) {
  return <div className="atc-methods">
    <h2 id={home?"at-contact-title":"atc-touch"} data-atc-reveal>{home?"Get in touch.":"Get in touch"}</h2>
    <ul className="atc-method-list">
      <ContactMethod icon={Mail} label="Email Us">
        <a className="atc-primary-email" href={"mailto:"+primaryEmail}>{primaryEmail}</a>
        {!home&&<a href={"mailto:"+institutionalEmail}>{institutionalEmail}</a>}
      </ContactMethod>
      <ContactMethod icon={Phone} label="Call Us" id={home?undefined:"atc-call"}>
        {studentCoordinators.map(({phone})=><a key={phone} href={telHref(phone)}>{phone}</a>)}
      </ContactMethod>
      <ContactMethod icon={MapPin} label="Visit Us">
        {home?<Link href="/contact#atc-location"><span>{institution}</span><span>{building}</span><span>MANIT Campus, Bhopal, Madhya Pradesh</span></Link>:
          <a href="#atc-location"><span>{institution}</span><span>{building}</span><span>MANIT Campus, Bhopal, Madhya Pradesh</span></a>}
      </ContactMethod>
    </ul>
    {home&&<ContactSocial includeEmail={false}/>}
  </div>;
}
