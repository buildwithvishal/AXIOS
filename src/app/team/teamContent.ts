import { studentCoordinators } from "@/app/contact/details";

export type TeamMember={
  id:string;
  name:string;
  designation?:string;
  portrait:string;
  phone?:string;
  domain?:string;
  email?:string;
  linkedIn?:string;
  placeholder?:boolean;
};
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
  {id:"coordinators",title:"Coordinators",motion:"pair",members:studentCoordinators.map(person=>({...person}))},
  {id:"leads",title:"Leads",motion:"wave",description:"Profiles are placeholders until the roster is published.",members:temporary("Lead",12)},
  {id:"assistant-leads",title:"Assistant Leads",motion:"wave",members:temporary("Assistant Lead",12)},
  {id:"representatives",title:"Representatives",motion:"wave",members:temporary("Representative",10)},
];

