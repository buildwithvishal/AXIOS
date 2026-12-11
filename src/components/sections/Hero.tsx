"use client";

import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeroWater from "./hero-water/HeroWater";
import "./Hero.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const scene = root.current;
    if (!scene) return;
    const nav = document.querySelector<HTMLElement>(".site-navbar .nav-inner");
    let cutoff = 0;
    const syncNav = () => {
      const theme = window.scrollY < cutoff ? "water" : "default";
      if (scene.dataset.axisNav !== theme) scene.dataset.axisNav = theme;
    };
    const measureNav = () => {
      cutoff = scene.getBoundingClientRect().bottom + window.scrollY - 95;
      syncNav();
    };
    // Track only the overlap boundary, not the animation playhead.
    const navBounds = new ResizeObserver(measureNav);
    navBounds.observe(scene);
    window.addEventListener("scroll", syncNav, { passive: true });
    measureNav();

    const media = gsap.matchMedia();
    media.add({
      animate: "(prefers-reduced-motion: no-preference)",
      desktop: "(min-width: 861px)",
      fine: "(min-width: 861px) and (hover: hover) and (pointer: fine)",
    }, ({ conditions }) => {
      if (!conditions?.animate) return;
      const { desktop, fine } = conditions;
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (nav) intro.from(nav, { y: -9, opacity: .62, duration: .65, clearProps: "transform,opacity" }, 0);
      intro
        .from("[data-axis-meta]", { y: 8, opacity: .35, duration: .56 }, .07)
        .from("[data-axis-depth]", { scale: desktop ? 1.047 : 1.022, opacity: .48, duration: 1.25 }, .08)
        .from("[data-axis-word]", { yPercent: 108, duration: desktop ? .78 : .63, stagger: .12 }, .22)
        .from("[data-axis-lead]", { y: 12, opacity: 0, duration: .56 }, .59)
        .from("[data-axis-actions]", { y: 12, opacity: 0, duration: .60 }, .66);
      const revealForFocus = () => { if (intro.isActive()) intro.progress(1); };
      scene.addEventListener("focusin", revealForFocus);

      // Exit owns outer wrappers; the entrance and pointer never write to those targets.
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: scene, start: "14% top", end: "bottom 14%", scrub: .6 },
      })
        .to("[data-axis-world-exit]", { y: desktop ? -78 : -27, scale: desktop ? 1.043 : 1.02, opacity: .08 }, 0)
        .to("[data-axis-title-exit]", { y: desktop ? -40 : -14, opacity: .16 }, 0)
        .to("[data-axis-rail-exit]", { y: desktop ? -24 : -10, opacity: .20 }, 0);

      const depth = scene.querySelector<HTMLElement>("[data-axis-depth]");
      const trace = scene.querySelector<HTMLElement>("[data-axis-trace]");
      if (!fine || !depth || !trace) return () => scene.removeEventListener("focusin", revealForFocus);

      const slideX = gsap.quickTo(depth, "x", { duration: .75, ease: "power3.out" });
      const slideY = gsap.quickTo(depth, "y", { duration: .75, ease: "power3.out" });
      const traceX = gsap.quickTo(trace, "x", { duration: .60, ease: "power3.out" });
      const follow = (event: PointerEvent) => {
        if (event.pointerType === "touch") return;
        const bounds = scene.getBoundingClientRect();
        slideX(((event.clientX - bounds.left) / bounds.width - .5) * 18);
        slideY(((event.clientY - bounds.top) / bounds.height - .5) * 12);
        traceX(((event.clientX - bounds.left) / bounds.width - .5) * -14);
      };
      const reset = () => { slideX(0); slideY(0); traceX(0); };
      scene.addEventListener("pointermove", follow, { passive: true });
      scene.addEventListener("pointerleave", reset);
      return () => {
        scene.removeEventListener("focusin", revealForFocus);
        scene.removeEventListener("pointermove", follow);
        scene.removeEventListener("pointerleave", reset);
      };
    }, root);
    return () => {
      media.revert();
      navBounds.disconnect();
      window.removeEventListener("scroll", syncNav);
      delete scene.dataset.axisNav;
    };
  }, { scope: root });

  return (
    <section ref={root} id="top" className="axis-hero" data-axis-nav="water" aria-labelledby="axios-headline">
      <div className="axis-world" data-axis-world-exit>
        <div className="axis-depth" data-axis-depth><HeroWater /></div>
      </div>

      <div className="axis-content">
        <div className="axis-meta" data-axis-meta>
          <span>IIIT BHOPAL <i aria-hidden="true" /> EST. 2024</span>
          <span>AXIOS DEVELOPMENT CLUB</span>
        </div>

        <div className="axis-open" aria-hidden="true">
          <span className="axis-trace" data-axis-trace />
        </div>

        <div className="axis-heading" data-axis-title-exit>
          <span className="axis-kicker">IDEAS INTO INNOVATION</span>
          <h1 id="axios-headline" aria-label="Think. Create. Repeat.">
            <span className="axis-mask"><span data-axis-word>THINK<span className="axis-period">.</span></span></span>
            <span className="axis-mask"><span className="axis-outline" data-axis-word>CREATE<span>.</span></span></span>
            <span className="axis-mask"><span data-axis-word>REPEAT<span className="axis-period">.</span></span></span>
          </h1>
        </div>

        <div className="axis-rail" data-axis-rail-exit>
          <p data-axis-lead>A student-run technology club at IIIT Bhopal. Explore six domains, meet the team and see what we build.</p>
          <div className="axis-actions" data-axis-actions>
            <a className="axis-primary" href="#domains">Explore AXIOS <ArrowUpRight size={15} aria-hidden="true" /></a>
            <a className="axis-secondary" href="#about">Discover our story <ArrowDown size={14} aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
