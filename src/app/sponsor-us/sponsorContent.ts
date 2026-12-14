import { outreachLead, type TeamMember } from "@/data/axiosMembers";

// Explicit placeholders only. Replace these arrays with approved partners and team details.
export const sponsorPlaceholders = [
  {id:"slot-1",name:"Sponsor placeholder 1",logo:"/sponsor-us/mark-1.svg"},
  {id:"slot-2",name:"Sponsor placeholder 2",logo:"/sponsor-us/mark-2.svg"},
  {id:"slot-3",name:"Sponsor placeholder 3",logo:"/sponsor-us/mark-3.svg"},
] as const;

export type OutreachMember = TeamMember & { designation:string };

const placeholder=(designation:"Lead"|"Assistant Lead",count:number):OutreachMember[] =>
  Array.from({length:count},(_,i)=>({
    id:designation.toLowerCase().replace(" ","-")+"-"+(i+1),
    name:designation+" "+(i+1),
    designation,
    portrait:"/contact/portrait-placeholder-"+(i%2+1)+".svg",
  }));

export const outreachGroups = [
  {id:"leads",title:"Leads",members:[outreachLead,...placeholder("Lead",2).slice(1)]},
  {id:"assistant-leads",title:"Assistant Leads",members:placeholder("Assistant Lead",3)},
] as const;

