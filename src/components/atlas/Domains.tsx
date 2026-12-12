"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { bindProximityGrid } from "./CoreInteractions";
import DomainCylinder, { domainCards, type CylinderControls, type SelectionTravel } from "./DomainCylinder";
import { gsap, motion, ScrollTrigger, useGSAP } from "./motion";

export default function Domains() {
  const [active, setActive] = useState(0);
  const [peek, setPeek] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const controls = useRef<CylinderControls>(null);
  const moveIndicator = useRef<(index: number, travel?: SelectionTravel) => void>(() => {});
  const current = useRef(0);

  function commit(index: number, travel?: SelectionTravel) {
    moveIndicator.current(index, travel);
    if (index === current.current) return;
    current.current = index;
    setActive(index);
  }
  function keys(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const length = domainCards.length;
    const next = event.key === "Home" ? 0 : event.key === "End" ? length - 1 :
      ["ArrowDown", "ArrowRight"].includes(event.key) ? (index + 1) % length :
      ["ArrowUp", "ArrowLeft"].includes(event.key) ? (index + length - 1) % length : null;
    if (next === null) return;
    event.preventDefault();
    controls.current?.select(next);
    root.current?.querySelector<HTMLButtonElement>("#domain-tab-" + next)?.focus();
  }

  useGSAP(() => {
    const pill = indicator.current, rail = pill?.parentElement;
    if (!pill || !rail) return;
    const tabs = [...rail.querySelectorAll("button")];
    let slide: gsap.core.Tween | undefined;
    // Match the navbar: measure the target, then move one shared glass indicator.
    moveIndicator.current = (index, travel) => {
      const tab = tabs[index];
      if (!tab) return;
      slide?.kill();
      const geometry = { x: tab.offsetLeft, y: tab.offsetTop, width: tab.offsetWidth, height: tab.offsetHeight };
      if (!travel || matchMedia(motion.reduce).matches) gsap.set(pill, geometry);
      else {
        travel.to(pill, { ...geometry, duration: .42, ease: "power3.inOut", overwrite: "auto" }, 0);
        slide = travel.recent() as gsap.core.Tween;
      }
    };
    const sync = () => moveIndicator.current(current.current);
    const resize = new ResizeObserver(sync);
    resize.observe(rail);
    sync();
    return () => { resize.disconnect(); slide?.kill(); };
  }, { scope: root });
  useGSAP(() => {
    const rail = root.current?.querySelector<HTMLElement>(".at-domain-tabs");
    const section = root.current;
    if (!rail || !section) return;
    const mm = gsap.matchMedia();
    mm.add(motion.desktop + " and (prefers-reduced-motion: no-preference)", () => bindProximityGrid(rail));
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = section.querySelector(".at-cylinder-presentation");
      const buttons = rail.querySelectorAll("button");
      // Do not hide controls on an initial deep link, or undo any user interaction.
      if (!stage || rail.getBoundingClientRect().top < innerHeight * .94) return;
      const entrance = gsap.timeline({ paused: true })
        .from(buttons, { opacity: .25, x: -10, duration: .43, stagger: .045, ease: motion.settle, clearProps: "transform,opacity" }, 0)
        .from(stage, { rotateY: -14, z: -32, opacity: .55, duration: .78, ease: "power3.out", clearProps: "transform,opacity" }, .06);
      const trigger = ScrollTrigger.create({ trigger: rail, start: "clamp(top 94%)", once: true, onEnter: () => entrance.play() });
      const settle = () => entrance.progress(1);
      section.addEventListener("focusin", settle);
      section.addEventListener("pointerdown", settle);
      return () => {
        trigger.kill();
        section.removeEventListener("focusin", settle);
        section.removeEventListener("pointerdown", settle);
      };
    });
    return () => mm.revert();
  }, { scope: root });

  return <section id="domains" ref={root} className="at-section at-domains" aria-labelledby="at-domains-title">
    <div className="at-container">
      <div className="at-domain-head"><h2 id="at-domains-title">Find your domain</h2>
        <p>Explore a domain to see what its students work on, from interfaces and infrastructure to intelligent systems and hardware.</p>
      </div>
      <div className="at-explorer">
        <div className="at-domain-tabs" role="tablist" aria-label="Technical domains" aria-describedby={peek !== null && peek !== active ? "domain-preview-status" : undefined}>
          <span ref={indicator} aria-hidden="true" className="at-domain-indicator" />
          {domainCards.map((item, index) => <button key={item.name} id={"domain-tab-" + index} role="tab" type="button"
            aria-controls="domain-panel" aria-selected={active === index} data-at-cursor-surface={active === index ? "dark" : "light"} data-preview={peek === index && active !== index || undefined} tabIndex={active === index ? 0 : -1}
            onClick={() => controls.current?.select(index)} onKeyDown={event => keys(event, index)}>
            <b data-dock-label>{item.name}</b>
          </button>)}
          <span className="sr-only" id="domain-preview-status">{peek !== null && peek !== active ? "Previewing " + domainCards[peek].name : ""}</span>
        </div>
        <DomainCylinder controls={controls} active={active} onSelect={commit} onPreview={setPeek} />
      </div>
    </div>
  </section>;
}
