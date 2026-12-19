import { gsap, ScrollTrigger, SplitText } from "@/components/atlas/motion";

const groupSelector = "[data-atc-reveal-group]";
const trigger = { start: "top bottom", once: true, toggleActions: "play none none none" } as const;
const headingDuration = 1.22;
const beat = .10;
const clearTransform = "transform,opacity,transformOrigin";

export function installContactReveals(root:HTMLElement) {
  const compact=matchMedia("(max-width: 760px)").matches;
  const ctx=gsap.context(()=>{},root);
  const seen=new WeakSet<HTMLElement>();
  const splits=new Set<ReturnType<typeof SplitText.create>>();
  let live=true;
  function mayReveal(item:HTMLElement) {
    if(seen.has(item))return false;
    seen.add(item);
    return item.getBoundingClientRect().bottom>0&&!item.contains(document.activeElement);
  }

  function heading(item:HTMLElement) {
    // Split only as the heading enters. Restore its semantic DOM after the
    // reveal, so later font or viewport changes can reflow the original text.
    const split=SplitText.create(item,{type:"lines",mask:"lines",linesClass:"atc-editorial-line",aria:"auto"});
    splits.add(split);
    for(const mask of split.masks){
      const style=(mask as HTMLElement).style;
      // Give descending letters and the small rotation room without changing
      // the height or width of the text block.
      style.paddingBlock=".13em";
      style.marginBlock="-.13em";
      style.paddingInline=".055em";
      style.marginInline="-.055em";
    }
    gsap.fromTo(split.lines,{yPercent:105,rotation:2,transformOrigin:"left bottom"},{
      yPercent:0,rotation:0,duration:headingDuration,stagger:beat,ease:"power4.out",
      onComplete:()=>{split.revert();splits.delete(split);},
    });
  }

  function card(slot:HTMLElement,delay:number) {
    // The grid slot is the entrance surface. Hover and cloth-wave transforms
    // still belong to the article/portrait inside it.
    gsap.fromTo(slot,{y:compact?28:45,rotationX:compact?3:7,scale:.96,opacity:0,
      transformPerspective:1200,transformOrigin:"center bottom"},{
      y:0,rotationX:0,scale:1,opacity:1,delay,duration:compact?1.10:1.20,ease:"power3.out",
      clearProps:clearTransform,
    });
  }

  function support(item:HTMLElement,delay:number) {
    const visual=item.classList.contains("atc-map");
    gsap.fromTo(item,visual?{scale:.98,opacity:.68}:{y:20,opacity:.62},visual?{
      scale:1,opacity:1,delay,duration:.94,ease:"power3.out",clearProps:clearTransform,
    }:{y:0,opacity:1,delay,duration:.90,ease:"power3.out",clearProps:clearTransform});
  }

  function watch(items:HTMLElement[],cards:boolean) {
    if(!items.length)return;
    const enter=(entries:Element[])=>{
      if(!live)return;
      ctx.add(()=>{
        const rowSlots=new Map<HTMLElement,Map<number,number>>();
        // Measure all resting rows before writing any transform or splitting
        // any headings. offsetTop is unaffected by hover and entrance poses.
        const eligible=(entries as HTMLElement[]).filter(mayReveal);
        const rows=eligible.map(item=>({item,row:item.offsetTop,grid:item.parentElement}));
        rows.forEach(({item,row,grid})=>{
          if(cards&&grid){
            let slots=rowSlots.get(grid);
            if(!slots){slots=new Map();rowSlots.set(grid,slots);}
            const index=slots.get(row)??0;
            slots.set(row,index+1);
            card(item,index*beat);
          }else if(/^H[2-6]$/.test(item.tagName)){
            heading(item);
          }else{
            support(item,item.previousElementSibling?.matches("h2,h3") ? beat : 0);
          }
        });
      });
    };
    ScrollTrigger.batch(items,{...trigger,interval:.026,onEnter:enter,onEnterBack:enter});
  }

  ctx.add(()=>{
    const intro=root.querySelector<HTMLElement>(".atc-intro > .at-container");
    const html=document.documentElement;
    const entry=html.getAttribute("data-at-interior-entry");
    if(intro&&entry!=="skip"&&!location.hash&&scrollY<90){
      // The colored tagline already has responsive masks. Preserve its wraps
      // and timing by treating spans on the same visual line as one reveal.
      const title=Array.from(intro.querySelectorAll<HTMLElement>("[data-atc-enter]"));
      const lineTops=Array.from(new Set(title.map(item=>item.parentElement!.offsetTop))).sort((a,b)=>a-b);
      const positions=title.map(item=>lineTops.indexOf(item.parentElement!.offsetTop));
      const copy=intro.querySelector<HTMLElement>("[data-atc-intro]");
      const timeline=gsap.timeline({defaults:{ease:"power4.out"}});
      title.forEach((item,i)=>timeline.fromTo(item,
        {yPercent:105,rotation:2,transformOrigin:"left bottom"},
        {yPercent:0,rotation:0,duration:headingDuration,clearProps:clearTransform},positions[i]*beat));
      if(copy)timeline.fromTo(copy,{y:20,opacity:.62},
        {y:0,opacity:1,duration:.90,ease:"power3.out",clearProps:clearTransform},.21);
    }
    // Hand off the static first-paint mask only after the timeline owns it.
    html.removeAttribute("data-at-interior-entry");

    root.querySelectorAll<HTMLElement>(groupSelector).forEach(group=>{
      const items=Array.from(group.querySelectorAll<HTMLElement>("[data-atc-reveal]"))
        .filter(item=>item.closest(groupSelector)===group);
      const isCard=(item:HTMLElement)=>item.getAttribute("data-atc-reveal")==="card";
      watch(items.filter(isCard),true);
      watch(items.filter(item=>!isCard(item)),false);
    });
  });

  return ()=>{
    live=false;
    ctx.revert();
    for(const split of splits)split.revert();
    splits.clear();
  };
}
