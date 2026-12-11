# AXIOS motion engineering / implementation evidence

This pass continues the light ice-blue AXIOS homepage in `src/components/atlas`. Review with `npm run dev`. The published content still comes from `src/data/siteContent.ts` and `src/components/atlas/content.ts`. No club facts or media were invented; no packages were added.

## Audit before any edits

- The live route `src/app/page.tsx` rendered `AtlasHome`. `atlas/motion.ts` registered ScrollTrigger, Flip, SplitText and @gsap/react's useGSAP. There was **no ScrollSmoother instance or wrapper**. The presence of additional plugins in node_modules did not mean they were used.
- `atlas/Hero.tsx` used inline SVG, not Three.js or the older ThreeUI shader. Its timeline animated header position, clipped words and supporting content; its two ScrollTrigger tweens really scrubbed the Hero artwork/copy. Its `quickTo` handlers only moved SVG groups a short distance.
- `atlas/Story.tsx`: `About` used SplitText when the heading entered the viewport with a basic diagram translation; `Journey` already scrubbed the SVG dash offset. `atlas/Domains.tsx` used Flip for a marker and basic panel opacity/translation. `atlas/Archive.tsx` used GSAP for a short team panel reveal; neither hover previews nor a scrubbed gallery existed. `atlas/Navbar.tsx` tracked scroll and used CSS navigation states, without GSAP.
- The inactive `src/components/sections/Hero.tsx` also registered ScrollTrigger and useGSAP; the actual ThreeUI Elements — Water shader and MIT notice were under `src/components/sections/hero-water/`. It was present in the checkout but not imported into the live route. Its existing source has not been changed.
- The previous pass read and applied Taste Skill 2.5.1 and attempted its checker; it did not obtain an automated verdict. This pass explicitly re-read `.agents/skills/design-taste-frontend/SKILL.md` and used the live browser checker again.

## Reference-source provenance

All six linked individual Pens had public full-page source; the editor/raw endpoints returned 403, but the equivalent public full-page HTML contained the JavaScript. The previews were also opened in Chrome inside their embedded frames. The collection URL hit a browser challenge; I used the individual ScrollSmoother demo and official docs instead. CodePen says public Pens use MIT for the code; this is not a blanket license for demo assets ([CodePen licensing](https://blog.codepen.io/docs/pens/licensing/)). ThreeUI Community was reviewed as a reference. This pass adapts the observed techniques in original AXIOS components; it does not ship complete third-party demos, images, music, logos or the Kage temple.

## Interaction evidence map

Paths below are relative to `src/components/atlas/`.

| Interaction | Original reference | AXIOS implementation | Runtime behavior / scope |
| --- | --- | --- | --- |
| Connected scrolling | [ScrollSmoother + Three.js](https://codepen.io/cmalven/pen/PoEJvjE), [official ScrollSmoother](https://gsap.com/docs/v3/Plugins/ScrollSmoother/), [showcase collection](https://codepen.io/collection/BNMEYN) | `SmoothScene.tsx` → `SmoothScene`; `AtlasHome.tsx` | One real ScrollSmoother instance on desktop only; fixed header, skip link and modal are outside the transformed content. Native wheel/screen scroll, no normalized wheel or pinned chapter; native touch/reduced motion. Hash links jump immediately and can receive keyboard focus. |
| Hero | [Kage source](https://github.com/MengTo/kage/blob/main/index.html), [Three.js demo](https://codepen.io/cmalven/pen/PoEJvjE) | `LogoGlass.tsx` → `mount` and `draw`; `Hero.tsx` → `Hero` | New original, demand-rendered WebGL material, perspective projection, rim/specular response and ground reflection over a light scene; GSAP quickTo connects cursor to view and lighting, timeline handles entrance. The transparent texture isolates the mark from the original PNG; the complete official lockup remains unmodified in navbar. A textured surface, not a 3D model or full refraction simulation. Static mark on mobile, reduced motion or if WebGL fails. |
| Hero–About handoff | [On-Scroll Gooey Overlay](https://codepen.io/ksenia-k/pen/NWmMxLg) | `Hero.tsx` → `exit` timeline and `#at-liquid-edge`; `src/app/atlas.css` | Original SVG soft-body seam: the reference's scroll-to-shape mapping is recreated with blurred/thresholded ellipses. The same ScrollTrigger progress moves the emblem and atmospheric layer and blends into About and Domains. One seam, not the upstream full-viewport shader. |
| Navbar | [GSAP Demo Hub / UI](https://demos.gsap.com/) | `Navbar.tsx` → `place`, open-menu timeline | Glass indicator follows hover, then returns to the current section. The mobile menu opens with clipped choreography, keeps native links and closes on Escape. |
| Magnetic CTAs | [Magnetic Button](https://demos.gsap.com/demo/magnetic-button-overwrite-modes/) | `motion.ts` → `bindMagnet`; `Hero.tsx` | Adapted source technique: map pointer coordinates from a fixed hit area to small X/Y displacement; retarget the same two tweens using quickTo. Text/button skin follow, not the link hit area; no perpetual wiggle. |
| Domain selection | [MacOS Dock Effect](https://demos.gsap.com/demo/macos-dock-effect/), [Vanta Rift](https://threeui.com/landing-pages/vanta-rift-landing-page) | `Domains.tsx` → `advance`, `select`, `keys` | Recreated distance-based falloff across adjacent labels with quickTo. Flip moves the current rail marker; panel content uses a short masked timeline-style stagger. Mouse proximity is optional: all six domains remain accessible via touch and Arrow/Home/End. |
| Journey | [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) | `Story.tsx` → `Journey` | Scrubbed normalized SVG dash offset, equivalent to a DrawSVG stroke reveal; DrawSVG is not imported, and the timeline has no artificial scroll spacer. Only verified AXIOS founding information is displayed. |
| Event and team previews | [Cursor-Tracking Image Preview](https://demos.gsap.com/demo/cursor-tracking-image-preview/) | `PointerPreview.tsx` → `align`, `reset`; `Archive.tsx` → `Events`, `Team` | Adapted quickTo X/Y following and target changes. Preview is decorative, follows only hovered media, never replaces the cursor, and hides on leave/scroll. No preview can be seen on the live archive until genuine artwork/portraits are added. |
| Gallery | [Scrubbed Bento Gallery](https://demos.gsap.com/demo/scrubbed-bento-gallery/) | `Archive.tsx` → `Gallery` (Flip setup, dialog) | Adapted capture–change-layout–Flip.to choreography, scrubbed with ScrollTrigger. No pin, static final layout on touch/reduced motion, modal outside smooth content. Requires at least three photos; the live empty state does not demonstrate this effect. |
| Footer | [GSAP Demo Hub / UI](https://demos.gsap.com/) | `src/app/atlas.css` → `.at-footer a` | Native navigation with visual hover/focus cues; intentionally no GSAP plugin or scroll trigger. |

The typography now uses one family (Geist), with scale and weight doing the work instead of repeated italic emphasis. Removed decorative counters, corner annotations, and fake archive styling; kept the real club, campus and founding year. The shared motion constants and media queries live in `motion.ts`. No continuous Hero render loop. The logo canvas redraws only when input/scroll or its size changes and skips off-screen/hidden frames.



## Browser verification

- Chrome checks used a software WebGL renderer. Desk-size and emulated tablet/phone checks covered 320, 390, 768, 1024, 1440 and 1920 px. No horizontal overflow was observed in those checks, and initial-load CLS stayed below 0.01. This is not a hardware-GPU or Safari benchmark.
- Browser input was dispatched to real rendered targets: pointer across the logo, hover/reset/click on the CTA, wheel down and up the page, mobile menu open/close and navigation, keyboard domain selection and reduced motion. The Hero also rendered a static mark with touch or reduced motion.
- Gallery and media previews were exercised in a separate, disposable production build using only a repeated copy of the existing AXIOS mark as a QA fixture. Event and team previews tracked input and hid on pointer leave; touch did not enable either. Gallery positions changed during scrub; the modal opened outside smooth-content and Escape restored focus. No fixture content was written into the AXIOS site. Real media art direction still needs to be reviewed when it is supplied.
- Taste Skill's consistency runner generated desktop crops, then hit the time limit before a final verdict. Its crops flagged areas such as text cut checks, section rhythm and unavailable visuals in empty archive sections. The layout was separately inspected and refined in Chrome; this is not a claim that the full Taste gate passed.
- The walkthrough is a short Chrome interaction capture with a dot indicating the pointer. It demonstrates sampled interactions, not a full-page timing/performance benchmark.

## Files from this pass

- Updated: `src/app/layout.tsx`, `src/app/atlas.css`, `src/components/atlas/{AtlasHome,Hero,Navbar,Domains,Story,Archive}.tsx` and `src/components/atlas/motion.ts`.
- Added: `src/components/atlas/{SmoothScene,LogoGlass,PointerPreview}.tsx`, `public/axios-mark-glass.png`, and this report.
- Existing package manifests and earlier uncommitted edits were left intact. The original `public/axios-logo.png` hash was verified unchanged. Nothing was committed, pushed, deployed or scheduled.


 
### Final targeted regression results
 
Production build and targeted ESLint both passed. The Explore CTA aligned Domains at 96 px and activated its navbar glass indicator; loading a fresh URL with #events aligned Events at the same offset. Chrome measured the hovered domain label at approximately 1.08× while its neighbors were about 1.02×, confirming distance-based falloff. Clicking a domain and switching with ArrowRight selected the expected panel. Hero scrubbing changed the seam radius from 510 to about 469 and moved the mark about 33 px at 430 px scroll. The browser reported no uncaught exceptions or console errors in the final targeted check.
