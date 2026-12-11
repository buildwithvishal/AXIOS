"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { createWaterSurface } from "./surface";

const LOGO = "/axios-logo.png";
const CAPABLE = "(min-width: 861px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

export default function HeroWater() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    const hero = element?.closest<HTMLElement>(".axis-hero");
    if (!element || !hero) return;
    const media = window.matchMedia(CAPABLE);
    let dispose = () => {};
    let generation = 0;

    function configure() {
      const run = ++generation;
      dispose();
      dispose = () => {};
      setReady(false);
      if (!media.matches || !hero || !element) return;

      const image = new window.Image();
      image.src = LOGO;
      void image.decode().then(() => {
        if (run !== generation || !media.matches) return;
        const surface = createWaterSurface(element, image);
        if (!surface) return;
        setReady(true);

        const resize = new ResizeObserver(surface.resize);
        resize.observe(hero);
        let inView = true;
        const visible = () => surface.setVisible(inView && !document.hidden);
        const observer = new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          visible();
        });
        observer.observe(hero);

        let last = 0;
        let lastX = -1;
        let lastY = -1;
        const push = (event: PointerEvent) => {
          if (event.pointerType === "touch") return;
          if (event.type === "pointerdown" && event.target instanceof Element && event.target.closest("a,button")) return;
          const bounds = element.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width;
          const y = 1 - (event.clientY - bounds.top) / bounds.height;
          if (x < 0 || x > 1 || y < 0 || y > 1) return;
          const now = performance.now();
          const delta = Math.hypot(x - lastX, y - lastY);
          if (event.type === "pointermove" && (now - last < 31 || delta < .011)) return;
          // The entire hero is the input surface, not just the mark or canvas.
          surface.drop(x, y, event.type === "pointerdown" ? .58 : Math.min(.35, .17 + delta * 1.6));
          last = now;
          lastX = x;
          lastY = y;
        };
        const reset = () => { last = 0; lastX = lastY = -1; };
        const inaccessible = (event: Event) => {
          event.preventDefault();
          dispose();
          dispose = () => {};
          setReady(false);
        };
        hero.addEventListener("pointermove", push, { passive: true });
        hero.addEventListener("pointerdown", push, { passive: true });
        hero.addEventListener("pointerleave", reset);
        element.addEventListener("webglcontextlost", inaccessible);
        document.addEventListener("visibilitychange", visible);
        dispose = () => {
          resize.disconnect();
          observer.disconnect();
          hero.removeEventListener("pointermove", push);
          hero.removeEventListener("pointerdown", push);
          hero.removeEventListener("pointerleave", reset);
          element.removeEventListener("webglcontextlost", inaccessible);
          document.removeEventListener("visibilitychange", visible);
          surface.destroy();
        };

        if (hero.getBoundingClientRect().top < innerHeight) surface.drop(.53, .64, .23);
      }).catch(() => { if (run === generation) setReady(false); });
    }

    configure();
    media.addEventListener("change", configure);
    return () => { generation++; dispose(); media.removeEventListener("change", configure); };
  }, []);

  return (
    <div className="axis-water" data-water-state={ready ? "active" : "still"}>
      <div className="axis-still">
        <Image src={LOGO} alt="AXIOS Development Club logo" fill sizes="(max-width: 860px) 76vw, 590px" priority />
      </div>
      <canvas ref={canvas} className="axis-canvas" aria-hidden="true" />
    </div>
  );
}
