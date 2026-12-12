"use client";

import { useEffect, useRef } from "react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { gsap, useGSAP } from "./motion";

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

const art = [
  function Web() {
    return <g>
      <rect className="da-shell" x="19" y="29" width="322" height="172" rx="14" data-draw />
      <path className="da-rule" d="M19 59h322M151 59v142" />
      <path className="da-ink" d="M33 44h1m7 0h1m7 0h1M154 44h53" />
      <path className="da-trace" d="M36 81h24m-24 17h16m-16 17h20m-20 17h13m-13 17h20m-20 17h14" />
      <g className="da-rule" strokeWidth="3.2">
        <path data-code d="M72 81h46m-46 17h58m-58 17h28m-28 17h50m-50 17h39m-39 17h56" />
      </g>
      <path className="da-trace" data-link d="M128 122h42" />
      <g data-build><rect className="da-pane" x="169" y="73" width="156" height="51" rx="6" /><path className="da-ink" d="M181 91h47m-47 12h64" /><path className="da-accent" d="m283 103 10-12 7 7 10-12" /></g>
      <g data-build><rect className="da-pane" x="169" y="132" width="74" height="46" rx="6" /><path className="da-ink" d="M180 151h26m-26 10h39" /></g>
      <g data-build><rect className="da-pane" x="251" y="132" width="74" height="46" rx="6" /><path className="da-accent" d="M262 162h17l9-12 10 6 12-9" /></g>
      <circle className="da-dot" data-packet cx="0" cy="0" r="3.6" />
    </g>;
  },
  function App() {
    return <g>
      <path className="da-rule da-muted" d="M33 62h43l32 34m-76 56h40l36-26m144-23 30-30h43m-73 54 31 36h42" />
      <path className="da-trace" d="M37 62h39l32 34m144 31 31 36h36" />
      <circle className="da-node" cx="33" cy="62" r="4" /><circle className="da-node" cx="325" cy="163" r="4" />
      <rect className="da-shell" x="111" y="12" width="138" height="210" rx="20" data-draw />
      <path className="da-ink" d="M166 28h28m-24 179h20" />
      <g data-screen-home>
        <path className="da-ink" d="M128 54h44m-44 12h21" />
        <rect className="da-pane" x="127" y="80" width="106" height="46" rx="7" />
        <path className="da-accent" d="m139 111 12-14 12 9 12-10m12 0h24m-24 10h30" />
        <rect className="da-pane" x="127" y="135" width="106" height="25" rx="6" />
        <rect className="da-pane" x="127" y="166" width="106" height="25" rx="6" />
        <path className="da-ink" d="M139 147h46m-46 31h38m98-30h19" />
      </g>
      <g data-screen-detail opacity="0">
        <path className="da-ink" d="m135 60-7-6 7-6m11 7h56" />
        <rect className="da-pane" x="127" y="77" width="106" height="67" rx="8" />
        <path className="da-accent" d="m139 125 16-16 14 6 18-21 13 7 18-9" />
        <path className="da-rule" d="M129 157h60m-60 10h42" />
        <rect className="da-accent-fill" x="128" y="177" width="103" height="14" rx="7" />
      </g>
      <circle className="da-tap" data-app-tap cx="205" cy="102" r="13" opacity="0" />
      <circle className="da-tap" data-app-back cx="133" cy="54" r="10" opacity="0" />
    </g>;
  },
  function Cloud() {
    return <g>
      <path className="da-rule da-muted" d="M62 76h234m-234 87h234" />
      <path className="da-trace" data-trace d="M76 117h76M200 117h28l27-43h31M200 117h28l27 43h31" />
      <path data-route d="M76 117H152" fill="none" stroke="none" />
      <path data-route d="M197 117h31l27-43h31" fill="none" stroke="none" />
      <path data-route d="M197 117h31l27 43h31" fill="none" stroke="none" />
      <g data-station><rect className="da-shell" x="22" y="89" width="55" height="56" rx="9"/><path className="da-accent" d="m43 109-8 8 8 8m13-16 8 8-8 8" /></g>
      <g data-station><rect className="da-shell" x="151" y="85" width="50" height="64" rx="8"/><path className="da-ink" d="M161 103h30m-30 14h30m-30 14h30"/><path className="da-accent" d="M165 103h2m-2 14h2m-2 14h2"/></g>
      <g data-station><rect className="da-shell" x="284" y="52" width="54" height="44" rx="8"/><path className="da-ink" d="M295 68h32m-32 13h32"/><circle className="da-dot" cx="299" cy="68" r="1.6"/></g>
      <g data-station><rect className="da-shell" x="284" y="137" width="54" height="44" rx="8"/><path className="da-ink" d="M295 153h32m-32 13h32"/><circle className="da-dot" cx="299" cy="153" r="1.6"/></g>
      {[0,1,2].map(i => <circle key={i} className="da-dot" data-packet cx="0" cy="0" r="4" />)}
    </g>;
  },
  function Data() {
    const baseline = 181;
    return <g>
      <rect className="da-shell" x="24" y="24" width="312" height="188" rx="14" />
      <path className="da-rule da-muted" d="M52 66h260m-260 29h260m-260 29h260m-260 29h260" />
      <path className="da-ink" data-draw d="M53 52v129h260" />
      {[44,63,53,88,77,109].map((h,i) => <rect key={i} className="da-bar" data-bar x={69+i*39} y={baseline-h} width="19" height={h} rx="3"/>)}
      <path className="da-accent" data-trend d="M78 128l39-20 39 10 39-34 39 9 39-33" />
      <path className="da-accent" data-trend-next opacity="0" d="M78 146l39-23 39-27 39 7 39-26 39-24" />
      {[128,108,118,84,93,60].map((y,i) => <circle key={i} className="da-node" data-point cx={78+i*39} cy={y} r="3.7"/>)}
    </g>;
  },
  function AI() {
    const columns = [[54,[72,116,160]],[141,[55,94,136,175]],[226,[78,115,152]],[306,[93,139]]] as const;
    const wires = ["M54 72C95 72 99 55 141 55S188 78 226 78s39 15 80 15","M54 160c41 0 45-24 87-24s47 16 85 16 39-13 80-13"];
    return <g>
      <path className="da-rule da-muted" d="M54 38v158m87-158v158m85-158v158m80-158v158" strokeDasharray="2 7" />
      {columns.slice(0,-1).flatMap(([x,ys],i) => ys.flatMap(y => columns[i+1][1].map(z =>
        <path key={x+"-"+y+"-"+z} className="da-rule da-muted" d={"M"+x+" "+y+" C"+(x+36)+" "+y+" "+(columns[i+1][0]-36)+" "+z+" "+columns[i+1][0]+" "+z} />)))}
      {wires.map((d,i) => <path key={d} className="da-trace" d={d} data-route data-trace data-wire={i} />)}
      {columns.flatMap(([x,ys],i) => ys.map(y => <circle key={x+"-"+y} className="da-node" cx={x} cy={y} r={i===3 ? 7.5 : 5.4} data-layer={i} />))}
      {[0,1].map(i => <circle key={i} className="da-dot" data-packet cx="0" cy="0" r="4.2" />)}
    </g>;
  },
  function Chip() {
    const traces = ["M27 66h35l27 28h32","M27 157h35l27-29h32","M240 95h30l26-29h38","M240 128h30l26 29h38"];
    return <g>
      <path className="da-rule da-muted" d="M97 25v36l27 20m-12-56v24l26 25m125-49v36l-27 20m12-56v24l-26 25M70 42h24m172 0h25M48 181h53m160 0h51" />
      {traces.map(d => <path key={d} className="da-trace" data-route data-trace d={d}/>)}
      <g data-core>
        <rect className="da-shell" x="120" y="66" width="120" height="90" rx="9" data-draw />
        <rect className="da-pane" x="143" y="85" width="74" height="52" rx="6" />
        <path className="da-ink" d="M139 58v8m16-8v8m16-8v8m16-8v8m16-8v8m16-8v8m-80 90v8m16-8v8m16-8v8m16-8v8m16-8v8m16-8v8" />
        <path className="da-accent" d="M156 120h9v-17h9v17h9v-17h9v17h10" />
      </g>
      <path className="da-rule" d="M97 194h166m-166 27h166" />
      <path className="da-accent" data-wave d="M102 212h16v-13h17v13h19v-13h17v13h19v-13h17v13h19v-13h17v13h16" />
      {[0,1,2,3].map(i => <circle key={i} className="da-dot" data-packet cx="0" cy="0" r="3.5" />)}
    </g>;
  },
];

function buildProcess(svg: SVGSVGElement, index: number, compact: boolean) {
  const one = <T extends SVGElement = SVGElement,>(name: string) => svg.querySelector<T>(name)!;
  const all = <T extends SVGElement = SVGElement,>(name: string) => [...svg.querySelectorAll<T>(name)];
  const loops = gsap.timeline({ paused: true, repeat: -1, repeatDelay: .42 });
  const draw = (elements: SVGElement[], at: number, duration = .72) => {
    if (elements.length) loops.fromTo(elements, { drawSVG: "0% 0%" }, {
      drawSVG: "0% 100%", duration, ease: "power2.inOut", stagger: .06,
    }, at);
  };
  // DrawSVG stages the outlines; each packet uses its route's actual coordinates.
  const packet = (dot: SVGElement, path: SVGPathElement, at: number, duration: number) => {
    loops.set(dot, { opacity: 0 }, 0)
      .to(dot, { motionPath: { path, align: path, alignOrigin: [.5,.5] }, duration, ease: "none" }, at)
      .to(dot, { opacity: 1, duration: .14 }, at)
      .to(dot, { opacity: 0, duration: .16 }, at + duration - .16);
  };
  const fadeForReplay = (nodes: SVGElement[], at: number) => loops.to(nodes, { opacity: 0, duration: .4, ease: "sine.inOut" }, at);
  draw(all("[data-draw]"), 0, .65);
  if (index === 0) {
    const code = one("[data-code]"), parts = all("[data-build]");
    draw([code], .38, 1.55);
    packet(one("[data-packet]"), one<SVGPathElement>("[data-link]"), 1.4, .9);
    loops.fromTo(parts, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .51, stagger: .17, ease: "power2.out" }, 1.23);
    fadeForReplay([code, ...parts, ...all("[data-draw]")], 4.05);
  } else if (index === 1) {
    const home = one("[data-screen-home]"), detail = one("[data-screen-detail]");
    const tap = (select: string, at: number) => loops.fromTo(one(select), { scale: .64, opacity: 0, transformOrigin: "center center" }, { scale: 1.38, opacity: .85, duration: .19 }, at)
      .to(one(select), { scale: 1.65, opacity: 0, duration: .23 }, at + .19);
    tap("[data-app-tap]", 1.02);
    loops.to(home, { opacity: 0, x: -9, duration: .29, ease: "power2.inOut" }, 1.22)
      .fromTo(detail, { opacity: 0, x: 12 }, { opacity: 1, x: 0, duration: .48, ease: "power2.out" }, 1.37);
    tap("[data-app-back]", 3.58);
    loops.to(detail, { opacity: 0, x: 8, duration: .33 }, 3.79)
      .to(home, { x: 0, opacity: 1, duration: .45, ease: "power2.out" }, 3.95);
    fadeForReplay(all("[data-draw]"), 4.7);
  } else if (index === 2 || index === 4 || index === 5) {
    const dots = all("[data-packet]"), paths = all<SVGPathElement>("[data-route]");
    const traces = all("[data-trace]");
    draw(traces, .12, 1.05);
    const starts = index === 2 ? [.75,1.8,2.18] : index === 4 ? [.72,2.04] : [.62,1.05,1.79,2.23];
    dots.forEach((dot, i) => {
      loops.set(dot, { opacity: 0 }, 0);
      if (!compact || i !== (index === 5 ? 1 : 2)) packet(dot, paths[i], starts[i], index === 4 ? 1.38 : .96);
    });
    if (index === 2) {
      loops.fromTo(all("[data-station]"), { opacity: .63 }, { opacity: 1, duration: .56, stagger: .54 }, .27);
      loops.to(all("[data-station]"), { opacity: .63, duration: .43 }, 4.12);
    } else if (index === 4) {
      for (let layer = 0; layer < 4; layer++) {
        const nodes = all("[data-layer='" + layer + "']");
        loops.fromTo(nodes, { opacity: .52 }, { opacity: 1, duration: .32, stagger: .045, repeat: 1, yoyo: true }, .58 + layer * .31);
        if (!compact) loops.to(nodes, { opacity: 1, duration: .32, repeat: 1, yoyo: true }, 1.92 + layer * .31);
      }
    } else {
      loops.fromTo(one("[data-core]"), { opacity: .6 }, { opacity: 1, duration: .52 }, 1.53)
        .to(one("[data-core]"), { opacity: .6, duration: .45 }, 4.04);
      draw(all("[data-wave]"), 1.95, 1.4);
      fadeForReplay(all("[data-wave], [data-draw]"), 4.07);
    }
    fadeForReplay(traces, 4.17);
  } else {
    const bars = all("[data-bar]"), points = all("[data-point]");
    loops.fromTo(bars, { scaleY: .035, svgOrigin: "0 181" }, { scaleY: 1, duration: .77, stagger: .084, ease: "power2.out" }, .47);
    draw(all("[data-trend]"), .8, 1.14);
    loops.fromTo(points, { opacity: 0 }, { opacity: 1, duration: .19, stagger: .135 }, 1.2);
    if (!compact) {
      loops.to(bars, { scaleY: (i: number) => [.68,.76,1.31,.87,1.34,1.06][i], duration: .74, ease: "power2.inOut" }, 2.31)
        .to(points, { attr: { cy: (i: number) => [146,123,96,103,77,53][i] }, duration: .74, ease: "power2.inOut" }, 2.31)
        .to(one("[data-trend]"), { opacity: 0, duration: .59 }, 2.31)
        .to(one("[data-trend-next]"), { opacity: 1, duration: .59 }, 2.48);
    }
    fadeForReplay(all("[data-bar],[data-point],[data-trend],[data-trend-next],[data-draw]"), 4.17);
  }
  return loops;
}

export default function DomainIllustration({ index, ready }: { index: number; ready: boolean }) {
  const root = useRef<SVGSVGElement>(null);
  const playback = useRef({ ready: false, sync: () => {} });
  const Process = art[index];
  useEffect(() => {
    playback.current.ready = ready;
    playback.current.sync();
  }, [ready]);

  useGSAP(() => {
    const svg = root.current;
    if (!svg) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      let visible = false, scrolling = false, running = false, scrollTimer = 0, lastScroll = 0;
      const timeline = buildProcess(svg, index, matchMedia("(max-width: 760px), (pointer: coarse)").matches);
      const sync = () => {
        const run = playback.current.ready && visible && !scrolling && !document.hidden;
        if (run === running) return;
        running = run;
        timeline.paused(!run);
        svg.dataset.running = run ? "true" : "false";
      };
      playback.current.sync = sync;
      const observer = new IntersectionObserver(([entry]) => {
        visible = !!entry?.isIntersecting && entry.intersectionRatio >= .12;
        sync();
      }, { threshold: [.12] });
      const idle = () => {
        const remaining = 120 - (performance.now() - lastScroll);
        if (remaining > 0) { scrollTimer = window.setTimeout(idle, remaining); return; }
        scrollTimer = 0;
        scrolling = false;
        sync();
      };
      const onScroll = () => {
        lastScroll = performance.now();
        if (scrolling) return;
        scrolling = true;
        sync();
        scrollTimer = window.setTimeout(idle, 120);
      };
      observer.observe(svg);
      document.addEventListener("visibilitychange", sync);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("axios-scroll-frame", onScroll);
      sync();
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", sync);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("axios-scroll-frame", onScroll);
        window.clearTimeout(scrollTimer);
        playback.current.sync = () => {};
        timeline.kill();
        svg.dataset.running = "false";
      };
    });
    return () => mm.revert();
  }, { scope: root, dependencies: [index], revertOnUpdate: true });

  return <svg ref={root} className="at-domain-process" data-process={index} data-running="false"
    viewBox="0 0 360 234" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <Process />
  </svg>;
}
