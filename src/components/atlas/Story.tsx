"use client";

import { ArrowUpRight, Braces, CircuitBoard, Compass } from "lucide-react";
import { milestones } from "./content";

export function About() {
  return <section id="about" className="at-section at-about" aria-labelledby="at-about-title"><div className="at-container at-ledger">
    <div className="at-about-main">
      <h2 id="at-about-title" data-at-editorial>A club for students<br/> who build together.</h2>
      <p>AXIOS is the student technology community at IIIT Bhopal. Our six domains give students room to explore a skill, work on an idea and share what they learn with each other.</p>
      <a href="#team" className="at-text-link">Meet the team <ArrowUpRight size={17}/></a>
    </div>
    <div className="at-about-diagram" data-at-core-surface="about" data-speed="clamp(.97)" aria-label="The club's approach: explore, build, share">
      <div><span className="at-about-pose" data-at-pose><span data-at-follow><span data-at-core-leaf><Compass size={20} strokeWidth={1.3}/></span></span></span><span>Explore</span></div><span className="at-diagram-line" aria-hidden="true"/><div><span className="at-about-pose" data-at-pose><span data-at-follow><span data-at-core-leaf><Braces size={20} strokeWidth={1.3}/></span></span></span><span>Build</span></div><span className="at-diagram-line" aria-hidden="true"/><div><span className="at-about-pose" data-at-pose><span data-at-follow><span data-at-core-leaf><CircuitBoard size={20} strokeWidth={1.3}/></span></span></span><span>Share</span></div>
    </div>
  </div></section>;
}

export function Journey() {
  return <section id="journey" className="at-section at-journey" aria-labelledby="at-journey-title"><div className="at-container at-journey-layout">
    <div><h2 id="at-journey-title">Our history</h2></div>
    <div className="at-timeline"><svg data-speed="clamp(.985)" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0v100" stroke="#b7d4de"/><path data-at-journey-line d="M6 0v100" stroke="#417c99" strokeWidth="2"/><path data-at-journey-guide d="M6 4V96" fill="none" stroke="none"/><circle data-at-journey-marker cx="6" cy="4" r="2.7" fill="#245c70"/></svg>
      <ol>{milestones.map(m=><li key={m.id}><time aria-label={m.date}>{Array.from(m.date,(digit,i)=><span aria-hidden="true" key={i} data-at-year-digit>{digit}</span>)}</time><div data-at-milestone-copy><h3>{m.title}</h3><p>{m.description}</p></div></li>)}</ol>
    </div>
  </div></section>;
}
