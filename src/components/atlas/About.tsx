"use client";

import Link from "next/link";

import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";
import { gsap, motion, useGSAP } from "./motion";

const cards = [
  {
    key: "origin", title: "Established in 2024",
    description: "AXIOS was established in 2024 to foster a culture of development, experimentation and technical learning at IIIT Bhopal.",
    travel: 28, angle: 1.15,
  },
  {
    key: "build", title: "Learn by building",
    description: "A community where students turn ideas into real projects, explore new technologies and develop practical skills beyond the classroom.",
    travel: 15, angle: -.6,
  },
  {
    key: "domains", title: "Six domains. One community.",
    description: "From software development and artificial intelligence to cloud infrastructure and embedded systems, AXIOS brings together diverse technical interests under one community.",
    travel: 20, angle: .7,
  },
  {
    key: "together", title: "Grow together",
    description: "A collaborative environment where students exchange knowledge, solve problems, experiment with ideas and build meaningful projects together.",
    travel: 34, angle: -1,
  },
] as const;

type CardKey = typeof cards[number]["key"];

function GlassEtching({ kind }: { kind: CardKey }) {
  return <svg className="at-about-etching" viewBox="0 0 240 180" fill="none" aria-hidden="true" focusable="false">
    {kind === "origin" && <>
      <path d="M313 48 196 14 79 48 196 83Z M313 72 196 38 79 72 196 107Z M313 96 196 62 79 96 196 131Z M313 120 196 86 79 120 196 155Z" />
      <path className="at-about-etch-fill" d="M313 24 196 -10 79 24 196 59Z" />
    </>}
    {kind === "build" && <>
      <path d="m223 20-57 26v62l57 28m23-93-57 26v60l57 28m23-91-57 25v60l57 28" />
      <path className="at-about-etch-fill" d="m207 49-57 26v51l57-26Z" />
    </>}
    {kind === "domains" && <>
      <path d="m195 92-58-32m58 32-31 57m31-57 34 61m-34-61 36-46m-36 46 62 5m-62-5 3-70" />
      <circle className="at-about-etch-fill" cx="195" cy="92" r="25" />
      <circle cx="195" cy="92" r="14" />
      <circle cx="137" cy="60" r="6" /><circle cx="164" cy="149" r="6" /><circle cx="229" cy="153" r="6" />
      <circle cx="231" cy="46" r="6" /><circle cx="257" cy="97" r="6" /><circle cx="198" cy="22" r="6" />
    </>}
    {kind === "together" && <>
      <path className="at-about-etch-fill" d="M86 190C86 94 121 47 201 47h75v23h-75c-60 0-91 40-91 120Z" />
      <path className="at-about-etch-fill" d="M118 190c0-72 32-124 102-124h55v26h-55c-51 0-78 38-78 98Z" />
      <path d="M153 193c0-73 26-111 88-111h40M173 193c0-63 23-89 68-89h40" />
    </>}
  </svg>;
}

export function About() {
  const section = useRef<HTMLElement>(null);
  const deck = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    const list = deck.current;
    if (!list) return;
    const items = gsap.utils.toArray<HTMLLIElement>("[data-at-about-track]", list);
    const mm = gsap.matchMedia();
    mm.add({
      motion: "(prefers-reduced-motion: no-preference)",
      fine: motion.desktop,
    }, ({ conditions }) => {
      if (!conditions?.motion) return;
      const fine = !!conditions.fine;
      // Separate the floating track, side entrance, and pointer surface.
      const entries = gsap.utils.toArray<HTMLElement>(".at-about-entry", list);
      const floats = gsap.utils.toArray<HTMLElement>(".at-about-float", list);
      const syncCursor = () => window.dispatchEvent(new Event("axios-cursor-frame"));
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { id: "axios-about-cards", trigger: list, start: "top 90%", end: "bottom 8%", scrub: fine ? .35 : true },
        onUpdate: syncCursor,
      }).fromTo(floats, {
        y: i => cards[i].travel * (fine ? .58 : .15),
        rotation: i => fine ? cards[i].angle : 0,
      }, {
        y: i => -cards[i].travel * (fine ? .48 : .12),
        rotation: i => fine ? -cards[i].angle * .55 : 0,
      });

      // Each stable grid slot measures its own entrance. Lower cards start
      // deeper in the viewport on two-column layouts, not on a timed stagger.
      const stacked = matchMedia("(max-width: 560px)");
      items.forEach((slot, i) => {
        const entry = entries[i];
        gsap.set(entry, { x: (i % 2 === 0 ? -1 : 1) * (fine ? 28 : 12), opacity: .12 });
        gsap.to(entry, {
          x: 0, opacity: 1, ease: "power1.out",
          scrollTrigger: {
            id: `axios-about-card-${cards[i].key}`,
            trigger: slot,
            start: () => stacked.matches || i < 2 ? "clamp(top 93%)" : "clamp(top 86%)",
            end: () => stacked.matches || i < 2 ? "clamp(top 70%)" : "clamp(top 63%)",
            scrub: true,
          },
        });
      });

      if (!fine) return;
      const surfaces = gsap.utils.toArray<HTMLElement>(".at-about-piece", list);
      const scaleEase = { duration: .38, ease: "power3.out" };
      const scales = surfaces.map(surface => ({
        x: gsap.quickTo(surface, "scaleX", scaleEase),
        y: gsap.quickTo(surface, "scaleY", scaleEase),
      }));
      let active = -1;
      const emphasize = (index: number) => {
        if (index === active) return;
        if (active >= 0) items[active].removeAttribute("data-at-about-active");
        active = index;
        if (active >= 0) items[active].setAttribute("data-at-about-active", "");
        scales.forEach(({ x, y }, i) => {
          const size = index < 0 ? 1 : i === index ? 1.05 : .935;
          x(size); y(size);
        });
      };
      const resetGroup = () => emphasize(-1);
      const resetInGap = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const slot = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-at-about-track]") : null;
        if (!slot || !items.includes(slot as HTMLLIElement)) { resetGroup(); return; }
        const { left, right, top, bottom } = slot.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) resetGroup();
      };
      const cleanup = items.map((item, i) => {
        const surface = surfaces[i];
        if (!surface) return () => {};
        gsap.set(surface, { transformPerspective: 720 });
        const pitch = gsap.quickTo(surface, "rotationX", { duration: .42, ease: "power3.out" });
        const turn = gsap.quickTo(surface, "rotationY", { duration: .42, ease: "power3.out" });
        const lift = gsap.quickTo(surface, "y", { duration: .4, ease: "power3.out" });
        const highlight = gsap.quickTo(surface.querySelector(".at-about-etching"), "x", { duration: .5, ease: "power3.out" });
        const move = (event: PointerEvent) => {
          if (event.pointerType !== "mouse") return;
          const r = item.getBoundingClientRect();
          if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) return;
          if (active !== i && (!(event.target instanceof Element) || !surface.contains(event.target) || Number(gsap.getProperty(entries[i], "opacity")) < .45)) return;
          const nx = gsap.utils.clamp(-1, 1, 2 * (event.clientX-r.left) / r.width - 1);
          const ny = gsap.utils.clamp(-1, 1, 2 * (event.clientY-r.top) / r.height - 1);
          emphasize(i);
          pitch(ny * -1.5); turn(nx * 2); lift(-5); highlight(nx * 5);
        };
        const rest = () => { pitch(0); turn(0); lift(0); highlight(0); };
        item.addEventListener("pointermove", move, { passive: true });
        item.addEventListener("pointerleave", rest);
        item.addEventListener("pointercancel", rest);
        window.addEventListener("blur", rest);
        return () => {
          item.removeEventListener("pointermove", move);
          item.removeEventListener("pointerleave", rest);
          item.removeEventListener("pointercancel", rest);
          window.removeEventListener("blur", rest);
        };
      });
      list.addEventListener("pointermove", resetInGap, { passive: true });
      list.addEventListener("pointerleave", resetGroup);
      list.addEventListener("pointercancel", resetGroup);
      window.addEventListener("blur", resetGroup);
      return () => {
        list.removeEventListener("pointermove", resetInGap);
        list.removeEventListener("pointerleave", resetGroup);
        list.removeEventListener("pointercancel", resetGroup);
        window.removeEventListener("blur", resetGroup);
        items.forEach(item => item.removeAttribute("data-at-about-active"));
        cleanup.forEach(dispose => dispose());
      };
    });
    return () => mm.revert();
  }, { scope: section });

  return <section ref={section} id="about" className="at-section at-about" aria-labelledby="at-about-title">
    <div className="at-container at-about-layout">
      <header className="at-about-intro">
        <h2 id="at-about-title" data-at-editorial>A club for students who build together.</h2>
        <div className="at-about-summary">
          <p>AXIOS is the development club of IIIT Bhopal. Established in 2024, it brings together students across six technical domains to explore technology, build projects and grow through collaboration.</p>
          <Link href="/team" className="at-text-link">Meet the team <ArrowUpRight size={17}/></Link>
        </div>
      </header>
      <ul ref={deck} className="at-about-deck" role="list">
        {cards.map(card => <li key={card.key} className={`at-about-track at-about-track--${card.key}`} data-at-about-track>
          <div className="at-about-entry"><div className="at-about-float"><article className="at-about-piece" data-at-cursor-surface={card.key === "origin" || card.key === "together" ? "dark" : "light"}>
            <GlassEtching kind={card.key} />
            <div className="at-about-piece-copy"><h3>{card.title}</h3><p>{card.description}</p></div>
          </article></div></div>
        </li>)}
      </ul>
    </div>
  </section>;
}
