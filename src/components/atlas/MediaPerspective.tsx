import type { ReactNode } from "react";

/** Existing real imagery only. Gallery Flip owns the card; portrait reveal
 * owns this outer image box; hover owns the nested image planes. */
export function MediaPerspective({children,portrait=false}:{children:ReactNode;portrait?:boolean}){
  return <span className="at-media-perspective" data-at-core-surface="media" data-at-portrait={portrait?"":undefined}>
    <span data-at-pose><span data-at-follow><span data-at-core-leaf>{children}</span></span></span>
  </span>;
}
