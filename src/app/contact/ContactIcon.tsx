import { Mail } from "lucide-react";

export function ContactIcon({type}:{type:"email"|"linkedin"|"instagram"}) {
  if(type==="email") return <Mail size={19} aria-hidden="true"/>;
  if(type==="instagram") return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
    <rect x="2.4" y="2.4" width="19.2" height="19.2" rx="5.4"/><circle cx="12" cy="12" r="4.35"/>
    <circle cx="17.55" cy="6.45" r="1.15" fill="currentColor" stroke="none"/>
  </svg>;
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M22.2 0H1.8C.81 0 0 .78 0 1.75v20.5C0 23.22.81 24 1.8 24h20.4c.99 0 1.8-.78 1.8-1.75V1.75C24 .78 23.19 0 22.2 0ZM7.12 20.45H3.56V9h3.56v11.45ZM5.34 7.44a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm15.1 13.01h-3.55v-5.57c0-1.33-.03-3.03-1.85-3.03-1.85 0-2.14 1.44-2.14 2.93v5.67H9.35V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.36-1.85c3.59 0 4.27 2.36 4.27 5.43v6.31Z"/>
  </svg>;
}

