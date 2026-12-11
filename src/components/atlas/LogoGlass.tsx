"use client";

import { useEffect, useRef } from "react";

export type GlassBlade={rx:number;ry:number;rz:number;x:number;y:number;z:number};
export type GlassView = { x:number; y:number; progress:number; blades:GlassBlade[] };
export function makeGlassView():GlassView{
  return {x:0,y:0,progress:0,blades:Array.from({length:3},()=>({rx:0,ry:0,rz:0,x:0,y:0,z:0}))};
}

type Piece={bounds:[number,number,number,number];u:number;v:number;code:number};
const hinges=[[.25,.71],[.72,.82],[.22,.88]];
const whole:Piece={bounds:[0,0,1,1],u:.5,v:.5,code:0};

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
  const shapes:{label:number;count:number;minX:number;minY:number;maxX:number;maxY:number;sumY:number}[]=[];
  for(let p=0;p<labels.length;p++){
    if(labels[p]||!rgba[p*4+3])continue;
    const label=shapes.length+1;
    let head=0,tail=1,minX=w,minY=h,maxX=0,maxY=0,sumY=0;
    queue[0]=p;labels[p]=label;
    const add=(index:number)=>{if(!labels[index]&&rgba[index*4+3]){labels[index]=label;queue[tail++]=index;}};
    while(head<tail){
      const now=queue[head++],x=now%w,y=(now/w)|0;
      minX=Math.min(x,minX);minY=Math.min(y,minY);maxX=Math.max(x,maxX);maxY=Math.max(y,maxY);sumY+=y;
      if(x>0)add(now-1);if(x+1<w)add(now+1);if(y>0)add(now-w);if(y+1<h)add(now+w);
    }
    shapes.push({label,count:tail,minX,minY,maxX,maxY,sumY});
  }
  const main=shapes.sort((a,b)=>b.count-a.count).slice(0,3).sort((a,b)=>a.sumY/a.count-b.sumY/b.count);
  if(main.length!==3||main.some(x=>x.count<w*h*.035)||shapes.slice(3).some(x=>x.count>w*h*.008))return null;
  const key=new Map(main.map((s,i)=>[s.label,(i+1)*64]));
  const mask=new Uint8Array(w*h*4);
  for(let i=0;i<labels.length;i++){mask[i*4]=key.get(labels[i])??0;mask[i*4+3]=255;}
  const pieces:Piece[]=main.map((s,i)=>({
    bounds:[Math.max(0,(s.minX-2)/w),Math.max(0,(s.minY-2)/h),Math.min(1,(s.maxX+3)/w),Math.min(1,(s.maxY+3)/h)],
    u:hinges[i][0],v:hinges[i][1],code:(i+1)*64,
  }));
  return {w,h,mask,pieces};
}
const vertex = `
precision mediump float;
attribute vec2 a;
uniform vec2 camera, scale;
uniform float progress, reflection;
uniform vec4 bladeBounds;
uniform vec2 anchor;
uniform vec3 fold, drift;
varying vec2 uv;
void main(){
  uv=mix(bladeBounds.xy,bladeBounds.zw,vec2(a.x*.5+.5,.5-.5*a.y));
  vec3 p=vec3(vec2(uv.x*2.-1.,1.-2.*uv.y)*scale,0.);
  vec3 pivot=vec3(vec2(anchor.x*2.-1.,1.-anchor.y*2.)*scale,0.);
  vec3 q=p-pivot;
  q=vec3(q.x,q.y*cos(fold.x)-q.z*sin(fold.x),q.y*sin(fold.x)+q.z*cos(fold.x));
  q=vec3(q.x*cos(fold.y)+q.z*sin(fold.y),q.y,-q.x*sin(fold.y)+q.z*cos(fold.y));
  q=vec3(q.x*cos(fold.z)-q.y*sin(fold.z),q.x*sin(fold.z)+q.y*cos(fold.z),q.z);
  p=q+pivot+drift;
  float sx=sin(camera.y), cx=cos(camera.y), sy=sin(camera.x), cy=cos(camera.x);
  p=vec3(p.x,p.y*cx,p.y*sx);
  p=vec3(p.x*cy+p.z*sy,p.y,-p.x*sy+p.z*cy);
  p.x+=camera.x*.32 + progress*.10;
  p.y+=camera.y*.19 + progress*.24;
  if(reflection>.5){ p.y=-.68-(p.y+.68)*.23; }
  gl_Position=vec4(p.xy,0.,1.-p.z*.32);
}`;
const fragment = `
precision mediump float;
uniform sampler2D artwork, pieceMap;
uniform vec2 camera;
uniform vec3 fold;
uniform float progress, reflection, bladeCode;
varying vec2 uv;
void main(){
  vec4 art=texture2D(artwork,uv);
  if(art.a<.012) discard;
  if(bladeCode>0. && abs(texture2D(pieceMap,uv).r*255.-bladeCode)>1.) discard;
  float rim=1.-min(min(texture2D(artwork,uv+vec2(.003,0.)).a,texture2D(artwork,uv-vec2(.003,0.)).a),
                      min(texture2D(artwork,uv+vec2(0.,.003)).a,texture2D(artwork,uv-vec2(0.,.003)).a));
  vec2 beam=uv-vec2(.51+camera.x*1.12+fold.y*.23,.48-camera.y*1.18+fold.x*.22);
  float highlight=exp(-dot(beam,beam)*9.);
  float line=exp(-abs(uv.x*.79+uv.y*.42-.61-camera.x*.92+camera.y*.4)*18.);
  vec3 glass=mix(art.rgb,vec3(.33,.67,.77),.15);
  glass=mix(glass,vec3(.89,.99,1.),rim*.35+line*.22+highlight*.22);
  if(reflection>.5){glass=mix(glass,vec3(.64,.81,.86),.43);}
  float a=art.a*(1.-progress*.68);
  a*=reflection>.5 ? .13*smoothstep(.15,.92,uv.y) : .96;
  gl_FragColor=vec4(glass,a);
}`;

function mount(canvas:HTMLCanvasElement,state:GlassView) {
  const gl=canvas.getContext("webgl",{alpha:true,antialias:true,premultipliedAlpha:false,depth:false});
  if(!gl)return;
  const shader=(kind:number,code:string)=>{
    const result=gl.createShader(kind);if(!result)return null;
    gl.shaderSource(result,code);gl.compileShader(result);
    if(!gl.getShaderParameter(result,gl.COMPILE_STATUS)){gl.deleteShader(result);return null;}
    return result;
  };
  const vert=shader(gl.VERTEX_SHADER,vertex), frag=shader(gl.FRAGMENT_SHADER,fragment);
  const program=gl.createProgram(), mesh=gl.createBuffer(), texture=gl.createTexture(),maskTexture=gl.createTexture();
  if(!vert||!frag||!program||!mesh||!texture||!maskTexture)return;
  gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,"a");gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const location=(name:string)=>gl.getUniformLocation(program,name);
  const camera=location("camera"),scale=location("scale"),progress=location("progress"),reflection=location("reflection");
  gl.activeTexture(gl.TEXTURE0);gl.uniform1i(location("artwork"),0);gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const bounds=location("bladeBounds"),anchor=location("anchor"),fold=location("fold"),drift=location("drift"),bladeCode=location("bladeCode");
  gl.activeTexture(gl.TEXTURE1);gl.uniform1i(location("pieceMap"),1);gl.bindTexture(gl.TEXTURE_2D,maskTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  let pieces:Piece[]=[];
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let ready=false,visible=true,lost=false,frame=0,width=0,height=0;
  const request=()=>{if(!frame&&ready&&visible&&!lost&&!document.hidden)frame=requestAnimationFrame(draw);};
  const draw=()=>{
    frame=0;if(!width||!height)return;
    gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    const opened=pieces.length===3&&state.blades.some(b=>Math.abs(b.rx)+Math.abs(b.ry)+Math.abs(b.z)>.0004);
    const track=opened?.64:1;
    gl.uniform2f(camera,state.x*track,state.y*track);
    gl.uniform2f(scale,Math.min(.79,.63*height/width*1.19),.63);gl.uniform1f(progress,state.progress);
    const batch=opened?pieces:[whole];
    for(const reflected of [1,0]){
      gl.uniform1f(reflection,reflected);
      batch.forEach((piece,i)=>{
        const b=opened?state.blades[i]:null;
        gl.uniform4f(bounds,...piece.bounds);gl.uniform2f(anchor,piece.u,piece.v);gl.uniform1f(bladeCode,piece.code);
        gl.uniform3f(fold,b?b.rx+Math.abs(b.rx)*state.y*.32:0,b?b.ry+Math.abs(b.ry)*state.x*.39:0,b?.rz??0);
        gl.uniform3f(drift,b?.x??0,b?.y??0,b?.z??0);
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      });
    }
    if(!canvas.dataset.ready)canvas.dataset.ready="true";
  }
  const resize=new ResizeObserver(([entry])=>{
    const dpr=Math.min(devicePixelRatio,1.5);
    width=Math.round(entry.contentRect.width*dpr);height=Math.round(entry.contentRect.height*dpr);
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
    if(indexed){
      pieces=indexed.pieces;
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,maskTexture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,indexed.w,indexed.h,0,gl.RGBA,gl.UNSIGNED_BYTE,indexed.mask);
      canvas.dataset.atBladeCount=String(pieces.length);
    }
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
      gl.deleteTexture(texture);gl.deleteTexture(maskTexture);gl.deleteBuffer(mesh);gl.deleteProgram(program);gl.deleteShader(vert);gl.deleteShader(frag);
      delete canvas.dataset.ready;delete canvas.dataset.atBladeCount;
    },
  };
}

export default function LogoGlass({ view, register }: {view:{current:GlassView};register:(fn:(()=>void)|null)=>void}){
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const media=matchMedia("(min-width: 861px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    let mounted:ReturnType<typeof mount>;
    const sync=()=>{
      mounted?.dispose();mounted=undefined;register(null);
      if(media.matches&&canvas.current){mounted=mount(canvas.current,view.current);register(mounted?.request??null);}
    };
    sync();media.addEventListener("change",sync);
    return ()=>{media.removeEventListener("change",sync);mounted?.dispose();register(null);};
  },[view,register]);
  return <div className="at-glass-art"><canvas ref={canvas} className="at-glass-canvas"/><div className="at-glass-fallback"/></div>;
}
