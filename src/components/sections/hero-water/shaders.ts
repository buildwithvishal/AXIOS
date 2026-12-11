// Derived from ThreeUI Elements — Water, MengTo/threeui at 68802d5428071ada5c20db8094b1649e6bb770ed.
// MIT; see LICENSE and UPSTREAM.md. Vertex and simulation GLSL retained from upstream.
export const waterVertex = `#version 300 es
out vec2 vUv;
void main(){
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

export const waterStep = `#version 300 es
precision highp float;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec3 uDrop; // sim-uv.xy, strength
in vec2 vUv;
out vec4 frag;
void main(){
  vec2 s = texture(uState, vUv).rg;
  float l = texture(uState, vUv - vec2(uTexel.x, 0.0)).r;
  float r = texture(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float u = texture(uState, vUv + vec2(0.0, uTexel.y)).r;
  float d = texture(uState, vUv - vec2(0.0, uTexel.y)).r;
  float next = (l + r + u + d) * 0.5 - s.g;
  next *= 0.984;
  if (uDrop.z != 0.0){
    float dd = distance(vUv, uDrop.xy);
    next += uDrop.z * exp(-dd * dd * 3800.0);
  }
  frag = vec4(next, s.r, 0.0, 1.0);
}`;

export const waterComposite = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 frag;
uniform sampler2D uState;
uniform sampler2D uImage;
uniform vec2 uSimTexel;
uniform vec2 uPointer;
uniform float uAspect;
uniform float uTime;
uniform float uActivity;

float hash21(vec2 p){
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
vec2 simUV(vec2 uv){
  return 0.5 + (uv - 0.5) * vec2(uAspect, 1.0) / max(uAspect, 1.0);
}
void main(){
  vec2 suv = simUV(vUv);
  float h  = texture(uState, suv).r * uActivity;
  float hx = texture(uState, suv + vec2(uSimTexel.x, 0.0)).r - texture(uState, suv - vec2(uSimTexel.x, 0.0)).r;
  float hy = texture(uState, suv + vec2(0.0, uSimTexel.y)).r - texture(uState, suv - vec2(0.0, uSimTexel.y)).r;
  vec2 grad = vec2(hx, hy) * uActivity;
  vec3 nrm = normalize(vec3(-grad * 30.0, 1.0));

  // ThreeUI refraction, looking up the official full-colour artwork instead of its OpenAI SDF.
  float logoHeight = 0.64;
  vec2 logoCenter = vec2(0.5, 0.55);
  vec2 logoBox = vec2(logoHeight * (567.0 / 630.0) / uAspect, logoHeight);
  float wordmarkGuard = smoothstep(0.42, 0.52, vUv.y);
  vec2 ruv = vUv + clamp(grad * 0.23, vec2(-0.024), vec2(0.024)) * mix(0.28, 1.0, wordmarkGuard);
  vec2 uv = (ruv - logoCenter) / logoBox + 0.5;
  vec2 safeUV = clamp(uv, 0.0, 1.0);
  float inside = smoothstep(0.0, 0.105, uv.x) * (1.0 - smoothstep(0.895, 1.0, uv.x))
               * smoothstep(0.0, 0.08, uv.y) * (1.0 - smoothstep(0.94, 1.0, uv.y));
  vec3 art = texture(uImage, vec2(safeUV.x, 1.0 - safeUV.y)).rgb;

  // One continuous water volume. Screen-blending the source omits its dark rectangle.
  vec2 centered = (vUv - logoCenter) * vec2(uAspect * 0.71, 1.0);
  float depth = exp(-dot(centered, centered) * 5.4);
  vec3 col = vec3(0.034, 0.077, 0.117) + vec3(0.047, 0.095, 0.128) * depth;
  col += vec3(0.012, 0.022, 0.027) * smoothstep(0.26, 0.94, vUv.y);
  col = mix(col, 1.0 - (1.0 - col) * (1.0 - art), inside);

  // ThreeUI crest shading and surface-normal specular. Waves can move through the whole scene.
  col += vec3(0.09, 0.22, 0.28) * clamp(h * 2.0, -0.085, 0.65);
  col += vec3(0.17, 0.35, 0.43) * pow(clamp(h * 2.5, 0.0, 1.0), 2.0) * 0.38;
  vec2 lightPos = (uPointer - vUv) * vec2(uAspect, 1.0);
  vec3 L = normalize(vec3(lightPos * 0.96 + vec2(-0.26, 0.38), 0.76));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(nrm, H), 0.0), 79.0) * smoothstep(0.002, 0.033, length(grad));
  col += spec * vec3(0.58, 0.81, 0.98) * 0.52;

  // Keep the foreground type readable regardless of where the wave travels.
  col = mix(vec3(0.042, 0.086, 0.128), col, smoothstep(0.04, 0.30, vUv.y));
  frag = vec4(col, 1.0);
}`;
