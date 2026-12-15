// Approved AXIOS 2026–27 member folders. Photos are local website crops.
// The coordinator spelling follows the Drive folders; phone numbers follow the brief.
export type TeamMember = {
  id:string;
  name:string;
  designation?:string;
  domain?:string;
  portrait:string;
  hasPortrait?:boolean;
  phone?:string;
  email?:string;
  linkedIn?:string;
  placeholder?:boolean;
};

export const studentCoordinators = [
  { id:"rohit", name:"Rohit Meena", designation:"Coordinator", phone:"+91 7732839253", portrait:"/team/portraits/rohit-v2.webp", hasPortrait:true },
  { id:"atharv", name:"Atharv Agrawal", designation:"Coordinator", phone:"+91 7747849113", portrait:"/team/portraits/atharv-v2.webp", hasPortrait:true },
] satisfies (TeamMember & {phone:string})[];

// The first six entries follow the existing technical-domain order. Gen AI
// stays a separate role as supplied; no VLSI lead was provided.
export const axiosLeads = [
  { id:"vansh-parmar", name:"Vansh Parmar", designation:"Web Development Lead", domain:"Web Development", portrait:"/team/portraits/vansh-parmar.webp", hasPortrait:true },
  { id:"vishal-chaudhary", name:"Vishal Chaudhary", designation:"Web Devlopment Lead", domain:"Web Development", portrait:"/team/portraits/vishal-chaudhary-v2.webp", hasPortrait:true },
  { id:"aman-sharma", name:"Aman Sharma", designation:"App Development Lead", domain:"App Development", portrait:"/team/portraits/aman-sharma.webp", hasPortrait:true },
  { id:"devanshu-aslaliya", name:"DEVANSHU ASLALIYA", designation:"Cloud & DevOps Lead", domain:"Cloud & DevOps", portrait:"/team/portraits/devanshu-aslaliya.webp", hasPortrait:true },
  { id:"piyush-singh-suryawanshi", name:"Piyush Singh Suryawanshi", designation:"Data Science Lead", domain:"Data Science", portrait:"/team/portraits/piyush-singh-suryawanshi.webp", hasPortrait:true },
  { id:"harsh-saxena", name:"Harsh Saxena", designation:"AI/ML Lead", domain:"AI/ML", portrait:"/team/portraits/harsh-saxena.webp", hasPortrait:true },
  { id:"dhruv-bhola", name:"Dhruv Bhola", designation:"Research Lead", portrait:"/team/portraits/dhruv-bhola-v2.webp", hasPortrait:true },
  { id:"animesh-singh", name:"Animesh singh", designation:"Game Developer Lead", domain:"Game Development", portrait:"/team/portraits/animesh-singh.webp", hasPortrait:true },
  { id:"pulkit-meena", name:"Pulkit Meena", designation:"Design Lead", domain:"Design", portrait:"/team/portraits/pulkit-meena.webp", hasPortrait:true },
  { id:"nihar", name:"NIHAR", designation:"DSA Lead", domain:"DSA", portrait:"/team/portraits/nihar.webp", hasPortrait:true },
  { id:"anuj-shrivastava", name:"Anuj Shrivastava", designation:"Gen AI Lead", domain:"Gen AI", portrait:"/team/portraits/anuj-shrivastava.webp", hasPortrait:true },
  { id:"adarsh", name:"ADARSH", designation:"Gen AI Lead", domain:"Gen AI", portrait:"/team/portraits/adarsh.webp", hasPortrait:true },
  { id:"vivek-haldkar", name:"VIVEK HALDKAR", designation:"PR Lead", portrait:"/team/portraits/vivek-haldkar.webp", hasPortrait:true },
  { id:"vikram-yadav", name:"Vikram Yadav", designation:"Secretary", portrait:"/contact/portrait-placeholder-1.svg" },
  { id:"rohit-malviya", name:"Rohit Malviya", designation:"Treasurer", portrait:"/team/portraits/rohit-malviya.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];

export const outreachLead = axiosLeads.find(member=>member.id==="vivek-haldkar")!;

// Assistant Leads first, followed by members from the other teams in the same Drive folder.
export const assistantLeads = [
  { id:"rudra-mahajan", name:"Rudra Mahajan", designation:"Web Development Assistant Lead", domain:"Web Development", portrait:"/team/portraits/rudra-mahajan.webp", hasPortrait:true },
  { id:"app-development-assistant", name:"", designation:"App Development Assistant Lead", domain:"App Development", portrait:"/team/portraits/app-development-assistant.webp", hasPortrait:true },
  { id:"tanmay-jain", name:"Tanmay Jain", designation:"Cloud & DevOps Assistant Lead", domain:"Cloud & DevOps", portrait:"/team/portraits/tanmay-jain.webp", hasPortrait:true },
  { id:"satvik-sehgal", name:"Satvik Sehgal", designation:"Data Science Assistant Lead", domain:"Data Science", portrait:"/team/portraits/satvik-sehgal.webp", hasPortrait:true },
  { id:"nitin-kumar-patel", name:"Nitin Kumar Patel", designation:"AI/ML Assistant Lead", domain:"AI/ML", portrait:"/team/portraits/nitin-kumar-patel.webp", hasPortrait:true },
  { id:"anuska-das", name:"Anuska Das", designation:"Gen AI Assistant Lead", domain:"Gen AI", portrait:"/team/portraits/anuska-das.webp", hasPortrait:true },
  { id:"ananya-jain", name:"Ananya Jain", designation:"Gen AI Assistant Lead", domain:"Gen AI", portrait:"/team/portraits/ananya-jain.webp", hasPortrait:true },
  { id:"nishant-pratap-singh", name:"Nishant Pratap Singh", designation:"Research Assistant Lead", domain:"Research", portrait:"/team/portraits/nishant-pratap-singh.webp", hasPortrait:true },
  { id:"naman-mangla", name:"Naman Mangla", designation:"DSA Assistant Lead", domain:"DSA", portrait:"/team/portraits/naman-mangla.webp", hasPortrait:true },
  { id:"harivasudevan", name:"Harivasudevan", designation:"Game Development Assistant Lead", domain:"Game Development", portrait:"/team/portraits/harivasudevan.webp", hasPortrait:true },
  { id:"sammed-jain", name:"Sammed Jain", designation:"PR & Outreach Team", portrait:"/team/portraits/sammed-jain.webp", hasPortrait:true },
  { id:"garvit-sharma", name:"Garvit Sharma", designation:"PR & Outreach Team", portrait:"/team/portraits/garvit-sharma.webp", hasPortrait:true },
  { id:"daksh-meel", name:"Daksh Meel", designation:"PR & Outreach Team", portrait:"/team/portraits/daksh-meel.webp", hasPortrait:true },
  { id:"janadath-smitha", name:"Janadath Smitha", designation:"PR & Outreach Team", portrait:"/team/portraits/janadath-smitha.webp", hasPortrait:true },
  { id:"soumya-gour", name:"Soumya Gour", designation:"PR & Outreach Team", portrait:"/team/portraits/soumya-gour.webp", hasPortrait:true },
  { id:"animesh-video-editor", name:"Animesh", designation:"Video Editor", portrait:"/team/portraits/animesh-video-editor.webp", hasPortrait:true },
  { id:"nihal-malviya", name:"Nihal Malviya", designation:"Video Editor", portrait:"/team/portraits/nihal-malviya.webp", hasPortrait:true },
  { id:"abhinav-gundiya", name:"Abhinav Gundiya", designation:"Video Editor", portrait:"/team/portraits/abhinav-gundiya.webp", hasPortrait:true },
  { id:"arman-prajapati", name:"Arman Prajapati", designation:"Graphic Team", portrait:"/team/portraits/arman-prajapati.webp", hasPortrait:true },
  { id:"vansh-jain", name:"Vansh Jain", designation:"Graphic Designer", portrait:"/team/portraits/vansh-jain.webp", hasPortrait:true },
  { id:"vishishta-gautam", name:"Vishishta Gautam", designation:"Graphic Designer", portrait:"/team/portraits/vishishta-gautam.webp", hasPortrait:true },
  { id:"isha-gupta", name:"Isha Gupta", designation:"Social Team", portrait:"/team/portraits/isha-gupta.webp", hasPortrait:true },
  { id:"aaditya-zala", name:"Aaditya Zala", designation:"Social Team", portrait:"/team/portraits/aaditya-zala.webp", hasPortrait:true },
  { id:"sanskrati-lahariya", name:"Sanskrati Lahariya", designation:"Social Team", portrait:"/team/portraits/sanskrati-lahariya.webp", hasPortrait:true },
  { id:"pearl-khandelwal", name:"Pearl Khandelwal", designation:"Event Team", portrait:"/team/portraits/pearl-khandelwal.webp", hasPortrait:true },
  { id:"ruchir-shukla", name:"Ruchir Shukla", designation:"Event Team", portrait:"/team/portraits/ruchir-shukla.webp", hasPortrait:true },
  { id:"daksh-verma", name:"Daksh Verma", designation:"Event Team", portrait:"/team/portraits/daksh-verma.webp", hasPortrait:true },
  { id:"tuhina-aktar", name:"Tuhina Aktar", designation:"Event Team", portrait:"/team/portraits/tuhina-aktar.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];

// First Year Representatives verified against the supplied photo folders.
const representativeDesignation = "First Year Representative";
export const representatives = [
  { id:"pravir-pranjal", name:"Pravir Pranjal", designation:representativeDesignation, portrait:"/team/portraits/pravir-pranjal.webp", hasPortrait:true },
  { id:"kartika-sapkal", name:"Kartika sapkal", designation:representativeDesignation, portrait:"/team/portraits/kartika-sapkal.webp", hasPortrait:true },
  { id:"tanishq-jaiswal", name:"Tanishq Jaiswal", designation:representativeDesignation, portrait:"/team/portraits/tanishq-jaiswal.webp", hasPortrait:true },
  { id:"tridip-dandapath", name:"TRIDIP DANDAPATH", designation:representativeDesignation, portrait:"/team/portraits/tridip-dandapath.webp", hasPortrait:true },
  { id:"yashica-bijlani", name:"Yashica Bijlani", designation:representativeDesignation, portrait:"/team/portraits/yashica-bijlani.webp", hasPortrait:true },
  { id:"harshit-kumar-sinha", name:"HARSHIT KUMAR SINHA", designation:representativeDesignation, portrait:"/team/portraits/harshit-kumar-sinha.webp", hasPortrait:true },
  { id:"vedashri-jadhav", name:"Vedashri Jadhav", designation:representativeDesignation, portrait:"/team/portraits/vedashri-jadhav.webp", hasPortrait:true },
  { id:"krishan-bhakar", name:"Krishan Bhakar", designation:representativeDesignation, portrait:"/team/portraits/krishan-bhakar.webp", hasPortrait:true },
  { id:"divyansh-choubey", name:"Divyansh choubey", designation:representativeDesignation, portrait:"/team/portraits/divyansh-choubey.webp", hasPortrait:true },
  { id:"parag-gawande", name:"Parag Gawande", designation:representativeDesignation, portrait:"/team/portraits/parag-gawande.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];
