"use client";

import { useCallback, useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { bindMagnet, gsap, motion, SplitText, useGSAP } from "./motion";
import { ProximityWord, bindVariableProximity } from "./PointerInteractions";
import LogoGlass, { glassScale, makeGlassView, type GlassView } from "./LogoGlass";

export default function Hero(){
  const root=useRef<HTMLElement>(null), view=useRef<GlassView>(makeGlassView()), repaint=useRef<(()=>void)|null>(null);
  const played=useRef(false);
  const register=useCallback((fn:(()=>void)|null)=>{repaint.current=fn;},[]);
  useGSAP(()=>{
    const scene=root.current;if(!scene)return;
    const mm=gsap.matchMedia();
    mm.add({ animate:"(prefers-reduced-motion: no-preference)", fine:motion.desktop },({conditions})=>{
      if(!conditions?.animate)return;
      const header=document.querySelector(".at-nav-shell");
      const heading=scene.querySelector<HTMLElement>("#at-title");
      const copy=scene.querySelector<HTMLElement>(".at-hero-actions > p");
      let intro:gsap.core.Timeline|undefined;
      let split:ReturnType<typeof SplitText.create>|undefined;
      if(!played.current){
        played.current=true;
        if((!location.hash||location.hash==="#top")&&scrollY<110){
          // Mask supporting lines using LEYqezo; structural headline masks
          // keep the three existing words independent of later scroll tweens.
          if(copy)split=SplitText.create(copy,{type:"lines",mask:"lines",aria:"auto"});
          intro=gsap.timeline({defaults:{ease:"power3.out"},onComplete:()=>split?.revert()});
          if(header)intro.from(header,{y:-14,opacity:.7,duration:.57,clearProps:"transform,opacity"},0);
          intro.from("[data-at-enter-word]",{yPercent:119,rotation:2,duration:.85,stagger:.085,transformOrigin:"left bottom"},.06)
            .from("[data-at-world-in]",{y:45,scale:.84,rotation:-3,opacity:.06,duration:1.16,ease:"power3.out"},.10)
            .from(".at-hero-label",{y:8,opacity:0,duration:.56},.11)
            .from(".at-action-pair>a",{y:14,opacity:0,duration:.57,stagger:.08},.58);
          if(split?.lines.length)intro.from(split.lines,{yPercent:92,duration:.62,stagger:.063},.38);
        }
      }
      const finish=()=>{if(intro?.isActive())intro.progress(1);};
      const skipOnScroll=()=>{if(scrollY>110)finish();};
      scene.addEventListener("focusin",finish);
      window.addEventListener("scroll",skipOnScroll,{passive:true});
      const cleanEntrance=()=>{
        scene.removeEventListener("focusin",finish);
        window.removeEventListener("scroll",skipOnScroll);
        split?.revert();
      };
      const paint=()=>repaint.current?.();
      if(!conditions.fine||matchMedia("(any-pointer: coarse)").matches)return cleanEntrance;
      const cleanWeight=heading?bindVariableProximity(heading):()=>{};
      const settings=view.current;
      const drives:ReturnType<typeof gsap.quickTo>[]=[];
      const quick=(target:object,property:string,duration:number)=>{
        const set=gsap.quickTo(target,property,{duration,ease:motion.settle,onUpdate:paint});
        drives.push(set);
        return set;
      };
      const yaw=quick(settings,"x",.45),pitch=quick(settings,"y",.45);
      const lampX=quick(settings,"lightX",.30),lampY=quick(settings,"lightY",.30);
      const sparkle=quick(settings,"energy",.36);
      const response=[[.92,-.34],[-.56,-.82],[.40,.93]];
      const material=settings.facets.map((facet,i)=>({
        u:quick(facet,"u",.30+i*.06),v:quick(facet,"v",.34+i*.06),z:quick(facet,"depth",.36+i*.06),
      }));
      const mist=gsap.quickTo(scene.querySelector("[data-at-ambience]"),"x",{duration:.64,ease:motion.settle});
      const turnTo=quick(settings,"turn",.24);
      const glass=scene.querySelector<HTMLCanvasElement>(".at-glass-canvas");
      const fullTurn=Math.PI*2;
      type Point={x:number;y:number};
      let point:Point|null=null;
      let drag:{id:number;start:Point;turn:number;pitch:number}|null=null;
      let frame=0,mouseSample=false,inside=false,pendingSpin=false,spinning=false,recovering=false,freshAim=true;

      const turn=gsap.timeline({paused:true,onUpdate:paint,onComplete:()=>{
        // 2π and 0 are exactly the same pose. Normalize before pointer aim resumes.
        settings.turn=0;settings.spinPitch=0;spinning=false;freshAim=true;paint();queue();
      }});
      turn.fromTo(settings,{turn:0},{turn:fullTurn,duration:1.42,ease:"sine.inOut",immediateRender:false},0);
      // A shallow nod and counter-nod ease the flat artwork into its final pose.
      // This pitch channel belongs only to the turn, not the scroll/entrance rig.
      turn.fromTo(settings,{spinPitch:0},{spinPitch:-.041,duration:.43,ease:"sine.inOut",immediateRender:false},0)
        .to(settings,{spinPitch:.018,duration:.60,ease:"sine.inOut"},.43)
        .to(settings,{spinPitch:0,duration:.39,ease:"sine.inOut"},1.03);
      const recover=gsap.timeline({paused:true,onUpdate:paint,defaults:{ease:"power3.out"},onComplete:()=>{
        settings.turn=0;settings.spinPitch=0;recovering=false;freshAim=true;paint();
        if(inside&&pendingSpin)beginSpin();
        else queue();
      }});
      recover.to(settings,{x:0,y:0,spinPitch:0,turn:()=>Math.round(settings.turn/fullTurn)*fullTurn,duration:.62},0)
        .to(settings,{lightX:0,lightY:0,energy:0,duration:.54},.035)
        .to(settings.facets,{u:0,v:0,depth:0,duration:.52,stagger:.030},.06);

      function pauseAim(){drives.forEach(set=>set.tween.pause());}
      function beginSpin(){
        pendingSpin=false;spinning=true;pauseAim();turn.restart();
      }
      function beginRecovery(){
        pauseAim();turn.pause();spinning=false;recovering=true;
        recover.invalidate().restart();
      }
      function logoArea(p:Point){
        if(!glass?.dataset.ready)return null;
        const hit=document.elementFromPoint(p.x,p.y);
        if(!hit||!scene!.contains(hit)||hit.closest(".at-hero-copy,a,button,[role='button']"))return null;
        const r=glass.getBoundingClientRect();
        if(!r.width||!r.height)return null;
        const [fx,fy]=glassScale(r.width,r.height);
        const width=r.width*fx,height=r.height*fy;
        // Use the front-facing footprint, not the animated silhouette. The
        // edge-on moment must not count as an exit and trigger another turn.
        const u=(p.x-(r.left+(r.width-width)*.5))/width;
        const v=(p.y-(r.top+(r.height-height)*.5))/height;
        return u>=0&&u<=1&&v>=0&&v<=1?{u:2*u-1,v:2*v-1}:null;
      }
      function queue(){if(point&&!frame)frame=requestAnimationFrame(paintPointer);}
      function paintPointer(){
        frame=0;if(!point||drag)return;
        const moved=mouseSample;mouseSample=false;
        const r=scene!.getBoundingClientRect();
        if(r.width)mist(gsap.utils.clamp(-1,1,2*(point.x-r.left)/r.width-1)*24.5);
        const hit=logoArea(point);
        if(!hit){
          if(inside){inside=false;pendingSpin=false;beginRecovery();}
          return;
        }
        if(!inside){
          // Content scrolling under a parked pointer is not a mouse entry.
          if(!moved)return;
          inside=true;pendingSpin=true;
          if(!recovering)beginSpin();
        }
        if(spinning||recovering||pendingSpin)return;

        const {u,v}=hit;
        const from=(val:number)=>freshAim?val:undefined;
        yaw(u*.24,from(settings.x));pitch(-v*.18,from(settings.y));
        lampX(u*.34,from(settings.lightX));lampY(v*.29,from(settings.lightY));
        sparkle(.44+Math.min(1,Math.hypot(u,v))*.56,from(settings.energy));
        material.forEach((set,i)=>{
          const [a,b]=response[i],f=settings.facets[i];
          set.u(u*.70+a*v*.25,from(f.u));
          set.v(v*.67+b*u*.30,from(f.v));
          set.z(gsap.utils.clamp(-1,1,a*u+b*v)*.64,from(f.depth));
        });
        freshAim=false;
      }
      function clearCapture(){
        const id=drag?.id;drag=null;
        if(id!==undefined&&scene!.hasPointerCapture(id))scene!.releasePointerCapture(id);
      }
      const pointer=(event:PointerEvent)=>{
        if(event.pointerType!=="mouse")return;
        point={x:event.clientX,y:event.clientY};
        if(drag){
          if(event.pointerId!==drag.id)return;
          const first=freshAim?settings.turn:undefined;
          turnTo(drag.turn+(point.x-drag.start.x)*.012,first);
          pitch(gsap.utils.clamp(-.38,.38,drag.pitch-(point.y-drag.start.y)*.004),freshAim?settings.y:undefined);
          freshAim=false;
          return;
        }
        mouseSample=true;queue();
      };
      const press=(event:PointerEvent)=>{
        const start={x:event.clientX,y:event.clientY};
        if(event.pointerType!=="mouse"||event.button!==0||drag||!logoArea(start))return;
        event.preventDefault();
        point=start;inside=true;pendingSpin=false;spinning=false;recovering=false;freshAim=true;
        turn.pause();recover.pause();pauseAim();
        settings.y+=settings.spinPitch;
        settings.spinPitch=0;
        drag={id:event.pointerId,start,turn:settings.turn,pitch:settings.y};
        scene.setPointerCapture(event.pointerId);
      };
      const release=(event:PointerEvent)=>{
        if(drag?.id!==event.pointerId)return;
        if(event.type==="pointerup")point={x:event.clientX,y:event.clientY};
        if(event.type==="pointercancel")point=null;
        clearCapture();mouseSample=false;pendingSpin=false;
        inside=!!point&&!!logoArea(point);
        beginRecovery();
      };
      const leave=()=>{
        if(drag)return;
        point=null;mouseSample=false;pendingSpin=false;mist(0);
        if(frame){cancelAnimationFrame(frame);frame=0;}
        if(inside){inside=false;beginRecovery();}
      };
      const blur=()=>{clearCapture();leave();};
      scene.addEventListener("pointermove",pointer,{passive:true});
      scene.addEventListener("pointerdown",press);
      scene.addEventListener("pointerup",release);
      scene.addEventListener("pointercancel",release);
      scene.addEventListener("lostpointercapture",release);
      scene.addEventListener("pointerleave",leave);
      window.addEventListener("blur",blur);
      window.addEventListener("scroll",queue,{passive:true});
      window.addEventListener("axios-scroll-frame",queue);
      const magnets=Array.from(scene.querySelectorAll<HTMLElement>("[data-at-magnet]"),bindMagnet);
      return ()=>{
        if(frame)cancelAnimationFrame(frame);
        scene.removeEventListener("pointermove",pointer);scene.removeEventListener("pointerleave",leave);
        scene.removeEventListener("pointerdown",press);scene.removeEventListener("pointerup",release);
        scene.removeEventListener("pointercancel",release);scene.removeEventListener("lostpointercapture",release);
        window.removeEventListener("blur",blur);window.removeEventListener("scroll",queue);
        window.removeEventListener("axios-scroll-frame",queue);clearCapture();
        cleanEntrance();cleanWeight();magnets.forEach(clean=>clean());
        Object.assign(settings,{x:0,y:0,turn:0,spinPitch:0,lightX:0,lightY:0,energy:0});
        settings.facets.forEach(facet=>Object.assign(facet,{u:0,v:0,depth:0}));
        paint();
      };
    },root);
    return ()=>mm.revert();
  },{scope:root});

  return <section ref={root} id="top" className="at-hero" aria-labelledby="at-title" data-enter>
    <div className="at-hero-sky" data-at-ambience data-speed="clamp(.94)" aria-hidden="true"/>
    <div className="at-world-slot" data-speed="clamp(.84)" aria-hidden="true"><div className="at-world" data-at-world-out><div data-at-world-in><LogoGlass view={view} register={register}/></div></div></div>
    <div className="at-container at-hero-inner">
      <div className="at-hero-copy">
        <p className="at-hero-label">AXIOS Development Club <span>·</span> IIIT Bhopal</p>
        <h1 id="at-title" aria-label="Think. Create. Repeat."><span><b data-at-word><span data-at-scroll-word><span data-at-enter-word><ProximityWord word="Think."/></span></span>{" "}<span data-at-scroll-word><span data-at-enter-word><ProximityWord word="Create."/></span></span></b></span><span><b data-at-word><span data-at-scroll-word><span data-at-enter-word><ProximityWord word="Repeat."/></span></span></b></span></h1>
        <div className="at-hero-actions" data-at-intro><p>Six technical domains. A place to learn by building alongside other students at IIIT Bhopal.</p><div className="at-action-pair">
          <a className="at-magnet" href="#domains" data-at-magnet><span className="at-button at-button-primary">Explore domains <ArrowUpRight size={17}/></span></a>
          <a className="at-magnet" href="#about" data-at-magnet><span className="at-text-link">Meet AXIOS <ArrowDown size={16}/></span></a>
        </div></div>
      </div>
    </div>
  </section>;
}
