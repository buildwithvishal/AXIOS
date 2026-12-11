export const logoWidth=446,logoHeight=377;
// Fixed placement only: the original PNG and its colours are never rewritten.
// These padded clip partitions lie in transparent pixels around the source pieces.
export const faceScale=[1.026634382566586,1.0254957507082152] as const;
export const faceOrigin=[-0.2663438256658601,-9.43342776203966] as const;
export const bladeShift=[[-4,9],[-11,-2],[0,0]] as const;
export const bladeClip=[
  "222,6 229,7 234,13 263,62 263,69 140,285 134,291 95,291 57,291 54,288 54,283 217,10",
  "272,89 278,90 436,359 435,371 365,371 288,371 286,369 289,357 319,306 234,160 236,149",
  "41,306 293,306 296,310 296,316 261,370 259,372 11,372 8,368 8,362"
] as const;
export const placements=new Float32Array(bladeShift.flatMap(([x,y])=>[(faceOrigin[0]+x*faceScale[0])/logoWidth,(faceOrigin[1]+y*faceScale[1])/logoHeight]));
