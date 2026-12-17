import { assistantLeads, axiosLeads, representatives, teamCoordinators, type TeamMember } from "@/data/axiosMembers";
type TeamGroup={
  id:string;
  title:string;
  description?:string;
  motion:"static"|"pair"|"wave";
  members:TeamMember[];
};

export const team:TeamGroup[]=[
  {id:"coordinators",title:"Core Team",motion:"pair",members:[...teamCoordinators]},
  {id:"leads",title:"Leads",motion:"wave",members:[...axiosLeads]},
  {id:"assistant-leads",title:"Assistant Leads",motion:"wave",members:[...assistantLeads]},
  {id:"representatives",title:"Representatives",motion:"wave",members:[...representatives]},
];

