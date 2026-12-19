export const siteNav = [
  ["top", "Home"],
  ["events", "Events"],
  ["team", "Team"],
  ["sponsors", "Sponsor Us"],
  ["gallery", "Gallery"],
  ["contact", "Contact Us"],
] as const;

export type SiteNavId = (typeof siteNav)[number][0];

export function siteHref(id:SiteNavId) {
  if (id==="top") return "/";
  if (id==="contact") return "/contact";
  if (id==="team") return "/team";
  if (id==="sponsors") return "/sponsor-us";
  if (id==="gallery") return "/gallery";
  return "/#"+id;
}

