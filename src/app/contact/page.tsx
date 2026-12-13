import type { Metadata } from "next";
import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import SmoothScene from "@/components/atlas/SmoothScene";
import Navbar from "@/components/atlas/Navbar";
import { CubertoCursor } from "@/components/atlas/CubertoCursor";
import { people } from "@/components/atlas/content";
import { ContactForm, ContactMotion, CoordinatorDirectory } from "@/components/atlas/ContactInteractions";
import { primaryEmail, institutionalEmail, studentCoordinators, telHref } from "./details";
import { ContactLocation, institution, building } from "@/components/atlas/ContactLocation";
import { ContactFooter } from "@/components/atlas/ContactFooter";
import { StudentCoordinators } from "./StudentCoordinators";
import "../atlas.css";
import "./contact.css";

export const metadata: Metadata = {
  title: "Contact Us | AXIOS Development Club",
  description: "Get in touch with AXIOS, the student development club at IIIT Bhopal.",
};

function ContactMethod({icon:Icon,label,children,id}:{icon:LucideIcon;label:string;children:ReactNode;id?:string}) {
  return <li data-atc-method data-atc-reveal id={id}>
    <div className="atc-method-inner">
      <Icon className="atc-contact-icon" aria-hidden="true"/>
      <div><h3>{label}</h3><div className="atc-address-links">{children}</div></div>
    </div>
  </li>;
}

function ContactMethods() {
  return <div className="atc-methods">
    <h2 id="atc-touch" data-atc-reveal>Get in touch</h2>
    <ul className="atc-method-list">
      <ContactMethod icon={Mail} label="Email Us">
        <a className="atc-primary-email" href={"mailto:"+primaryEmail}>{primaryEmail}</a>
        <a href={"mailto:"+institutionalEmail}>{institutionalEmail}</a>
      </ContactMethod>
      <ContactMethod icon={Phone} label="Call Us" id="atc-call">
        {studentCoordinators.map(({phone})=><a key={phone} href={telHref(phone)}>{phone}</a>)}
      </ContactMethod>
      <ContactMethod icon={MapPin} label="Visit Us">
        <a href="#atc-location"><span>{institution}</span><span>{building}</span><span>MANIT Campus, Bhopal, Madhya Pradesh</span></a>
      </ContactMethod>
    </ul>
  </div>;
}


export default function ContactPage() {
  return <div className="at-site atc-site">
    <CubertoCursor/>
    <a href="#atc-main" className="at-skip">Skip to content</a>
    <Navbar contactPage/>
    <SmoothScene variant="contact">
    <ContactMotion>
      <main id="atc-main" tabIndex={-1}>
        <section id="atc-top" className="atc-intro" aria-labelledby="atc-title">
          <div className="at-container wrap">
            <h1 id="atc-title" data-at-cursor-heading>
              <span className="atc-mask"><span data-atc-enter>Let&apos;s build</span></span>{" "}
              <span className="atc-mask"><span data-atc-enter>together.</span></span>
            </h1>
            <p data-atc-intro>Reach out to AXIOS about club activities, project ideas or working together at IIIT Bhopal.</p>
          </div>
        </section>
        <section className="at-section atc-reach" data-atc-reveal-group aria-labelledby="atc-touch">
          <div className="at-container wrap atc-reach-grid"><ContactMethods/><ContactForm/></div>
        </section>
        <StudentCoordinators/>
        <CoordinatorDirectory title="Faculty Coordinators" id="atc-faculty" coordinators={people.filter(person=>person.group==="faculty")}/>
        <ContactLocation/>
      </main>
    </ContactMotion>
    <ContactFooter/>
    </SmoothScene>
  </div>;
}

