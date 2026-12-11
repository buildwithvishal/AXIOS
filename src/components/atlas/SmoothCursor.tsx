"use client";

/** Magic UI Smooth Cursor, MIT (see licenses/magic-ui.md).
 * Source: https://magicui.design/r/smooth-cursor.json
 * Retains the registry's Motion springs, velocity measurement and
 * shortest-angle accumulation. Uses the already installed framer-motion. */
import { useRef } from "react";
import { motion as Motion, useSpring } from "framer-motion";
import { gsap, useGSAP } from "./motion";

const fineMotion="(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)";
const controls='a[href],button,[role="button"],[role="tab"],summary';
const native='input,textarea,select,option,label,[contenteditable]:not([contenteditable="false"]),[role="textbox"],[role="slider"],[data-native-cursor],audio,video,iframe,dialog';
const text='p,h1,h2,h3,h4,h5,h6,li,pre,code,[data-selectable]';

type Position={x:number;y:number};

function GlassPrism(){
  // The tip is at (0,0), so the hit point is the prism apex at every angle.
  return <svg className="at-prism-svg" width="17" height="24" viewBox="-8.5 -1 17 24" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="at-prism-glass" x1="-7" y1="1" x2="10" y2="20" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f8feff" stopOpacity=".98"/><stop offset=".50" stopColor="#b8e9f6" stopOpacity=".96"/><stop offset="1" stopColor="#62aec4" stopOpacity=".96"/>
      </linearGradient>
    </defs>
    <path d="M 0 0 Q .9 .03 1.3 1.1 L 7.6 19.1 Q 8.1 21 6.1 20.7 L 0 18.5 L -6.1 20.7 Q -8.1 21 -7.6 19.1 L -1.3 1.1 Q -.9 .03 0 0 Z" fill="url(#at-prism-glass)" stroke="#244a5b" strokeWidth="1.12" strokeLinejoin="round"/>
    <path d="M0 1.9 L0 16.6 L-5.7 18.7 L-1.06 3.8" fill="#e8f8fd" fillOpacity=".53"/>
    <path d="M0 2.1 L0 16.65 L5.75 18.7" stroke="#ffffff" strokeOpacity=".74" strokeWidth=".8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
}

export function SmoothCursor(){
  const root=useRef<HTMLDivElement>(null),halo=useRef<HTMLSpanElement>(null),press=useRef<HTMLDivElement>(null);
  const lastMousePos=useRef<Position>({x:0,y:0});
  const lastUpdateTime=useRef(0),previousAngle=useRef(0),accumulatedRotation=useRef(0);
  const velocity=useRef<Position>({x:0,y:0});
  const cursorX=useSpring(0,{damping:51,stiffness:1280,mass:.28,restDelta:.01});
  const cursorY=useSpring(0,{damping:51,stiffness:1280,mass:.28,restDelta:.01});
  const rotation=useSpring(0,{damping:43,stiffness:450,mass:.42,restDelta:.12});
  const scale=useSpring(1,{damping:33,stiffness:460,mass:.40,restDelta:.002});

  useGSAP((_,contextSafe)=>{
    if(!contextSafe)return;
    const node=root.current,ring=halo.current,feedback=press.current;
    if(!node||!ring||!feedback)return;
    const mm=gsap.matchMedia();
    mm.add(fineMotion,()=>{
      let shown=false,dragging=false,down=false,hovered=false,known=false,raf=0;
      let pending:MouseEvent|PointerEvent|DragEvent|null=null;
      let settle:ReturnType<typeof setTimeout>|undefined;
      let pressTween:gsap.core.Tween|null=null;
      const ringOpacity=gsap.quickTo(ring,"opacity",{duration:.23,ease:"power2.out"});
      const ringSize=gsap.quickTo(ring,"scale",{duration:.26,ease:"power3.out"});
      const pressed=contextSafe((active:boolean)=>{
        pressTween?.kill();
        pressTween=gsap.to(feedback,{scale:active?.82:1,duration:active?.11:.22,ease:"power3.out",overwrite:true});
      });
      const state=(interactive:boolean)=>{
        if(!shown)return;
        const next=dragging?"drag":down?"press":interactive?"hover":"idle";
        node.dataset.atCursorState=next;
        ringOpacity(dragging?.85:interactive?.76:0);
        ringSize(dragging?1.38:interactive?1:.55);
      };
      const hide=()=>{
        if(raf)cancelAnimationFrame(raf);
        raf=0;pending=null;known=false;dragging=false;down=false;hovered=false;lastUpdateTime.current=0;
        if(settle)clearTimeout(settle);
        if(!shown)return;
        shown=false;
        document.documentElement.removeAttribute("data-at-prism-visible");
        node.removeAttribute("data-at-cursor-state");
        node.style.visibility="hidden";
        scale.jump(1);
        pressed(false);
        ringOpacity(0);ringSize(.55);
      };
      const eligible=(el:Element|null)=>{
        if(!el?.closest(".at-site")||el.closest(native))return false;
        if(el.closest(controls))return true;
        if(el.closest(text))return false;
        const natural=getComputedStyle(el).cursor;
        return !/^(text|vertical-text|not-allowed|wait|progress|col-resize|row-resize|[nesw]+-resize|zoom-in|zoom-out|help)$/.test(natural);
      };
      const move=(e:MouseEvent|PointerEvent|DragEvent)=>{
        if("pointerType" in e&&e.pointerType&&e.pointerType!=="mouse"){hide();return;}
        const currentPos={x:e.clientX,y:e.clientY};
        const hit=document.elementFromPoint(currentPos.x,currentPos.y);
        if(currentPos.x<0||currentPos.y<0||currentPos.x>=document.documentElement.clientWidth||currentPos.y>=innerHeight||!eligible(hit)||(e.buttons===1&&!window.getSelection()?.isCollapsed&&!!window.getSelection()?.toString())){
          hide();return;
        }
        known=true;
        const currentTime=performance.now(),deltaTime=currentTime-lastUpdateTime.current;
        if(shown&&deltaTime>0)velocity.current={x:(currentPos.x-lastMousePos.current.x)/deltaTime,y:(currentPos.y-lastMousePos.current.y)/deltaTime};
        else velocity.current={x:0,y:0};
        lastUpdateTime.current=currentTime;lastMousePos.current=currentPos;
        // Preserve spring tracking for small moves, catch a very large jump
        // so the apex never travels slowly from the previous hit point.
        const far=Math.hypot(cursorX.get()-e.clientX,cursorY.get()-e.clientY)>56;
        if(!shown||far){cursorX.jump(currentPos.x);cursorY.jump(currentPos.y);}
        else{cursorX.set(currentPos.x);cursorY.set(currentPos.y);}
        if(!shown){
          shown=true;
          previousAngle.current=0;accumulatedRotation.current=0;rotation.jump(0);scale.jump(1);
          node.style.visibility="visible";
          document.documentElement.setAttribute("data-at-prism-visible","");
        }
        const speed=Math.hypot(velocity.current.x,velocity.current.y);
        if(speed>.1){
          const currentAngle=Math.atan2(velocity.current.y,velocity.current.x)*180/Math.PI+90;
          let angleDiff=currentAngle-previousAngle.current;
          if(angleDiff>180)angleDiff-=360;
          if(angleDiff< -180)angleDiff+=360;
          accumulatedRotation.current+=angleDiff;
          previousAngle.current=currentAngle;
          rotation.set(accumulatedRotation.current);
          scale.set(gsap.utils.clamp(.86,.97,1-speed*.035));
          if(settle)clearTimeout(settle);
          settle=setTimeout(()=>scale.set(1),150);
        }
        const live=hit?.closest(controls);
        hovered=!!live&&!live.matches("[disabled],[aria-disabled='true']");
        state(hovered);
      };
      const queue=(e:PointerEvent|DragEvent)=>{
        pending=e;
        if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(pending)move(pending);});
      };
      const downMotion=(e:PointerEvent)=>{if(!shown||e.button!==0||e.pointerType!=="mouse")return;down=true;pressed(true);state(hovered);};
      // Native drag takes over pointer events and fires pointercancel/leave.
      const cancel=()=>{if(!dragging)hide();};
      const up=()=>{if(!down)return;down=false;pressed(false);state(hovered);};
      const dragStart=(e:DragEvent)=>{
        if(!shown||!(e.target instanceof HTMLElement)||(e.target.draggable!==true&&e.target.tagName!=="IMG"))return;
        dragging=true;pressed(true);state(hovered);
      };
      const dragEnd=()=>{if(!dragging)return;dragging=false;down=false;pressed(false);state(hovered);};
      const dragOver=(e:DragEvent)=>{if(dragging)queue(e);};
      const retarget=()=>{
        if(!known||!shown||dragging)return;
        const hit=document.elementFromPoint(lastMousePos.current.x,lastMousePos.current.y);
        if(!eligible(hit))hide();
        else{const control=hit?.closest(controls);const next=!!control&&!control.matches("[disabled],[aria-disabled='true']");if(next!==hovered){hovered=next;state(next);}}
      };
      const onKeys=(e:KeyboardEvent)=>{if(e.key==="Tab"||e.key==="Escape")hide();};
      window.addEventListener("pointermove",queue,{passive:true});
      window.addEventListener("pointerdown",downMotion,{passive:true});
      window.addEventListener("pointerup",up,{passive:true});
      window.addEventListener("pointercancel",cancel);
      document.documentElement.addEventListener("pointerleave",cancel);
      window.addEventListener("blur",hide);
      window.addEventListener("scroll",retarget,{passive:true});
      window.addEventListener("axios-scroll-frame",retarget);
      window.addEventListener("keydown",onKeys);
      window.addEventListener("dragstart",dragStart,{passive:true});
      window.addEventListener("dragover",dragOver,{passive:true});
      window.addEventListener("dragend",dragEnd);
      return ()=>{
        window.removeEventListener("pointermove",queue);
        window.removeEventListener("pointerdown",downMotion);
        window.removeEventListener("pointerup",up);
        window.removeEventListener("pointercancel",cancel);
        document.documentElement.removeEventListener("pointerleave",cancel);
        window.removeEventListener("blur",hide);
        window.removeEventListener("scroll",retarget);
        window.removeEventListener("axios-scroll-frame",retarget);
        window.removeEventListener("keydown",onKeys);
        window.removeEventListener("dragstart",dragStart);
        window.removeEventListener("dragover",dragOver);
        window.removeEventListener("dragend",dragEnd);
        cancelAnimationFrame(raf);if(settle)clearTimeout(settle);
        pressTween?.kill();
        document.documentElement.removeAttribute("data-at-prism-visible");
        node.removeAttribute("data-at-cursor-state");
        node.style.visibility="hidden";
      };
    });
    return ()=>mm.revert();
  },{scope:root});

  return <Motion.div ref={root} className="at-prism-cursor" aria-hidden="true" style={{x:cursorX,y:cursorY}}>
    <span ref={halo} className="at-prism-halo"/>
    <Motion.div className="at-prism-axis" style={{rotate:rotation,scale}}>
      <div ref={press} className="at-prism-press"><GlassPrism/></div>
    </Motion.div>
  </Motion.div>;
}
