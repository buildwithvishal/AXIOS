"use client";

import { memo, type CSSProperties, type RefObject, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Plus, Minus } from "lucide-react";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { gsap, motion, useGSAP } from "./motion";
import DomainIllustration from "./DomainIllustration";
import "./domain-cylinder.css";

gsap.registerPlugin(Draggable, InertiaPlugin);

export const domainCards = [
  { name: "Web Development", description: "Explore how modern websites and web applications are built, from interactive frontend interfaces to backend services, APIs and databases. Develop an understanding of responsive design, accessibility, full-stack architecture and the technologies that power real-world digital experiences.", dark: true },
  { name: "App Development", description: "Discover the process of turning ideas into mobile applications. Explore intuitive interface design, application architecture, modern development frameworks, API integration and performance optimization to create engaging experiences for mobile devices.", dark: false },
  { name: "Cloud & DevOps", description: "Explore the infrastructure and workflows behind reliable software delivery. Learn about cloud computing, containers, deployment pipelines, automation, infrastructure management and the practices that help applications remain scalable, efficient and dependable.", dark: true },
  { name: "Data Science", description: "Discover how raw data can be transformed into meaningful insights. Explore data collection, preprocessing, exploratory analysis, statistics, visualization and predictive modelling to understand patterns and solve data-driven problems.", dark: false },
  { name: "AI / ML", description: "Explore the principles behind intelligent systems through machine learning, neural networks and modern artificial intelligence techniques. Understand how models learn from data, recognize patterns and generate predictions, and how AI can be applied to practical problems.", dark: true },
  { name: "VLSI & Embedded Systems", description: "Explore the intersection of hardware and software through digital electronics, circuit design, microcontrollers and embedded programming. Develop an understanding of how intelligent electronic systems are designed and how hardware-level components interact with software.", dark: false },
] as const;

// Original diagrams, one for the work students do in each domain.
function DomainArt({ index }: { index: number }) {
  const graphics = [
    <g key="web"><rect x="42" y="27" width="172" height="111" rx="10"/><path d="M42 52h172M57 40h2m8 0h2m8 0h2M63 69h46v48H63zM124 72h65m-65 13h48m-48 13h52m-52 13h29"/><path className="at-cylinder-accent" d="m79 83-8 8 8 8m14-16 8 8-8 8m-5-19-5 22"/><path d="M22 73h20m172 45h20M111 138v17h35"/></g>,
    <g key="app"><rect x="93" y="12" width="71" height="142" rx="14"/><path d="M116 23h25m-20 119h16M102 112h53m-53 12h36"/><rect className="at-cylinder-accent" x="105" y="42" width="47" height="53" rx="7"/><path className="at-cylinder-accent" d="m113 83 11-14 8 7 12-18m-7 0h7v8"/><path d="M93 51H71L59 38H39m54 43H71L59 94H32m132-25h24l12-12h17m-53 45h21l12 12h35"/><circle cx="37" cy="38" r="3"/><circle cx="30" cy="94" r="3"/><circle cx="220" cy="57" r="3"/><circle cx="235" cy="114" r="3"/></g>,
    <g key="cloud"><path className="at-cylinder-accent" d="M88 91a19 19 0 0 1-2-38 24 24 0 0 1 45-12 19 19 0 0 1 33 11 20 20 0 0 1 1 39z"/><path d="M128 92v16m-62 17v-11h124v11m-62-17v17"/><rect x="44" y="125" width="44" height="21" rx="4"/><rect x="106" y="125" width="44" height="21" rx="4"/><rect x="168" y="125" width="44" height="21" rx="4"/><path d="M54 135h10m52 0h10m52 0h10M21 114h27m161 0h27"/><path className="at-cylinder-accent" d="m119 65 7 7 13-15"/></g>,
    <g key="data"><path d="M41 34v97h177M41 104h177M41 79h177M41 54h177M78 34v97m35-97v97m35-97v97m35-97v97" opacity=".45"/><path d="M55 131v-17h17v17m18 0v-28h17v28m18 0V95h17v36m18 0V83h17v48m18 0V68h17v63"/><path className="at-cylinder-accent" d="m64 101 34-16 36 3 35-31 35-18"/>{[[64,101],[98,85],[134,88],[169,57],[204,39]].map(([x,y])=><circle key={x} className="at-cylinder-accent" cx={x} cy={y} r="3.5"/>)}</g>,
    <g key="ai"><path d="m49 44 51-15 56 14 51 18M49 44l51 39 56-40 51 61M49 123l51-40 56 42 51-21M49 123l51 14 56-12 51-64M49 44l51 93m-51-14 51-94m0 0 56 96m-56 12 56-94" opacity=".48"/><path className="at-cylinder-accent" d="m49 123 51-40 56-40 51 18"/>{[[49,44],[49,123],[100,29],[100,83],[100,137],[156,43],[156,125],[207,61],[207,104]].map(([x,y])=><circle key={x+"-"+y} className="at-cylinder-node" cx={x} cy={y} r="6"/>)}</g>,
    <g key="chip"><rect x="87" y="44" width="82" height="76" rx="7"/><rect className="at-cylinder-accent" x="106" y="61" width="44" height="42" rx="4"/><path d="M95 44V25h-22m39 19V32m17 12V20m17 24V32m17 12V25h22M95 120v18H73m39-18v11m17-11v25m17-25v11m17-11v18h22M87 53H68l-14-14H31m56 33H63m24 19H60l-11 11H26m61 8H67m102-57h19l14-14h21m-54 33h24m-24 19h27l11 11h22m-60 8h20"/><path className="at-cylinder-accent" d="M114 90h7V75h7v15h7V75h7"/></g>,
  ];
  return <svg className="at-cylinder-art" viewBox="0 0 256 168" fill="none" stroke="currentColor" strokeWidth="1.5"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{graphics[index]}</svg>;
}

// Codrops 3DCarousel: equal angular slots with rotateY / translateZ.
// GreenSock RwLepdQ: detach the drag proxy from the rendered ring.
// AXIOS uses discrete stops rather than either demo's scroll or autoplay.
const count = domainCards.length;
const step = 360 / count;
const wrap = (index: number) => ((index % count) + count) % count;
const closestAngle = (index: number, current: number) =>
  -index * step + 360 * Math.round((current + index * step) / 360);
const drawingStart = .27;
const cursorFrame = () => window.dispatchEvent(new Event("axios-cursor-frame"));

// A 54-degree cylindrical arc per card leaves a real six-degree gap.
// Tangent strips meet at equal angular increments; the tiny overlap hides
// raster seams. The label and accessible control sit on a clear tangent plane.
const segments = 19;
const sweep = 54;
const radian = Math.PI / 180;
const roundedEdge = (t: number) => {
  const corner = .076, inset = Math.max(0, corner - Math.min(t, 1 - t));
  return corner - Math.sqrt(Math.max(0, corner * corner - inset * inset));
};

const CurvedSkin = memo(function CurvedSkin({ index }: { index: number }) {
  const domain = domainCards[index];
  return <div className="at-cylinder-skin" data-tone={domain.dark ? "dark" : "light"} aria-hidden="true">
    {Array.from({ length: segments }, (_, index) => {
      const at = (index + .5) / segments;
      const theta = (at - .5) * sweep;
      const edge = (t: number) => "calc(var(--card-width) * " + roundedEdge(t).toFixed(5) + ")";
      return <i className="at-cylinder-strip" key={index} style={{
        "--bend": theta + "deg", "--at": at,
        "--corner-a": edge(index / segments), "--corner-b": edge(at),
        "--corner-c": edge((index + 1) / segments),
        "--sheen": Math.round(2 + 9 * Math.sin(at * Math.PI) + 5 * at) + "%",
      } as CSSProperties}>
        <span className="at-cylinder-strip-face"><span className="at-cylinder-texture">
          <span className="at-cylinder-title">{domain.name}</span>
        </span></span>
        <span className="at-cylinder-strip-face at-cylinder-strip-back" />
      </i>;
    })}
  </div>;
});
export type CylinderControls = { select: (index: number) => void };
export type SelectionTravel = gsap.core.Timeline;
type Preview = { index: number; announced: boolean; frame: Blueprint };
type Blueprint = { index: number; x: number; top: number; height: number; width: number; end: number };

export default function DomainCylinder({ controls, active, onSelect, onPreview }: {
  controls: RefObject<CylinderControls | null>; active: number; onSelect: (index: number, travel?: SelectionTravel) => void; onPreview: (index: number | null) => void;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const spin = useRef<HTMLDivElement>(null);
  const details = useRef<HTMLDivElement>(null);
  const blueprint = useRef<Blueprint | null>(null);
  const selection = useRef(active);
  const drawerMotion = useRef<gsap.core.Timeline | null>(null);
  const drawerOpen = useRef(false);
  const nav = useRef<HTMLDivElement>(null);
  const commit = useRef(onSelect);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [animatedIndex, setAnimatedIndex] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const shortcuts = useRef<{ go: (offset: number) => void; toggle: (index: number) => void }>({ go: () => {}, toggle: () => {} });
  useGSAP(() => { commit.current = onSelect; }, { dependencies: [onSelect] });

  useGSAP(() => {
    if (!stage.current || !spin.current) return;
    const area: HTMLDivElement = stage.current, ring: HTMLDivElement = spin.current;
    const layout = area.closest<HTMLElement>(".at-explorer");
    if (!layout) return;
    const region: HTMLElement = layout;
    const mm = gsap.matchMedia();
    mm.add({ all: "(min-width: 0px)", reduce: motion.reduce, fine: "(hover: hover) and (pointer: fine)" }, context => {
      const { reduce, fine } = context.conditions!;
      const motionState = { angle: -selection.current * step };
      const proxy = document.createElement("div");
      const faces = [...ring.querySelectorAll<HTMLButtonElement>(".at-cylinder-face")];
      const setAngle = gsap.quickSetter(ring, "rotationY", "deg");
      const faceState=faces.map(()=>({visible:true,interactive:true,dim:""}));
      let lastAngle=NaN;
      let tween: SelectionTravel | undefined;
      let token = 0, open: number | null = null;


      let wheelTimer = 0, dragStart = 0, directionLock = false;
      let rotating = false, wheel = false;
      let gestureAngle = 0;
      let ignoreClickUntil = 0;
      let manual = false;
      let anglePerPixel = step / Math.max(102, area.clientWidth * .26);

      function renderAngle() {
        const angle=motionState.angle;
        if(angle===lastAngle)return;
        lastAngle=angle;
        setAngle(angle);
        faces.forEach((face,index)=>{
          const facing=Math.cos((angle+index*step)*radian);
          const visible=facing>.04, interactive=facing>.16, state=faceState[index];
          if(interactive!==state.interactive){state.interactive=interactive;face.style.pointerEvents=interactive?"":"none";}
          if(visible!==state.visible){state.visible=visible;face.style.visibility=visible?"":"hidden";}
          if(visible){
            const dim=String(Math.max(.74,.81+.19*facing));
            if(dim!==state.dim){state.dim=dim;face.style.setProperty("--face-dim",dim);}
          }
        });
        cursorFrame();
      }
      function close(immediate = false) {
        if (open === null && !immediate) return;
        open = null;
        manual = false;
        drawerOpen.current = false;
        if (details.current) delete details.current.dataset.settled;
        setAnimatedIndex(null);
        onPreview(null);
        const timeline = drawerMotion.current;
        if (!immediate && !reduce && timeline?.progress()) {
          timeline.timeScale(1).reverse();
        } else {
          blueprint.current = null;
          setPreview(null);
        }
      }
      function show(index: number, announced: boolean) {
        if (rotating || !faces[index]) return;
        const existing = blueprint.current;
        drawerOpen.current = true;
        open = index;
        manual = announced;
        onPreview(index);
        if (existing?.index === index && drawerMotion.current) {
          if (drawerMotion.current.time() >= drawingStart) setAnimatedIndex(index);
          drawerMotion.current.timeScale(1).play();
          if (announced) setPreview(value => value ? { ...value, announced: true } : value);
          return;
        }
        const r = faces[index].getBoundingClientRect();
        const bounds = region.getBoundingClientRect(), runway = area.getBoundingClientRect();
        const scaleX = bounds.width / region.clientWidth, scaleY = bounds.height / region.clientHeight;
        if (!scaleX || !scaleY) { close(true); return; }
        const mobile = matchMedia("(max-width: 640px)").matches;
        const sourceX = (r.right - bounds.left) / scaleX;
        const x = mobile ? region.clientWidth - 3 :
          Math.min(region.clientWidth - 3, Math.max(sourceX, region.clientWidth * .963));
        // Keep the drawer at its final right edge. Seed the reveal far enough left
        // to cover the source face even when perspective shortens that face.
        const width = Math.min(x - 3, Math.max(r.width / scaleX, x - (r.left - bounds.left) / scaleX));
        if (width < 25) { close(true); return; }
        const end = x - 3;
        // The upright projection is taller; preserve the original expanded height.
        const height = Math.max(mobile ? 254 : 329, r.height / scaleY * 1.0276);
        const runwayTop = (runway.top - bounds.top) / scaleY;
        const top = gsap.utils.clamp(runwayTop + 4, Math.max(runwayTop + 4, (runway.bottom - bounds.top) / scaleY - height - 5), (r.top - bounds.top) / scaleY);
        const frame = { index, x, top, height, width, end };
        blueprint.current = frame;
        setPreview({ index, announced, frame });
      }
      function start() {
        if (rotating) return;
        rotating = true;
        close(true);
        setPreview(null);
        setBusy(true);
      }
      function stop() {
        rotating = false;
        wheel = false;
        setBusy(false);
        cursorFrame();
      }
      function select(index: number, target = closestAngle(index, motionState.angle)) {
        window.clearTimeout(wheelTimer);
        wheel = false;
        tween?.kill();
        const id = ++token;
        start();
        // The rail and ring receive the same destination during this interaction,
        // not at the end of the tween. A new request replaces both animations.
        selection.current = index;
        const publish = () => {
          if (id !== token) return;
          // Reset by whole revolutions after settling, without a visual seam.
          motionState.angle = -index * step;
          renderAngle();
          stop();
        };
        if (reduce || Math.abs(target - motionState.angle) < .1) {
          commit.current(index);
          publish();
          return;
        }
        const travel = gsap.timeline({ paused: true, onComplete: publish });
        commit.current(index, travel);
        travel.to(motionState, {
          angle: target, duration: gsap.utils.clamp(.44, .76, .38 + Math.abs(target - motionState.angle) * .0025),
          ease: "power3.out", onUpdate: renderAngle,
        }, 0);
        tween = travel.play();
      }

      function snap(velocity = 0) {
        const projected = motionState.angle + gsap.utils.clamp(-42, 42, velocity * .12);
        const slot = Math.round(projected / step);
        select(wrap(-slot), slot * step);
      }
      function onWheel(event: WheelEvent) {
        if (event.ctrlKey || event.metaKey || directionLock) return;
        const raw = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
        if (Math.abs(raw) <= (event.shiftKey ? 0 : Math.abs(event.deltaY) * 1.18)) return;
        if (!event.cancelable) return;
        event.preventDefault();
        if (!wheel) {
          tween?.kill(); token++;
          commit.current(selection.current);
          start(); wheel = true;
          gestureAngle = motionState.angle;
        }
        const delta = raw * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? area.clientWidth : 1);
        const turn = (wheelAngle -= gsap.utils.clamp(-42, 42, delta * anglePerPixel));
        motionState.angle = gsap.utils.clamp(gestureAngle - 126, gestureAngle + 126, turn);
        renderAngle();
        window.clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => {
          snap();
          wheelAngle = 0;
        }, 115);
      }
      let wheelAngle = 0;
      function horizontalWheel(event: WheelEvent) {
        if (!wheel) wheelAngle = motionState.angle;
        onWheel(event);
      }
      // Reduced-motion keeps all controls and changes the card only after a gesture.
      function reducedWheel(event: WheelEvent) {
        const dx = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
        if (event.ctrlKey || event.metaKey || directionLock || Math.abs(dx) <= (event.shiftKey ? 0 : Math.abs(event.deltaY) * 1.18) || !event.cancelable) return;
        event.preventDefault();
        if (!wheel) { wheelAngle = 0; start(); wheel = true; }
        wheelAngle += dx * (event.deltaMode === 1 ? 16 : 1);
        window.clearTimeout(wheelTimer);
        wheelTimer = window.setTimeout(() => select(wrap(selection.current + (Math.abs(wheelAngle) > 18 ? Math.sign(wheelAngle) : 0))), 110);
      }
      const wheelAction = reduce ? reducedWheel : horizontalWheel;
      const wheelListener = (event: WheelEvent) => {
        const hit = event.target as Node;
        if (area.contains(hit) || details.current?.contains(hit)) wheelAction(event);
      };

      const draggable = Draggable.create(proxy, {
        type: "x", trigger: [area, region.querySelector(".at-cylinder-details-box") ?? area], dragClickables: true, allowNativeTouchScrolling: true,
        allowContextMenu: true, minimumMovement: 9, cursor: "inherit", activeCursor: "inherit",
        inertia: true,
        onDragStart() {
          window.clearTimeout(wheelTimer); wheel = false;
          tween?.kill(); token++;
          commit.current(selection.current);
          directionLock = true;
          dragStart = motionState.angle;
          start();
        },
        onDrag() {
          if (reduce) return;
          motionState.angle = dragStart + (this.x - this.startX) * anglePerPixel;
          renderAngle();
        },
        // Use InertiaPlugin's tracked velocity, then put a hard limit on the throw.
        onDragEnd() {
          directionLock = false;
          ignoreClickUntil = performance.now() + 230;
          const velocity = InertiaPlugin.getVelocity(proxy, "x");
          this.tween?.kill();
          if (reduce) select(wrap(selection.current + (Math.abs(this.x - this.startX) > 24 ? Math.sign(this.startX - this.x) : 0)));
          else snap(velocity * anglePerPixel);
        },
      })[0];

      // Chrome can target a containing 3D plane for pointer events even when
      // a visible tilted face wins the document hit test at that point.
      function hitFace(x: number, y: number, hits = document.elementsFromPoint(x, y)) {
        for (const element of hits) {
          const face = element.closest<HTMLButtonElement>(".at-cylinder-face");
          if (face && ring.contains(face)) return face;
        }
      }
      function move(event: PointerEvent) {
        if (event.pointerType !== "mouse" || rotating || manual) return;
        const target = event.target as Element;
        if (details.current?.contains(target)) {
          const previous = blueprint.current;
          if (open === null && previous) show(previous.index, false);
          return;
        }
        const direct = target.closest<HTMLButtonElement>(".at-cylinder-face");
        const face = direct && ring.contains(direct) ? direct :
          area.contains(target) ? hitFace(event.clientX, event.clientY) : undefined;
        const index = face ? Number(face.dataset.index) : null;
        if (index === open) return;
        if (index === null) close();
        else show(index, false);
      }
      function leave() { if (!manual) close(); }
      function escape(event: KeyboardEvent) { if (event.key === "Escape") close(); }
      function releaseCoveredTab(event: FocusEvent) {
        if ((event.target as HTMLElement).matches(".at-domain-tabs button")) close(true);
      }
      function capture(event: MouseEvent) {
        if (directionLock || performance.now() < ignoreClickUntil) {
          event.stopImmediatePropagation(); event.preventDefault(); return;
        }
        if (!event.detail || (event.target as Element).closest(".at-cylinder-face, .at-cylinder-details")) return;
        const face = hitFace(event.clientX, event.clientY);
        if (face && ring.contains(face)) shortcuts.current.toggle(Number(face.dataset.index));
      }
      controls.current = { select };
      shortcuts.current = {
        go: offset => select(wrap(selection.current + offset)),
        toggle: index => {
          if (rotating) return;
          if (index !== selection.current) { select(index); return; }
          if (open === index && manual) close();
          else if (open === index) { manual = true; setPreview(value => value ? { ...value, announced: true } : value); }
          else show(index, true);
        },
      };
      const resize = new ResizeObserver(() => {
        anglePerPixel=step/Math.max(102,area.clientWidth*.26);
        close(true);
      });
      resize.observe(area);
      region.addEventListener("wheel", wheelListener, { passive: false });
      area.addEventListener("click", capture, true);
      if (fine) region.addEventListener("pointermove", move);
      region.addEventListener("pointerleave", leave);
      region.addEventListener("keydown", escape);
      region.addEventListener("focusin", releaseCoveredTab);
      renderAngle();
      return () => {
        window.clearTimeout(wheelTimer);
        tween?.kill();
        draggable.tween?.kill();
        draggable.kill();
        resize.disconnect();
        region.removeEventListener("wheel", wheelListener);
        area.removeEventListener("click", capture, true);
        region.removeEventListener("pointermove", move);
        region.removeEventListener("pointerleave", leave);
        region.removeEventListener("keydown", escape);
        region.removeEventListener("focusin", releaseCoveredTab);
        controls.current = null;
        close(true); stop();
      };
    });
    return () => mm.revert();
  }, { scope: stage });

  useGSAP(() => {
    const panel = details.current, frame = preview?.frame;
    if (!panel || !frame || matchMedia(motion.reduce).matches) return;
    // The panel stays at its final geometry. Only the left mask edge moves,
    // so reversing or resuming the timeline cannot shift its right edge.
    const source = spin.current?.querySelectorAll(".at-cylinder-slot")[frame.index];
    const radius = getComputedStyle(panel).borderTopRightRadius;
    const inset = (left: number) => "inset(0px 0px 0px " + left + "px round " + radius + ")";
    const startMask = inset(frame.end - frame.width), endMask = inset(0);
    const timeline = gsap.timeline({
      onUpdate: cursorFrame,
      onComplete: () => { if (drawerOpen.current) panel.dataset.settled = "true"; },
      onReverseComplete: () => {
        if (!drawerOpen.current && blueprint.current === frame) {
          blueprint.current = null;
          setPreview(null);
        }
      },
    });
    timeline
      .fromTo(panel, { clipPath: startMask }, { clipPath: endMask, duration: .43, ease: "power2.out" }, 0)
      .fromTo(panel, { opacity: 0 }, { opacity: 1, duration: .15, ease: "sine.inOut" }, 0)
      .fromTo(panel.querySelectorAll(".at-cylinder-title,.at-cylinder-description"), { opacity: 0, x: 8 },
        { opacity: 1, x: 0, stagger: .03, duration: .31, ease: "power2.out" }, .08)
      .fromTo(panel.querySelector(".at-cylinder-expanded-figure"), { opacity: 0, x: 8 },
        { opacity: 1, x: 0, duration: .3, ease: "power2.out" }, .10)
      .call(() => { if (drawerOpen.current) setAnimatedIndex(frame.index); }, [], drawingStart);
    if (source) timeline.to(source, { "--handoff": 0, duration: .15, ease: "sine.inOut" }, 0);
    drawerMotion.current = timeline;
    return () => { if (drawerMotion.current === timeline) drawerMotion.current = null; };
  }, { scope: stage, dependencies: [preview?.frame], revertOnUpdate: true });

  useGSAP(() => {
    const host = nav.current;
    if (!host) return;
    const mm = gsap.matchMedia();
    mm.add("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      // GreenSock magnetic demo pattern: measure the static target; retarget
      // transforms on a child so movement cannot change the hover hitbox.
      const listeners = new AbortController();
      for (const button of host.querySelectorAll("button")) {
        const surface = button.querySelector(".at-cylinder-control-surface");
        const arrow = surface?.querySelector("svg");
        if (!surface || !arrow) continue;
        const settings = { duration: .24, ease: motion.settle };
        const x = gsap.quickTo(surface, "x", settings), y = gsap.quickTo(surface, "y", settings);
        const arrowX = gsap.quickTo(arrow, "x", settings);
        const sign = Number(button.dataset.direction);
        const opts = { passive: true, signal: listeners.signal };
        button.addEventListener("pointermove", event => {
          if (event.pointerType !== "mouse") return;
          const r = button.getBoundingClientRect();
          x(gsap.utils.clamp(-3, 3, ((event.clientX - r.left) / r.width - .5) * 6));
          y(gsap.utils.clamp(-2, 2, ((event.clientY - r.top) / r.height - .5) * 4));
          arrowX(sign * 3);
        }, opts);
        button.addEventListener("pointerleave", () => { x(0); y(0); arrowX(0); }, opts);

      }
      return () => listeners.abort();
    });
    return () => mm.revert();
  }, { scope: nav });
  const { contextSafe } = useGSAP({ scope: nav });
  const pressArrow = contextSafe((surface: Element | null) => {
    if (surface && !matchMedia(motion.reduce).matches) {
      gsap.fromTo(surface, { scaleX: 1, scaleY: 1 }, {
        scaleX: .94, scaleY: .94, duration: .085, ease: "power2.out",
        repeat: 1, yoyo: true, overwrite: "auto",
      });
    }
  });

  const frame = preview?.frame;
  return <div id="domain-panel" role="tabpanel" className="at-cylinder" aria-labelledby={"domain-tab-" + active}>
    <div ref={stage} className="at-cylinder-stage" data-expanded={preview?.index} data-moving={busy || undefined}
      aria-label="Domain carousel" aria-roledescription="carousel" role="group">
      <div className="at-cylinder-shadow" aria-hidden="true" />
      <div className="at-cylinder-presentation"><div className="at-cylinder-camera"><div className="at-cylinder-spin" ref={spin}>
        {domainCards.map((item, index) => <div key={item.name} className="at-cylinder-slot" data-preview={preview?.index === index || undefined}
          style={{ "--slot-angle": index * step + "deg" } as CSSProperties}>
          <CurvedSkin index={index} />
          <button type="button" className="at-cylinder-face" data-index={index} data-front={index === active || undefined}
            data-at-cursor-surface={item.dark ? "dark" : "light"} tabIndex={index === active ? 0 : -1}
            aria-hidden={index !== active} aria-label={index === active
              ? (preview?.index === index ? "Hide details: " : "Show details: ") + item.name : item.name}
            aria-expanded={index === active ? preview?.index === index : undefined}
            aria-controls={index === active ? "domain-card-description" : undefined}
            onClick={() => shortcuts.current.toggle(index)}>

            <DomainArt index={index} />
            {index === active && <span className="at-cylinder-plus" aria-hidden="true">{preview?.index === index ? <Minus size={16} /> : <Plus size={16} />}</span>}
          </button>
        </div>)}
      </div></div></div>
    </div>
    <div id="domain-card-description" className="at-cylinder-details-box" aria-live="polite">
        {preview && frame && <div ref={details} className="at-cylinder-details" key={preview.index}
          data-at-cursor-surface={domainCards[preview.index].dark ? "dark" : "light"} aria-hidden={!preview.announced}
          style={{ left: frame.x - frame.end, top: frame.top, height: frame.height, width: frame.end }}
          onClick={() => shortcuts.current.toggle(preview.index)}>
          <div className="at-cylinder-expanded-figure" aria-hidden="true">
            <DomainIllustration index={preview.index} ready={animatedIndex === preview.index} />
          </div>
          <div className="at-cylinder-expanded-copy">
            <p className="at-cylinder-title">{domainCards[preview.index].name}</p>
            <p className="at-cylinder-description">{domainCards[preview.index].description}</p>
          </div>
        </div>}
    </div>
    <div ref={nav} className="at-cylinder-controls" role="group" aria-label="Carousel controls">
      {([-1, 1] as const).map(direction => {
        const Arrow = direction < 0 ? ArrowLeft : ArrowRight;
        return <button key={direction} type="button" data-direction={direction}
          onClick={event => {
            pressArrow(event.currentTarget.firstElementChild);
            shortcuts.current.go(direction);
          }} aria-label={direction < 0 ? "Previous domain" : "Next domain"}>
          <span className="at-cylinder-control-surface"><Arrow size={18} aria-hidden="true" /></span>
        </button>;
      })}
    </div>
    <span className="at-cylinder-live" aria-live="polite">{domainCards[active].name}</span>
  </div>;
}
