import type { Metadata } from "next";
import Navbar from "@/components/atlas/Navbar";
import SmoothScene from "@/components/atlas/SmoothScene";
import { CubertoCursor } from "@/components/atlas/CubertoCursor";
import { ContactMotion } from "@/components/atlas/ContactInteractions";
import { ContactFooter } from "@/components/atlas/ContactFooter";
import { Gallery } from "@/components/atlas/Archive";
import { Journey } from "@/components/atlas/Story";
import "../atlas.css";
import "../contact/contact.css";

export const metadata: Metadata = {
  title: "Gallery | AXIOS Development Club",
  description: "Explore the history and photo archive of AXIOS at IIIT Bhopal.",
};

export default function GalleryPage() {
  return <div className="at-site atc-site">
    <CubertoCursor/>
    <a href="#atg-main" className="at-skip">Skip to content</a>
    <Navbar galleryPage/>
    <SmoothScene variant="gallery">
      <ContactMotion>
        <main id="atg-main" tabIndex={-1}>
          <section className="atc-intro" id="atg-top" aria-labelledby="atg-title">
            <div className="at-container wrap">
              <h1 id="atg-title" data-at-cursor-heading>
                <span className="atc-mask"><span data-atc-enter>Moments that</span></span>{" "}<br/>
                <span className="atc-mask"><span data-atc-enter>made us.</span></span>
              </h1>
            </div>
          </section>
          <Journey/>
          <Gallery/>
        </main>
      </ContactMotion>
      <ContactFooter variant="gallery"/>
    </SmoothScene>
  </div>;
}
