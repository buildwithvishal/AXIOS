import { gsap, motion, ScrollTrigger } from "@/components/atlas/motion";

const groupSelector = "[data-atc-reveal-group]";
const itemSelector = "[data-atc-reveal]";
const buffer = 32;
const reveal = { duration: .96, ease: "power2.out", stagger: .11 } as const;
const playedIntros = new WeakSet<Element>();
type Reveal = { tween: gsap.core.Animation; armed: boolean };

export function installContactReveals(root:HTMLElement) {
  const compact=matchMedia("(max-width: 760px)").matches;
  const states=new Map<Element,Reveal>();
  const initialStyles=new Map<HTMLElement,Array<[string,string,string]>>();
  const remember=(item:HTMLElement,properties:string[])=>{
    initialStyles.set(item,properties.map(property=>[
      property,item.style.getPropertyValue(property),item.style.getPropertyPriority(property),
    ]));
  };
  let live=true;
  const outside=(item:Element)=>{
    const {top,bottom}=item.getBoundingClientRect();
    return bottom<=-4||top>=innerHeight+4;
  };
  const arm=(item:Element)=>{
    const state=states.get(item);
    if(!live||!state||state.armed)return;
    if(!outside(item)){
      // The desktop scroll target can reach the line before the pixels do.
      exitObserver.observe(item);
      return;
    }
    exitObserver.unobserve(item);
    // Re-arm without hiding anything offscreen or on a rapid reversal.
    state.tween.pause().totalProgress(1);
    state.armed=true;
  };
  const exitObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(!entry.isIntersecting)arm(entry.target);
  },{rootMargin:"4px 0px"});

  const ctx=gsap.context(()=>{
    const enter=(items:Element[],triggers:ScrollTrigger[])=>{
      if(!live)return;
      let slot=0;
      const rowSlots=new Map<HTMLElement,Map<number,number>>();
      items.forEach((item,i)=>{
        const state=states.get(item);
        if(!state||!triggers[i]?.isActive)return;
        exitObserver.unobserve(item);
        if(!state.armed||item.contains(document.activeElement))return;
        const {top,bottom}=item.getBoundingClientRect();
        // A scroll jump can cross both lines between frames.
        if(bottom<-(buffer+24)||top>innerHeight+buffer+64)return;
        state.armed=false;
        const card=item instanceof HTMLElement&&item.hasAttribute("data-att-wave-slot")?item:null;
        const grid=card?.parentElement;
        if(card&&grid){
          // Read the resting grid row, independent of reveal and hover transforms.
          let rows=rowSlots.get(grid);
          if(!rows){rows=new Map();rowSlots.set(grid,rows);}
          const row=card.offsetTop;
          const index=rows.get(row)??0;
          rows.set(row,index+1);
          state.tween.delay(index*reveal.stagger).restart(true);
        }else state.tween.delay(slot++*reveal.stagger).restart(true);
      });
    };
    const leave=(items:Element[],triggers:ScrollTrigger[])=>{
      if(!live)return;
      items.forEach((item,i)=>{if(!triggers[i]?.isActive)arm(item);});
    };
    const watch=(items:HTMLElement[],batchMax=4)=>{
      if(!items.length)return;
      ScrollTrigger.batch(items,{
        start:"top bottom+="+buffer,
        end:"bottom top-="+buffer,
        interval:.035,
        batchMax,
        onEnter:enter,
        onEnterBack:enter,
        onLeave:leave,
        onLeaveBack:leave,
      });
    };

    const intro=root.querySelector<HTMLElement>(".atc-intro > .at-container");
    const html=document.documentElement;
    const entry=html.getAttribute("data-at-interior-entry");
    // Release CSS and seed GSAP synchronously before the next paint.
    html.removeAttribute("data-at-interior-entry");
    if(intro&&!playedIntros.has(intro)&&entry!=="skip"&&!location.hash&&scrollY<90){
      const title=Array.from(intro.querySelectorAll<HTMLElement>("[data-atc-enter]"));
      const copy=intro.querySelector<HTMLElement>("[data-atc-intro]");
      // Masks on the same rendered line move together without changing wraps.
      const lineTops=title.map(item=>item.parentElement!.getBoundingClientRect().top);
      title.forEach(item=>remember(item,["transform"]));
      if(copy)remember(copy,["transform","opacity"]);
      gsap.set(title,{yPercent:108});
      if(copy)gsap.set(copy,{opacity:.42,y:20});
      const timeline=gsap.timeline({defaults:{ease:motion.settle},
        onComplete:()=>{playedIntros.add(intro);}});
      title.forEach((item,i)=>{
        timeline.to(item,{yPercent:0,duration:1.08,clearProps:"transform"},
          lineTops[i]-lineTops[0]>4 ? .15 : 0);
      });
      if(copy)timeline.to(copy,{opacity:1,y:0,duration:.86,clearProps:"transform,opacity"},.26);
    }else if(intro){
      playedIntros.add(intro);
    }

    // Team's two coordinators share one trigger and one timeline. Animate
    // their outer slots together; the inner card still owns reciprocal hover.
    root.querySelectorAll<HTMLElement>("[data-atc-reveal-pair]").forEach(pair=>{
      const sides=pair.querySelectorAll<HTMLElement>("[data-atc-reveal-side]");
      if(!sides.length)return;
      const timeline=gsap.timeline({paused:true,defaults:{ease:reveal.ease}});
      sides.forEach(item=>{
        remember(item,["transform","opacity"]);
        timeline.fromTo(item,{
          x:(item.dataset.atcRevealSide==="left"?-1:1)*(compact?27:52),opacity:.44,
        },{x:0,opacity:1,duration:reveal.duration,immediateRender:false,clearProps:"transform,opacity"},0);
      });
      states.set(pair,{tween:timeline,armed:true});
      ScrollTrigger.create({
        trigger:pair,
        start:"top bottom+="+buffer,
        end:"bottom top-="+buffer,
        onEnter:trigger=>enter([pair],[trigger]),
        onEnterBack:trigger=>enter([pair],[trigger]),
        onLeave:trigger=>leave([pair],[trigger]),
        onLeaveBack:trigger=>leave([pair],[trigger]),
      });
    });


    root.querySelectorAll<HTMLElement>(groupSelector).forEach(group=>{
      const items=Array.from(group.querySelectorAll<HTMLElement>(itemSelector));
      for(const item of items){
        remember(item,["transform","opacity"]);
        const tween=gsap.fromTo(item,{y:compact?20:26,opacity:.44},{
          y:0,opacity:1,duration:reveal.duration,ease:reveal.ease,
          paused:true,immediateRender:false,clearProps:"transform,opacity",
        });
        states.set(item,{tween,armed:true});
      }
      const gridItems=items.filter(item=>item.hasAttribute("data-att-wave-slot"));
      watch(items.filter(item=>!item.hasAttribute("data-att-wave-slot")));
      watch(gridItems,5);
    });
  },root);

  return ()=>{
    live=false;
    exitObserver.disconnect();
    ctx.revert();
    // Next can retain a hidden route. Clear any interrupted from-state there
    // without touching inline styles owned by hover or other interactions.
    for(const [item,properties] of initialStyles){
      for(const [name,value,priority] of properties){
        if(value)item.style.setProperty(name,value,priority);
        else item.style.removeProperty(name);
      }
    }
    states.clear();
    initialStyles.clear();
  };
}

