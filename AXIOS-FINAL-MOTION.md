# AXIOS — Layered scrolling, entrance, cursor and typography

## Reference review

- Physically scrolled [GSAP Scroll](https://gsap.com/scroll/) from top to bottom in Chrome (0 → 15,130 px in the browser run), the three requested CodePen previews in both directions, and [GSAP Text](https://gsap.com/text/). Read the actual scripts in all three Pens, not just their descriptions.
- [gOMwveK](https://codepen.io/GreenSock/pen/gOMwveK) measures each panel and recalculates cumulative geometry at refresh time. [BaowPwo](https://codepen.io/GreenSock/pen/BaowPwo) and [jOzqadN](https://codepen.io/GreenSock/pen/jOzqadN) demonstrate stacking and scroll-scrubbed panel movement. The AXIOS adaptation **does not** make all panels fixed, set an artificial body height, snap, or block native scrolling.
- Reviewed the earlier local 15-second reference: readable text, distinct layers, and interaction inside each scene rather than animation on all text all the time. Around 2.25–3.75 s the example moves from hero into a split SDK scene; around 3.75–6.75 s smaller detail moves while the heading holds; around 10.5–12 s a more pronounced chapter change occurs. Its fixed navigation and readable pacing mattered here. It was not copied or embedded; a complete time breakdown is in `AXIOS-ADVANCED-SCROLL.md`.
- Opened [Kage](https://threeui.com/landing-pages/kage-landing-page) and observed the loader, title and overall layered presentation. AXIOS borrows only the depth and reveal order, not the loader, theme, WebGL scene or code. The [Target Cursor](https://reactbits.dev/animations/target-cursor) preview/documentation loaded in Chrome; the Variable Proximity page displayed its Advent overlay in the research browser, so the animation was verified from the actual TS/TW source and on the AXIOS page. [Splash Cursor](https://reactbits.dev/animations/splash-cursor) was not integrated, to avoid adding a second liquid/GPU system.

## Layers: actual implementation and test evidence

`src/components/atlas/LayeredSections.ts` → `installLayeredSections` adapts per-panel height measurement and refresh from **gOMwveK**; held outgoing panels and independently animated child timelines use the logic from **BaowPwo/jOzqadN**. Every consecutive section on desktop gets a short ScrollTrigger pin without pin spacing. The incoming panel keeps its native flow position and higher paint order. Its edge shadow follows the scrub, while the outgoing foreground recedes. No extra whitespace or blank scroll runway is inserted. Short chapters get short handoffs.

To include both partner sections without nesting pins, `src/components/atlas/AtlasHome.tsx` makes Collaborations and Sponsors siblings but retains their shared visual section styling. `src/app/atlas.css` preserves the same row/table rhythm and ice-blue palettes. `src/components/atlas/SmoothScene.tsx` keeps one ScrollSmoother instance, refreshes on font/layout changes, adjusts anchors via natural pin spacers, and cleans up media-query effects. `src/components/atlas/Navbar.tsx` now reads the natural section position for scroll highlighting; its bubble animation, markup and styling are otherwise unchanged.

Measured using a 1240 × 780 Chrome viewport. For each row I observed the outgoing panel holding, the next panel painted on top, and upward scroll reversing their overlap. Values are browser samples, not hardcoded heights.

| Boundary | Approximate desktop scrub range | Visible overlap at midpoint |
| --- | ---: | ---: |
| Home → About | 281 px | 90 px |
| About → Domains | 187 px | 101 px |
| Domains → Journey | 187 px | 101 px |
| Journey → Events | 173 px | 93 px |
| Events → Team | 187 px | 101 px |
| Team → Collaborations | 165 px | 89 px |
| Collaborations → Sponsors | 100 px | 54 px |
| Sponsors → Gallery | 66 px | 36 px |
| Gallery → Contact | 138 px | 75 px |
| Contact → Footer | 64 px | 35 px |

Phone/tablet/coarse-pointer layouts keep natural flow with a small foreground/edge treatment and no pins. Reduced motion removes all pin wrappers and layered transforms.

## Entrance, pointer and type

| Effect | Original source and logic adapted | Implementation |
| --- | --- | --- |
| Cinematic entrance | [GSAP Masked Lines LEYqezo](https://codepen.io/GreenSock/pen/LEYqezo), [SplitText masks](https://gsap.com/docs/v3/Plugins/SplitText/masks/) and Kage's depth order. Masked line travel, staggered assembly, and overlapping timeline tracks. | `src/components/atlas/Hero.tsx`: navbar settles, existing headline word groups assemble behind their masks, the same official mark emerges from reduced scale and depth, then SplitText supporting lines and CTA buttons follow. The timeline is approximately 1.26 s. A ref prevents replay; deep links and scroll or keyboard input do not wait on the entrance. No splash. |
| Target Cursor | React Bits [TargetCursor TS/TW source](https://github.com/DavidHDev/react-bits/blob/main/src/ts-tailwind/Animations/TargetCursor/TargetCursor.tsx): target bounds, four corners, radius matching, and pointer lean. [GSAP quickTo](https://gsap.com/docs/v3/GSAP/gsap.quickTo%28%29/) retargets the corner positions. | `src/components/atlas/PointerInteractions.tsx` → `TargetCursor`. Four subtle brackets lock onto selected CTAs, domain tabs or closing links. No idle spinner, cursor replacement, pointer trap or overlay in the navbar. Device cursor and keyboard focus remain native. |
| Variable Proximity | React Bits [VariableProximity TS/TW source](https://github.com/DavidHDev/react-bits/blob/main/src/ts-tailwind/TextAnimations/VariableProximity/VariableProximity.tsx): distance to glyph centre, normalized Gaussian falloff and interpolation of actual font axes. | `PointerInteractions.tsx` → `ProximityWord`, `bindVariableProximity`. Each Hero glyph keeps its own fixed layout slot. Pointer input varies **only the supported Space Grotesk wght axis**, from 620 to 700, with subtle vertical lift. No opsz claim, no third font, no idle wave. Measured weights across adjacent live glyphs: 700, 679.1, 651.4, 628.3, 620, 620. |
| Typography | Actual [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk), [Manrope](https://fonts.google.com/specimen/Manrope), and [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) rendered in Chrome at identical sizes. At 44 px/700, the specimen text measured 292.6, 297.7 and 300.9 px wide, respectively. | `src/app/layout.tsx` loads **Space Grotesk for display** and **Manrope for reading/navigation** with `next/font`; `atlas.css` loosens previously tight tracking and retains small-screen widths. Space Grotesk's headline sits cleanly in the existing layout; Manrope's body shapes are less editorial and easier to scan. Plus Jakarta Sans was compared but not added. |

React Bits is adapted under its [MIT + Commons Clause licence](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md). The full upstream notice is retained in `licenses/react-bits.md`. The project's component registry setup was not needed: the relevant typed implementations were manually adapted into the app, without installing packages or replacing the existing design system. The upstream component itself is not being repackaged for resale/distribution. The GSAP Pens were consulted as public reusable demo implementations, not as sources of copied design assets.

## Files

`src/components/atlas/{LayeredSections.ts,PointerInteractions.tsx,SmoothScene.tsx,Hero.tsx,AtlasHome.tsx,Navbar.tsx,ScrollChapters.ts}`, `src/app/{atlas.css,layout.tsx}`, the React Bits licence above, and this report. AXIOS visual assets and verified club content are not changed. No fabricated data, new packages, commit, push, deployment or recurring task.



## Final browser results

- Installed Taste Skill was explicitly read and used for font comparison, restrained motion, responsive inspection, and its actual 1440 / 390 Chrome consistency run. The automated gate completed with **67 findings marked FAIL and 16 warnings**. It did not pass: examples include the rule preferring full-screen tiles, contrasts detected while intentional text masks are mid-reveal, and a focus snapshot heuristic. Because this was not a site redesign, the existing short sections were not padded out to satisfy that rule. I manually inspected the crops and rendered intermediate states, refined title collisions and active/focus handling, and retested true interactions. The gate count above is from before the final small Contact/focus refinements; no automated pass is claimed.
- Actual Chrome overlap tests sampled beginning, intermediate, late and reverse states for all ten boundaries: held outgoing positions, incoming paint verified by hit testing, and reverse restoration. 11 panels, 10 independent pin wrappers, zero nested stacks. Live reduced-motion toggling removed every wrapper; enabling it again restored exactly ten without duplicate pins or a changed page height.
- Final fresh entrance had a measured glass reveal from opacity 0.06 to above 0.99 in about **0.996 s** of rendered motion, with its 1.26 s timeline; the user can use navigation immediately. Back to Home did not replay it. Cursor reticle locked to the real CTA and released outside targets; native cursor and pointer events remained intact.
- Checked responsive widths 320, 390, 768, 1024, 1240, 1440, 1920 px across the browser passes; the targeted retest at 1024 showed 10 pins and no overflow. Native touch swipe worked at 390. Actual Tab navigation kept all 24 tested targets visible on desktop and after the mobile focus correction. Deep Events links landed successfully. Contact, whose short final chapter naturally clamps to the bottom, kept its active navbar indication. Fast down/up wheel passes reached Footer and returned Home. Tests used rendered Windows Chrome with viewport/touch emulation rather than a physical iPhone or Safari.
- Production build and targeted ESLint passed, browser console reported no application errors in the final targeted run, and the original logo checksum was unchanged.

