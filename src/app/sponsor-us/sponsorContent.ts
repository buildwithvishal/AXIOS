import { assistantLeads, axiosLeads, type TeamMember } from "@/data/axiosMembers";

// Add verified sponsors here when partner assets are approved.
export const sponsorEntries:readonly {id:string;name:string;logo:string}[] = [];

export type OutreachMember = TeamMember & { designation:string };

// Match the Team roster roles; format only the labels shown on this page.
export const outreachGroups = [
  {id:"lead",label:"PR & Outreach Lead",members:axiosLeads
    .filter(member=>member.designation==="PR/Outreach Lead")
    .map(member=>({...member, designation:"PR & Outreach Lead"}))},
  {id:"executives",label:"PR & Outreach Executives",members:assistantLeads
    .filter(member=>member.designation==="PR/Outreach Executive")
    .map(member=>({...member, designation:"PR & Outreach Executive"}))},
] as const;
