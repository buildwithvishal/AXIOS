"use client";

import { gsap, Flip, SplitText } from "./motion";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(DrawSVGPlugin, MotionPathPlugin);

type Profile = "events" | "team" | "partners" | "gallery" | "contact" | "footer";

const by = <T extends Element>(root:ParentNode,selector:string) => root.querySelector<T>(selector);
const all = <T extends Element>(root:ParentNode,selector:string) => Array.from(root.querySelectorAll<T>(selector));
const span = (id:string, trigger:Element, start="clamp(top 88%)",end="clamp(top 43%)") => ({
  id:`axios-chapter-${id}`,trigger,start,end,scrub:true,
});
const face={x:0,y:0,yPercent:0,xPercent:0,scaleX:1,scaleY:1,rotation:0,rotationX:0,opacity:1};

/** Mask and auto-resplit: GreenSock GggpRoB / LEYqezo, mapped to a reversible playhead. */
function animateAbout(page:HTMLElement, compact:boolean){
  const title=by<HTMLElement>(page,"#at-about-title");
  const diagram=by<HTMLElement>(page,".at-about-diagram");
  if(!title||!diagram)return;
  const icons=all<SVGSVGElement>(diagram,"svg");
  const joins=all<HTMLElement>(diagram,".at-diagram-line");

  return SplitText.create(title,{
    type:"words,lines",mask:compact?undefined:"lines",wordsClass:"at-split-word",autoSplit:true,
    onSplit(split){
      const tl=gsap.timeline({scrollTrigger:span("about",title,"clamp(top 89%)","clamp(top 43%)")});
      tl.fromTo(split.words,{x:0,yPercent:i=>i%2?29:-22,rotation:i=>i%2?-1.5:1.5},
        {x:0,yPercent:0,rotation:0,stagger:compact?.033:.051,duration:.56,ease:"power2.out"},0);
      tl.fromTo(joins,{scaleX:compact?0:1,scaleY:compact?1:0},
        {scaleX:1,scaleY:1,transformOrigin:"top left",stagger:.18,duration:.31,ease:"none"},.17)
        .fromTo(icons,{scale:.62,rotation:i=>i%2?-30:30},
          {scale:1,rotation:0,stagger:.13,duration:.43,ease:"power2.out"},.16);
      return tl;
    },
  });
}

/** Capture alternate arrangement and scrub Flip's playhead: GreenSock vYMzKZx. */
function animateDomains(page:HTMLElement, compact:boolean){
  const drawing=by<HTMLElement>(page,".at-domain-drawing");
  const panel=by<HTMLElement>(page,".at-domain-panel");
  if(!drawing||!panel)return;
  const pieces=all<HTMLElement>(drawing,"[data-at-domain-piece]");
  if(!pieces.length)return;
  if(compact){
    return gsap.timeline({scrollTrigger:span("domains",panel,"clamp(top 91%)","clamp(top 48%)")})
      .fromTo(pieces,{scale:.64,rotation:i=>i===0?-25:i===1?20:-10},
        {scale:1,rotation:i=>i===0?0:i===1?22:-22,stagger:.09,duration:.67,ease:"power2.out"});
  }
  // This only measures decorative geometry; it never moves the real tab rail
  // or changes the selected domain. React may swap the icon inside its wrapper.
  drawing.dataset.atDomainSeed="";
  const packed=Flip.getState(pieces);
  delete drawing.dataset.atDomainSeed;
  const flip=Flip.to(packed,{targets:pieces,scale:true,paused:true,ease:"none",simple:true});
  const tl=gsap.timeline({scrollTrigger:span("domains",panel,"clamp(top 87%)","clamp(top 39%)")});
  return tl.fromTo(flip,{progress:1},{progress:0,duration:1,ease:"none"});
}

/** Draw and follow the same path, as in GreenSock WNjWLXe. Only real years are used. */
function animateJourney(page:HTMLElement, compact:boolean){
  const section=by<HTMLElement>(page,"#journey");
  const route=by<SVGPathElement>(page,"[data-at-journey-line]");
  const guide=by<SVGPathElement>(page,"[data-at-journey-guide]");
  const pointer=by<SVGCircleElement>(page,"[data-at-journey-marker]");
  if(!section||!route||!guide||!pointer)return;
  const chron=all<HTMLElement>(section,"[data-at-year-digit]");
  const milestones=all<HTMLElement>(section,"[data-at-milestone-copy]");
  const tl=gsap.timeline({scrollTrigger:span("journey",section,"clamp(top 84%)","clamp(top 32%)")});
  tl.fromTo(route,{drawSVG:0},{drawSVG:"100%",duration:1,ease:"none"},0)
    .fromTo(pointer,{opacity:0},{opacity:1,duration:.12,ease:"none"},.02)
    .to(pointer,{motionPath:{path:guide,align:guide,alignOrigin:[.5,.5],autoRotate:false},duration:1,ease:"none"},0)
    .to(pointer,{opacity:0,duration:.11,ease:"none"},.89)
    .fromTo(chron,{yPercent:compact?40:78,rotation:i=>i%2?12:-12},
      {yPercent:0,rotation:0,stagger:.073,duration:.53,ease:"power2.out"},.13)
    .fromTo(milestones,{x:compact?6:18,y:compact?5:13},
      {x:0,y:0,stagger:.10,duration:.49,ease:"none"},.38);
  return tl;
}

function titleMotion(profile:Profile, index:number, compact:boolean):gsap.TweenVars{
  const d=compact?.55:1, sign=index%2?1:-1;
  switch(profile){
    case "events": return {x:sign*13*d,yPercent:sign*41*d,scaleY:.76,rotation:sign*8*d};
    case "team": return {x:sign*23*d,yPercent:sign*33*d,rotation:sign*7*d};
    case "partners": return {yPercent:sign*14*d,scaleX:.80,opacity:.88};
    case "gallery": return {yPercent:38*d,rotationX:sign*61*d,transformPerspective:440,scaleY:.75};
    case "contact": return {x:sign*19*d,yPercent:55*d,rotation:sign*6*d};
    case "footer": return {xPercent:sign*31*d,scaleY:.57,yPercent:index%2?17:-20};
  }
}

function arrangeTitle(title:HTMLElement, profile:Profile, compact:boolean){
  const chars=profile==="events"||profile==="gallery"||profile==="footer";
  const type=chars?"chars,words":"words";
  return SplitText.create(title,{type,wordsClass:"at-split-word",charsClass:"at-split-char",mask:chars&&!compact?"words":undefined,aria:"auto",
    onSplit(split){
      const selection=chars?split.chars:split.words;
      const tl=gsap.timeline({scrollTrigger:span(profile,title,profile==="footer"?"clamp(top bottom)":"clamp(top 93%)",profile==="footer"?"max":"clamp(top 58%)")});
      selection.forEach((node,i)=>tl.fromTo(node,
        titleMotion(profile,i,compact),{...face,duration:.67,ease:"power2.out"},i*(compact?.043:.077)));
      if(profile==="partners"){
        const outer=title.closest(".at-partners");
        if(outer)tl.fromTo([outer,outer.nextElementSibling].filter(Boolean),{"--at-partner-stroke":0},{"--at-partner-stroke":1,duration:.62,ease:"none"},.21);
      }
      if(profile==="contact"){
        const close=title.closest(".at-contact");
        if(close)tl.fromTo(close,{"--at-close-stroke":0},{"--at-close-stroke":1,duration:.49,ease:"none"},.25);
      }
      return tl;
    },
  });
}

/** Scroll-driven artwork rail only when real event cards overflow. Native inputs retain priority. */
function connectEventRail(page:HTMLElement){
  const rail=by<HTMLElement>(page,".at-event-rail");
  const section=rail?.closest<HTMLElement>("#events");
  if(!rail||!section||rail.children.length<2||rail.scrollWidth<=rail.clientWidth+8)return;
  const startLeft=rail.scrollLeft;
  let manual=false;
  let travel=rail.scrollWidth-rail.clientWidth;
  const takeOver=()=>{manual=true;delete rail.dataset.atStoryRail;};
  const release=()=>{manual=rail.contains(document.activeElement);if(!manual)rail.dataset.atStoryRail="";};
  const wheel=(event:WheelEvent)=>{if(event.shiftKey||Math.abs(event.deltaX)>Math.abs(event.deltaY))takeOver();};
  section.addEventListener("pointerdown",takeOver);
  section.addEventListener("focusin",takeOver);
  rail.addEventListener("wheel",wheel,{passive:true});
  const playhead={p:0};
  gsap.to(playhead,{p:1,ease:"none",scrollTrigger:{
    ...span("events-media",rail,"clamp(top 88%)","clamp(bottom 35%)"),
    onRefresh:()=>{travel=rail.scrollWidth-rail.clientWidth;},
    onEnter:release,onEnterBack:release,onLeave:()=>delete rail.dataset.atStoryRail,
    onLeaveBack:()=>delete rail.dataset.atStoryRail,
  },onUpdate:()=>{
    if(!manual)rail.scrollLeft=travel*playhead.p;
  }});
  return ()=>{
    section.removeEventListener("pointerdown",takeOver);
    section.removeEventListener("focusin",takeOver);
    rail.removeEventListener("wheel",wheel);
    delete rail.dataset.atStoryRail;
    rail.scrollLeft=startLeft;
  };
}

export function installScrollChapters(page:HTMLElement, compact:boolean){
  const cleanups:(()=>void)[]=[];
  // Register local context so reverting matchMedia removes all progress triggers.
  const ctx=gsap.context(()=>{
    const about=animateAbout(page,compact);
    if(about)cleanups.push(()=>about.revert());
    animateDomains(page,compact);
    animateJourney(page,compact);
    const selectors:Record<Profile,string>={
      events:"#at-events-title",team:"#at-team-title",partners:".at-partner-head h2",
      gallery:"#at-gallery-title",contact:"#at-contact-title",footer:".at-footer strong",
    };
    (Object.entries(selectors) as [Profile,string][]).forEach(([profile,selector])=>{
      const title=by<HTMLElement>(page,selector);
      if(title){const split=arrangeTitle(title,profile,compact);cleanups.push(()=>split.revert());}
    });
    if(!compact){
      const rail=connectEventRail(page);
      if(rail)cleanups.push(rail);
    }
  },page);
  return ()=>{ctx.revert();cleanups.reverse().forEach(clean=>clean());};
}

export function animatePortraits(root:HTMLElement){
  const portraits=all<HTMLElement>(root,"[data-at-portrait]");
  if(!portraits.length)return;
  return gsap.timeline({scrollTrigger:span("portraits",root,"clamp(top 84%)","clamp(top 39%)")})
    .fromTo(portraits,{x:i=>i%2?24:-24,scale:.92,clipPath:i=>i%2?"inset(0 23% 0 0)":"inset(0 0 0 23%)"},
      {x:0,scale:1,clipPath:"inset(0 0 0 0)",stagger:.11,duration:.72,ease:"power2.out"});
}
