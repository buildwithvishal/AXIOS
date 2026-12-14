import { assistantLeads, axiosLeads, representatives, studentCoordinators, type TeamMember } from "@/data/axiosMembers";
type TeamGroup={
  id:string;
  title:string;
  description?:string;
  motion:"static"|"pair"|"wave";
  members:TeamMember[];
};

// Keep temporary portraits non-identifying. Replace these records with approved club information.
const temporary=(role:string,count:number):TeamMember[] => Array.from({length:count},(_,i)=>({
  id:role.toLowerCase().replaceAll(" ","-")+"-"+(i+1),
  name:role+" "+String(i+1).padStart(2,"0"),
  designation:role,
  portrait:"/contact/portrait-placeholder-"+(i%2+1)+".svg",
  placeholder:true,
}));

export const team:TeamGroup[]=[
  {id:"faculty",title:"Faculty Coordinators",motion:"static",members:temporary("Faculty Coordinator",1)},
  {id:"coordinators",title:"Coordinators",motion:"pair",members:studentCoordinators},
  {id:"leads",title:"Leads",motion:"wave",description:"Profiles are placeholders until the roster is published.",members:[...axiosLeads]},
  {id:"assistant-leads",title:"Assistant Leads",motion:"wave",members:[...assistantLeads]},
  {id:"representatives",title:"Representatives",motion:"wave",members:[...representatives]},
];

