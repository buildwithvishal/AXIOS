"use client";

import { useEffect } from "react";
import MouseFollower from "mouse-follower";
import "mouse-follower/dist/mouse-follower.min.css";
import { gsap } from "./motion";
import { createHeadingHitbox } from "./HeadingHitbox";

const motionQuery = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const native = 'input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="slider"],[data-native-cursor],audio,video,iframe,dialog:not(.at-photo-dialog),[draggable="true"],[inert],:disabled,[aria-disabled="true"]';
const controls = 'a[href],button,summary,[role="button"],[role="tab"],[role="link"],[role="menuitem"]';
// Semantic headings work through SplitText spans; opt in display titles like the footer wordmark.
const headings = 'h1,h2,h3,h4,h5,h6,[role="heading"],[data-at-cursor-heading]';
const selectable = headings + ",p,li,pre,code,[data-selectable]";
const galleryDialog = ".at-photo-dialog[open]";

type Point = { x: number; y: number };

/** Cuberto 1.2.1 skips rendering if either velocity axis is zero. Keep its
 * renderer and physics, but let pure horizontal/vertical movement render too. */
class AxisSafeFollower extends MouseFollower {
  private lastFrame?: { x: number; y: number; vx: number; vy: number; skew: number };

  override render(force = false) {
    const { x, y } = this.pos;
    const { x: vx, y: vy } = this.vel;
    const old = this.lastFrame;
    if (force || !old || x !== old.x || y !== old.y || vx !== old.vx || vy !== old.vy || this.skewing !== old.skew) {
      this.lastFrame = { x, y, vx, vy, skew: this.skewing };
      super.render(true);
    } else {
      // Let the original renderer release will-change while completely idle.
      if (vx === 0 || vy === 0) super.render();
    }
  }

  at(point: Point) {
    gsap.killTweensOf(this.pos);
    Object.assign(this.pos, point);
    Object.assign(this.vel, { x: 0, y: 0 });
    this.render(true);
  }

  updateAt(point: Point) {
    // Reuse the bound Cuberto move handler when an AXIOS stick target changes.
    const { mousemove } = this.event as { mousemove: (event: MouseEvent) => void };
    mousemove(new MouseEvent("mousemove", { clientX: point.x, clientY: point.y }));
  }

  dispose() {
    gsap.killTweensOf(this.pos);
    gsap.killTweensOf(this);
    clearTimeout(this.visibleInt);
    this.destroy();
  }
}

export function CubertoCursor() {
  useEffect(() => {
    const root = document.documentElement;
    const media = matchMedia(motionQuery);
    let teardown: (() => void) | undefined;

    const enable = () => {
      teardown?.();
      teardown = undefined;
      if (!media.matches) return;

      MouseFollower.registerGSAP(gsap);
      const cursor = new AxisSafeFollower({
        container: document.body,
        eventsTarget: root,
        visible: false, // Suppress the OS cursor only after a genuine mouse hit.
        hideOnLeave: false,
        stateDetection: {},
        dataAttr: null, // Resolve against the actual hit-test on every scroll update.
        speed: 0.31,
        ease: "power3.out",
        skewing: 0.72,
        skewingDelta: 0.0025,
        skewingDeltaMax: 0.19,
        stickDelta: 0.76,
        showTimeout: 0,
        hideTimeout: 0,
      });
      const element = cursor.el;
      if (!(element instanceof HTMLElement)) {
        cursor.dispose();
        return;
      }
      element.classList.add("at-cuberto-cursor");
      element.setAttribute("aria-hidden", "true");

      const headingHitbox = createHeadingHitbox(document.body, headings);
      const controller = new AbortController();
      const event = { passive: true, signal: controller.signal };
      let point: Point | null = null;
      let pointerHit: Element | null = null;
      let visible = false;
      let selecting = false, dragging = false;
      let selectionStart: Point | null = null;
      let frame = 0, activationFrame = 0;
      let needsScrollSync = false;
      let magnet: HTMLElement | null = null;
      const setPointer = (hovered: boolean) => {
        if (element.classList.contains("-pointer") === hovered) return;
        cursor.toggleState("-pointer", hovered);
        // Keep the same restrained hover skew without creating an icon.
        if (hovered) cursor.setSkewing(0.18);
        else cursor.removeSkewing();
      };
      const hide = () => {
        cancelAnimationFrame(activationFrame);
        activationFrame = 0;
        root.removeAttribute("data-at-cuberto");
        if (visible) cursor.hide();
        visible = false;
        magnet = null;
        cursor.removeStick();
        setPointer(false);
        cursor.removeState("-active -inverse-ink -light -compact");
      };
      const forget = () => {
        point = null;
        pointerHit = null;
        selecting = false;
        selectionStart = null;
        needsScrollSync = false;
        hide();
      };
      const sync = () => {
        frame = 0;
        const scrolled = needsScrollSync;
        needsScrollSync = false;
        if (!point) return;
        const { x, y } = point;
        const sampled=pointerHit;
        pointerHit=null;
        // A normal mouse move already supplies Chrome's hit. Re-read only
        // after scroll/layout motion or a captured event without a real hit.
        const hit = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight
          ? !scrolled && sampled?.isConnected ? sampled :
            x < root.clientWidth ? document.elementFromPoint(x,y) : null
          : null;
        const modal = hit?.closest<HTMLDialogElement>(galleryDialog);
        if (selecting || dragging || !hit || (!modal && !hit.closest(".at-site")) || hit.closest(native)) {
          hide();
          return;
        }

        // A native gallery dialog lives in the top layer. Move the same fixed
        // overlay into it while active, rather than creating a second cursor.
        const mount = modal ?? document.body;
        if (element.parentElement !== mount) mount.append(element);

        const compact = !!hit.closest("[data-at-cursor-compact]");
        const control = compact ? null : hit.closest<HTMLElement>(controls);
        cursor.toggleState("-compact", compact);
        const heading = !compact && !control ? hit.closest<HTMLElement>(headings) : null;
        const inverted = heading ? headingHitbox.hits(heading, point) : false;
        setPointer(!!control);
        cursor.toggleState("-inverse-ink", inverted);
        const surface = hit.closest<HTMLElement>("[data-at-cursor-surface]")?.dataset.atCursorSurface;
        const light = surface === "dark" || (surface !== "light" &&
          (!!hit.closest(".at-footer,.at-button-primary") || !!control?.querySelector(".at-button-primary")));
        cursor.toggleState("-light", light);

        const nextMagnet = scrolled ? null : control?.closest<HTMLElement>("[data-at-magnet]") ?? null;
        if (nextMagnet !== magnet) {
          const wasStuck = magnet !== null;
          magnet = nextMagnet;
          if (magnet) cursor.setStick(magnet);
          else {
            cursor.removeStick();
            // A stationary pointer must not travel with a scrolling CTA.
            if (scrolled && wasStuck) cursor.at(point);
          }
          if (visible && !scrolled) cursor.updateAt(point);
        }
        if (!visible) {
          cursor.at(point);
          cursor.show();
          root.setAttribute("data-at-cuberto", "");
          visible = true;
          // show() completes asynchronously. Give an initial magnetic hit
          // the same Cuberto tween as a subsequent move once it is visible.
          if (magnet) activationFrame = requestAnimationFrame(() => {
            activationFrame = 0;
            if (visible && magnet && point) cursor.updateAt(point);
          });
        }
      };
      const queue = (scrolled = false) => {
        if (!point) return;
        needsScrollSync ||= scrolled;
        if (!frame) frame = requestAnimationFrame(sync);
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") {
          forget();
          return;
        }
        if (dragging) return;
        point = { x: e.clientX, y: e.clientY };
        pointerHit = e.target instanceof Element && !e.target.hasPointerCapture(e.pointerId) ? e.target : null;
        if (selectionStart && e.buttons === 1 &&
            Math.hypot(point.x - selectionStart.x, point.y - selectionStart.y) > 3) selecting = true;
        queue();
      };
      const press = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") {
          forget();
          return;
        }
        if (e.button === 0 && e.target instanceof Element &&
            !e.target.closest(controls) && e.target.closest(selectable)) {
          selectionStart = { x: e.clientX, y: e.clientY };
        }
      };
      const release = () => {
        selectionStart = null;
        selecting = false;
        cursor.removeState("-active");
        queue();
      };
      const selection = () => {
        if (selectionStart && window.getSelection()?.isCollapsed === false) {
          selecting = true;
          queue();
        }
      };
      const startDrag = () => { dragging = true; forget(); };
      const endDrag = () => { dragging = false; };
      const scroll = () => queue(true);
      const keyboard = (e: KeyboardEvent) => {
        if (e.key === "Tab" || e.key === "Escape") forget();
      };

      window.addEventListener("pointermove", move, event);
      window.addEventListener("pointerdown", press, { ...event, capture: true });
      window.addEventListener("pointerup", release, event);
      window.addEventListener("pointercancel", forget, event);
      root.addEventListener("pointerleave", forget, event);
      window.addEventListener("blur", () => { dragging = false; forget(); }, event);
      window.addEventListener("dragstart", startDrag, event);
      window.addEventListener("dragend", endDrag, event);
      window.addEventListener("drop", endDrag, event);
      window.addEventListener("scroll", scroll, event);
      window.addEventListener("axios-scroll-frame", scroll, event);
      window.addEventListener("axios-cursor-frame", scroll, event);
      window.addEventListener("resize", scroll, event);
      window.addEventListener("keydown", keyboard, event);
      document.addEventListener("selectionchange", selection, event);
      document.addEventListener("focusin", () => queue(true), event);

      teardown = () => {
        controller.abort();
        headingHitbox.dispose();
        cancelAnimationFrame(frame);
        forget();
        if (element.parentElement !== document.body) document.body.append(element);
        cursor.dispose();
      };
    };

    media.addEventListener("change", enable);
    enable();
    return () => {
      media.removeEventListener("change", enable);
      teardown?.();
    };
  }, []);
  return null;
}
