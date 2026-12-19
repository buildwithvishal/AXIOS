"use client";

import { milestones } from "./content";

export function Journey() {
  return <section id="journey" className="at-section at-journey" data-atc-reveal-group aria-labelledby="at-journey-title"><div className="at-container at-journey-layout">
    <div><h2 id="at-journey-title" data-atc-reveal>Our history</h2></div>
    <div className="at-timeline"><svg data-speed="clamp(.985)" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true"><path d="M6 0v100" stroke="#b7d4de"/><path data-at-journey-line d="M6 0v100" stroke="#417c99" strokeWidth="2"/><path data-at-journey-guide d="M6 4V96" fill="none" stroke="none"/><circle data-at-journey-marker cx="6" cy="4" r="2.7" fill="#245c70"/></svg>
      <ol>{milestones.map(m=><li key={m.id}><time aria-label={m.date}>{Array.from(m.date,(digit,i)=><span aria-hidden="true" key={i} data-at-year-digit>{digit}</span>)}</time><div data-at-milestone-copy data-atc-reveal><h3>{m.title}</h3><p>{m.description}</p></div></li>)}</ol>
    </div>
  </div></section>;
}
