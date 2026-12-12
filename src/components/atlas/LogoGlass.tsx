"use client";

import { useEffect, useRef } from "react";
import { bladeClip,bladeShift,faceOrigin,faceScale,logoHeight,logoWidth,placements } from "./GlassLayout";
import { makeGlassSides } from "./GlassSides";

export type GlassFacet={u:number;v:number;depth:number};
export type GlassView={x:number;y:number;turn:number;spinPitch:number;progress:number;lightX:number;lightY:number;energy:number;facets:GlassFacet[];reveal:{amount:number;offset:number}[]};
export const glassScale=(width:number,height:number)=>[Math.min(.79,.63*height/width*1.19),.63] as const;
export function makeGlassView():GlassView{
  return {x:0,y:0,turn:0,spinPitch:0,progress:0,lightX:0,lightY:0,energy:0,facets:Array.from({length:3},()=>({u:0,v:0,depth:0})),reveal:Array.from({length:3},()=>({amount:1,offset:0}))};
}
/** Identify the three connected alpha shapes in the checked-in logo art.
 * This labels source pixels, not drawn substitute triangles. */
function indexBlades(source:HTMLImageElement){
  const {naturalWidth:w,naturalHeight:h}=source;
  if(!w||!h)return null;
  const off=document.createElement("canvas");off.width=w;off.height=h;
  const ctx=off.getContext("2d",{willReadFrequently:true});if(!ctx)return null;
  ctx.drawImage(source,0,0);
  const rgba=ctx.getImageData(0,0,w,h).data;
  const labels=new Uint16Array(w*h),queue=new Int32Array(w*h);
  const shapes:{label:number;count:number;sumY:number}[]=[];
  for(let p=0;p<labels.length;p++){
    if(labels[p]||!rgba[p*4+3])continue;
    const label=shapes.length+1;
    let head=0,tail=1,sumY=0;
    queue[0]=p;labels[p]=label;
    const add=(index:number)=>{if(!labels[index]&&rgba[index*4+3]){labels[index]=label;queue[tail++]=index;}};
    while(head<tail){
      const now=queue[head++],x=now%w,y=(now/w)|0;
      sumY+=y;
      if(x>0)add(now-1);if(x+1<w)add(now+1);if(y>0)add(now-w);if(y+1<h)add(now+w);
    }
    shapes.push({label,count:tail,sumY});
  }
  const main=shapes.sort((a,b)=>b.count-a.count).slice(0,3).sort((a,b)=>a.sumY/a.count-b.sumY/b.count);
  if(main.length!==3||main.some(x=>x.count<w*h*.035)||shapes.slice(3).some(x=>x.count>w*h*.008))return null;
  const key=new Map(main.map((s,i)=>[s.label,(i+1)*64]));
  const mask=new Uint8Array(w*h*4);
  // Pad the island IDs, not the artwork: the nearest-neighbor lookup must
  // not cut off the PNG's soft alpha between one texel center and the next.
  for(let i=0;i<labels.length;i++){
    const ix=i%w,iy=(i/w)|0;
    let id=key.get(labels[i])??0;
    if(!id){
      for(let dy=-1;dy<=1&&!id;dy++){
        if(iy+dy<0||iy+dy>=h)continue;
        for(let dx=-1;dx<=1&&!id;dx++){
          if(ix+dx<0||ix+dx>=w)continue;
          id=key.get(labels[i+dy*w+dx])??0;
        }
      }
    }
    mask[i*4]=id;mask[i*4+3]=255;
  }
  return {w,h,mask,count:main.length,sides:makeGlassSides(rgba,labels,w,h,main.map(p=>p.label))};
}
const vertex = `
precision mediump float;
attribute vec2 a;
attribute vec4 g;
attribute float island;
uniform vec2 camera, scale, faceScale, texel;
uniform vec2 placements[3];
uniform vec3 rise;
uniform float turn, progress, reflection, depth, wall, face;
varying vec2 uv, sampleUv;
varying vec3 normal;
varying float piece;
void main(){
  piece=island;
  vec2 placement=island<.5?placements[0]:island<1.5?placements[1]:placements[2];
  float drift=island<.5?rise.x:island<1.5?rise.y:rise.z;
  // Extend only the introductory face plane so the moving base is not clipped.
  float margin=max(max(rise.x,rise.y),rise.z);
  uv=wall>.5?a*faceScale+placement+vec2(0.,drift):
    vec2(a.x*.5+.5,.5-.5*a.y+(a.y<0.?margin:0.));
  sampleUv=a-vec2(g.y,-g.z)*texel*4.;
  vec3 p=vec3(vec2(uv.x*2.-1.,1.-uv.y*2.)*scale,depth*(wall>.5?g.x:face));
  float sx=sin(camera.y),cx=cos(camera.y),sy=sin(camera.x+turn),cy=cos(camera.x+turn);
  p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  vec3 n=g.yzw;
  n=vec3(n.x,n.y*cx-n.z*sx,n.y*sx+n.z*cx);
  normal=vec3(n.x*cy+n.z*sy,n.y,-n.x*sy+n.z*cy);
  // Compensate the front plane's small perspective offset at rest.
  p.xy*=1.-depth*.21;
  p.x+=camera.x*.19+progress*.10;
  p.y+=camera.y*.13+progress*.24;
  if(reflection>.5){p.y=-.68-(p.y+.68)*.23;}
  gl_Position=vec4(p.xy,-p.z*.62,1.-p.z*.42);
}
`;
const fragment = `
precision mediump float;
uniform sampler2D artwork, pieceMap;
uniform vec2 camera, light, faceScale, placements[3], texel;
uniform vec3 facets[3], reveal, rise;
uniform float progress, reflection, energy, wall;
varying vec2 uv, sampleUv;
varying vec3 normal;
varying float piece;
vec4 premult(vec4 color){return vec4(color.rgb*color.a,color.a);}
void main(){
  if(wall>.5){
    float visible=piece<.5?reveal.x:piece<1.5?reveal.y:reveal.z;
    if(visible<.002)discard;
    vec4 original=texture2D(artwork,clamp(sampleUv,0.,1.));
    vec3 n=normalize(normal),key=normalize(vec3(-.52-light.x*.36,.63-light.y*.28,.8));
    float diffuse=max(dot(n,key),0.);
    float edgeLight=pow(max(dot(n,normalize(key+vec3(0.,0.,1.))),0.),4.);
    vec3 edge=mix(vec3(.19,.47,.59),original.rgb,smoothstep(.25,.94,original.a)*.65);
    edge=edge*(.70+diffuse*.27)+vec3(.38,.61,.67)*(edgeLight*.116);
    gl_FragColor=vec4(edge,visible*.96*(1.-progress*.68));
    return;
  }
  // Invert each fixed placement and pick the matching original alpha island.
  // The source texture is unchanged in every state, including the backside.
  vec2 a=(uv-placements[0]-vec2(0.,rise.x))/faceScale;
  vec2 b=(uv-placements[1]-vec2(0.,rise.y))/faceScale;
  vec2 c=(uv-placements[2]-vec2(0.,rise.z))/faceScale;
  float ia=texture2D(pieceMap,a).r;
  float ib=texture2D(pieceMap,b).r;
  float ic=texture2D(pieceMap,c).r;
  bool first=abs(ia-.251)<.05,second=abs(ib-.502)<.05,third=abs(ic-.753)<.05;
  if(!(first||second||third))discard;
  float visible=first?reveal.x:second?reveal.y:reveal.z;
  if(visible<.002)discard;
  vec2 px=first?a:second?b:c;
  float tag=first?ia:second?ib:ic;
  vec4 art=texture2D(artwork,px);
  if(art.a<.995){
    // Filter only partial coverage, leaving fully opaque glass details intact.
    vec2 du=vec2(texel.x*.55,0.),dv=vec2(0.,texel.y*.55);
    vec4 edge=(4.*premult(art)+premult(texture2D(artwork,px-du))+premult(texture2D(artwork,px+du))
      +premult(texture2D(artwork,px-dv))+premult(texture2D(artwork,px+dv)))*.125;
    art=vec4(edge.rgb/max(edge.a,.001),edge.a);
  }
  if(art.a<.008)discard;
  vec3 f=first?facets[0]:second?facets[1]:facets[2];
  float rim=1.-min(min(texture2D(artwork,px+vec2(.003,0.)).a,texture2D(artwork,px-vec2(.003,0.)).a),
                      min(texture2D(artwork,px+vec2(0.,.003)).a,texture2D(artwork,px-vec2(0.,.003)).a));
  vec2 interior=px+vec2(f.x,f.y)*.010+(px-.5)*f.z*.011;
  vec4 through=texture2D(artwork,interior);
  float same=1.-step(.06,abs(texture2D(pieceMap,interior).r-tag));
  float inside=same*smoothstep(.8,1.,through.a)*(1.-rim);
  vec3 material=mix(art.rgb,through.rgb,inside*.67);
  vec2 beam=px-vec2(.51+light.x+f.x*.095,.48+light.y+f.y*.085);
  float highlight=exp(-dot(beam,beam)*9.);
  float line=exp(-abs(px.x*.79+px.y*.42-.61-camera.x*.92+camera.y*.4)*18.);
  float ridge=exp(-abs(px.x*(.82+f.z*.22)-px.y*(.57+f.x*.08)-.19-light.x*.82+light.y*.55+f.y*.13)*15.);
  float gleam=energy*ridge*(.045+.15*highlight)*(1.+f.z*.29);
  vec3 glass=mix(material,vec3(.33,.67,.77),.15);
  glass=mix(glass,vec3(.89,.99,1.),min(.80,rim*.35+line*.22+highlight*.22+gleam));
  if(reflection>.5){glass=mix(glass,vec3(.64,.81,.86),.43);}
  float alpha=art.a*visible*(1.-progress*.68);
  alpha*=reflection>.5?(.13+energy*.022*highlight)*smoothstep(.15,.92,uv.y):.96;
  gl_FragColor=vec4(glass,alpha);
}
`;

function mount(canvas:HTMLCanvasElement,state:GlassView,ground:HTMLSpanElement|null) {
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,depth:true});
  if(!gl)return;
  const shader=(kind:number,code:string)=>{
    const result=gl.createShader(kind);if(!result)return null;
    gl.shaderSource(result,code);gl.compileShader(result);
    if(!gl.getShaderParameter(result,gl.COMPILE_STATUS)){gl.deleteShader(result);return null;}
    return result;
  };
  const vert=shader(gl.VERTEX_SHADER,vertex), frag=shader(gl.FRAGMENT_SHADER,fragment);
  const program=gl.createProgram(),mesh=gl.createBuffer(),sides=gl.createBuffer(),texture=gl.createTexture(),maskTexture=gl.createTexture();
  if(!vert||!frag||!program||!mesh||!sides||!texture||!maskTexture)return;
  gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,"a"),geometry=gl.getAttribLocation(program,"g"),island=gl.getAttribLocation(program,"island");
  gl.enableVertexAttribArray(attr);
  const location=(name:string)=>gl.getUniformLocation(program,name);
  const camera=location("camera"),scale=location("scale"),progress=location("progress"),reflection=location("reflection"),turn=location("turn");
  gl.activeTexture(gl.TEXTURE0);gl.uniform1i(location("artwork"),0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const light=location("light"),energy=location("energy"),facetProps=location("facets[0]"),reveal=location("reveal"),rise=location("rise");
  const depth=location("depth"),wall=location("wall"),face=location("face"),texel=location("texel");
  gl.uniform2f(location("faceScale"),...faceScale);
  gl.uniform2fv(location("placements[0]"),placements);
  gl.uniform1f(depth,.056);
  gl.depthFunc(gl.LEQUAL);
  let sideVertices=0;
  gl.activeTexture(gl.TEXTURE1);gl.uniform1i(location("pieceMap"),1);gl.bindTexture(gl.TEXTURE_2D,maskTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const opticalDepth=new Float32Array(9);
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let ready=false,visible=true,lost=false,frame=0,width=0,height=0;
  const request=()=>{if(!frame&&ready&&visible&&!lost&&!document.hidden)frame=requestAnimationFrame(draw);};
  const draw=()=>{
    frame=0;if(!width||!height)return;
    gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(camera,state.x,state.y+state.spinPitch);
    // Synchronize one CSS ground shadow with the rendered pose, not a trailing tween.
    if(ground){
      const face=Math.abs(Math.cos(state.x+state.turn));
      const offset=(state.x*37).toFixed(1)+"px";
      const widthFactor=(.72+.28*face).toFixed(3);
      if(ground.style.getPropertyValue("--glass-shadow-x")!==offset)ground.style.setProperty("--glass-shadow-x",offset);
      if(ground.style.getPropertyValue("--glass-shadow-width")!==widthFactor)ground.style.setProperty("--glass-shadow-width",widthFactor);
    }
    gl.uniform1f(turn,state.turn);
    gl.uniform2f(light,state.lightX,state.lightY);gl.uniform1f(energy,state.energy);
    gl.uniform2f(scale,...glassScale(width,height));gl.uniform1f(progress,state.progress);
    state.facets.forEach((facet,i)=>{
      opticalDepth[i*3]=facet.u;
      opticalDepth[i*3+1]=facet.v;
      opticalDepth[i*3+2]=facet.depth;
    });
    gl.uniform3fv(facetProps,opticalDepth);
    gl.uniform3f(reveal,state.reveal[0].amount,state.reveal[1].amount,state.reveal[2].amount);
    gl.uniform3f(rise,state.reveal[0].offset,state.reveal[1].offset,state.reveal[2].offset);
    const front=Math.cos(state.x+state.turn)*Math.cos(state.y+state.spinPitch) >= 0 ? .5 : -.5;
    const bindFace=()=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
      gl.disableVertexAttribArray(geometry);gl.disableVertexAttribArray(island);
      gl.uniform1f(wall,0);gl.uniform1f(face,front);
    };
    gl.disable(gl.DEPTH_TEST);bindFace();
    gl.uniform1f(reflection,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    gl.enable(gl.DEPTH_TEST);gl.uniform1f(reflection,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,sides);
    gl.enableVertexAttribArray(geometry);gl.enableVertexAttribArray(island);
    gl.vertexAttribPointer(attr,2,gl.FLOAT,false,28,0);
    gl.vertexAttribPointer(geometry,4,gl.FLOAT,false,28,8);
    gl.vertexAttribPointer(island,1,gl.FLOAT,false,28,24);
    gl.uniform1f(wall,1);gl.drawArrays(gl.TRIANGLES,0,sideVertices);
    bindFace();gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(!canvas.dataset.ready)canvas.dataset.ready="true";
  }
  const resize=new ResizeObserver(([entry])=>{
    // A modest supersample lets Chrome resolve diagonal bevels at desktop DPR 1.
    const dpr=Math.min(1.75,Math.max(devicePixelRatio,1.4));
    const cssWidth=entry.contentRect.width,cssHeight=entry.contentRect.height;
    width=Math.round(cssWidth*dpr);height=Math.round(cssHeight*dpr);
    if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;request();
  });
  const observe=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;request();});
  const fail=()=>{lost=true;delete canvas.dataset.ready;};
  resize.observe(canvas);observe.observe(canvas);
  canvas.addEventListener("webglcontextlost",fail);
  document.addEventListener("visibilitychange",request);
  const source=new Image();
  source.onload=()=>{
    const indexed=indexBlades(source);
    if(!indexed||!indexed.sides.length)return; // retain the static original-art fallback
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,maskTexture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,indexed.w,indexed.h,0,gl.RGBA,gl.UNSIGNED_BYTE,indexed.mask);
    gl.uniform2f(texel,1/indexed.w,1/indexed.h);
    gl.bindBuffer(gl.ARRAY_BUFFER,sides);gl.bufferData(gl.ARRAY_BUFFER,indexed.sides,gl.STATIC_DRAW);
    sideVertices=indexed.sides.length/7;
    canvas.dataset.atFacetCount=String(indexed.count);
    canvas.dataset.atSideVertices=String(sideVertices);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    ready=true;request();
  };
  source.src="/axios-mark-glass.png";
  return {
    request,
    dispose(){
      cancelAnimationFrame(frame);source.onload=null;resize.disconnect();observe.disconnect();
      canvas.removeEventListener("webglcontextlost",fail);document.removeEventListener("visibilitychange",request);
      gl.deleteTexture(texture);gl.deleteTexture(maskTexture);gl.deleteBuffer(mesh);gl.deleteBuffer(sides);gl.deleteProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);
      ground?.style.removeProperty("--glass-shadow-x");ground?.style.removeProperty("--glass-shadow-width");
      delete canvas.dataset.ready;delete canvas.dataset.atFacetCount;delete canvas.dataset.atSideVertices;
    },
  };
}

export default function LogoGlass({ view, register }: {view:{current:GlassView};register:(fn:(()=>void)|null)=>void}){
  const canvas=useRef<HTMLCanvasElement>(null),ground=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const media=matchMedia("(min-width: 861px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let mounted:ReturnType<typeof mount>;
    const sync=()=>{
      mounted?.dispose();mounted=undefined;register(null);
      if(media.matches&&canvas.current){mounted=mount(canvas.current,view.current,ground.current);register(mounted?.request??null);}
    };
    sync();media.addEventListener("change",sync);
    return ()=>{media.removeEventListener("change",sync);mounted?.dispose();register(null);};
  },[view,register]);
  return <div className="at-glass-art"><span ref={ground} className="at-glass-ground" aria-hidden="true"/><canvas ref={canvas} className="at-glass-canvas"/><div className="at-glass-fallback">
    <svg viewBox={"0 0 "+logoWidth+" "+logoHeight} width={logoWidth} height={logoHeight} aria-hidden="true">
      <defs>{bladeClip.map((points,i)=><clipPath id={"axios-glass-source-"+i} key={i}><polygon points={points}/></clipPath>)}</defs>
      <g transform={"translate("+faceOrigin.join(" ")+") scale("+faceScale.join(" ")+")"}>
        {bladeShift.map((xy,i)=><g key={i} transform={"translate("+xy.join(" ")+")"}>
          <g data-at-entry-crystal>
            <image href="/axios-mark-glass.png" width={logoWidth} height={logoHeight} clipPath={"url(#axios-glass-source-"+i+")"}/>
          </g>
        </g>)}
      </g>
    </svg>
  </div></div>;
}
