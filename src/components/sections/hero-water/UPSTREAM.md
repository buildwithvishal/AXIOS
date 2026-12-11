# ThreeUI Elements — Water

Upstream: https://github.com/MengTo/threeui/tree/68802d5428071ada5c20db8094b1649e6bb770ed

- Community variant: elemental-water
- Upstream source: src/shaders/elements/sources/elemental-marks.html (VERT, FRAG_SIM, FRAG_WATER). The Community wrapper is src/shaders/elements/ElementsBackground.tsx.
- MIT; the upstream licence is included here. No upstream logo, font, texture, iframe wrapper, particle pass, demo chrome, or other element variants are included.
- shaders.ts retains the original full-screen triangle and the original wave-simulation GLSL. Its Water composite retains ThreeUI's aspect-correct lookup, neighbour gradient, surface normals, refraction and specular model, adapted for the existing full-colour AXIOS PNG in place of the upstream monochrome signed-distance mask.
- surface.ts is the in-app TypeScript host for the upstream two-buffer wave simulation. HeroWater.tsx owns the React lifecycle and fallback. Uses browser-native WebGL2 and EXT_color_buffer_float; no additional npm dependencies. The existing GSAP packages handle hero composition, not the shader.
- The desktop effect sleeps when settled, is paused off-screen or when the tab is hidden, and caps render resolution. Coarse pointers, narrow layouts, reduced motion and unsupported graphics use the official still image.

## Unified hero revision

Water now renders the full scene rather than a framed preview. The original wave step still drives ripples; the composite uses the same AXIOS PNG with an edge-faded screen blend and a navy type-safe foreground. The entire hero receives pointer input. The desktop canvas caps its longest side at 1160 pixels, pauses off-screen, and sleeps after the ripples settle. The mobile layout is composed separately around the same still artwork.
