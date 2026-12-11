# AXIOS editorial site

Run npm run dev from this folder to review the site locally. The page is assembled in src/components/atlas/AtlasHome.tsx; src/app/atlas.css contains the live palette, scale, and layout. The previous implementation remains in its original files for comparison and is not imported by the current home route.

## Publish content
- Technical domains and any additional verified milestones are read from src/data/siteContent.ts. The founding date is defined in src/components/atlas/content.ts.
- Add approved events, people, partners and photos to the typed arrays in src/components/atlas/content.ts. Each record has a stable ID. Include a useful alt description for every published image; use an empty alt only for an explicitly decorative image.
- Put approved local media in public/ and use URL paths like /events/approved-file.webp. Set the right role group for team members. Add approved contact URLs in contactChannels in siteContent.ts. No contact forms, placeholder handles, inferred people or generated club photographs are used.
- Native scroll snap enables swipe and optional keyboard navigation for multiple real events. The photo viewer uses a native modal, which supports Escape and returns focus to the tile. Empty publication states hide inactive controls.

## Design and motion
- Geometric Geist is the readable base; Newsreader italic is reserved for expressive editorial phrases. Both are OFL font families, served via Next.js font handling. Palette variables, content width and basic type rules are at the top of atlas.css.
- Hero.tsx contains the original foreground/middle-ground/background SVG scene and coordinates the navbar, scene, line masks and CTAs on one GSAP timeline. Pointer depth is fine-pointer only. ScrollTrigger moves the artwork into About without pinning or replacing native scrolling. The original club PNG is unchanged and remains in the navbar.
- Story.tsx uses one selected SplitText reveal and one SVG journey-path scrub. Domains.tsx owns the keyboard selection, GSAP Flip marker and panel transition. Archive.tsx uses a short team transition; archive controls react immediately. Shared timing and reduced-motion queries live in motion.ts.
- Do not add WebGL just to reproduce the SVG. The browser renders a static SVG on touch or reduced motion and there is no continuous render loop. No additional npm packages were installed for this redesign.

## References
- Original Kage: https://github.com/MengTo/kage/blob/main/index.html. Studied perspective-camera poses, distance fog, chapter framing and the handoff between depth planes. The artwork and motion are original to AXIOS; no Kage code, temple or assets were copied.
- ThreeUI Community catalog and repository: https://threeui.com/browse?sort=recent and https://github.com/MengTo/threeui. Kage's chapter pacing and Vanta Rift's content-switching pattern informed the hero-to-About transition and Domains explorer. Animated Top Dock, Launch Button, Typography Vortex, Editorial Intro and Skeuomorphic Toggle were considered as interaction references, not installed components. No new third-party component source or imagery was copied.
- GSAP guidance: https://gsap.com/docs/v3/Plugins/ScrollTrigger/ , https://gsap.com/docs/v3/Plugins/SplitText/ , https://gsap.com/docs/v3/Plugins/Flip/ and https://gsap.com/docs/v3/Plugins/Draggable/ . Native event scrolling was chosen over Draggable to preserve touch and keyboard defaults.
- The installed Taste Skill guided the light-first system, visible content at rest, restrained motion, responsive spacing and real-browser checks. Its product-template assumptions do not replace the AXIOS brief or the approval requirement for club content.
