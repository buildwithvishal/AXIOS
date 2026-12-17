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

// Team order and displayed roles follow the approved master roster.
export const teamCoordinators = [
  { id:"rohit", name:"Rohit Meena", designation:"Technical & Development Coordinator", phone:"+91 7732839253", portrait:"/team/portraits/rohit-v2.webp", hasPortrait:true },
  { id:"atharv", name:"Atharv Agrawal", designation:"Operational & Logistics Coordinator", phone:"+91 7747849113", portrait:"/team/portraits/atharv-v2.webp", hasPortrait:true },
  { id:"vikram-yadav", name:"Vikram Yadav", designation:"Secretary", portrait:"/team/portraits/vikram-yadav.webp", hasPortrait:true },
  { id:"rohit-malviya", name:"Rohit Malviya", designation:"Treasurer", portrait:"/team/portraits/rohit-malviya-v2.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];

export const axiosLeads = [
  { id:"vishal-chaudhary", name:"Vishal Chaudhary", designation:"Web Development Lead", domain:"Web Development", portrait:"/team/portraits/vishal-chaudhary-v2.webp", hasPortrait:true },
  { id:"vansh-parmar", name:"Vansh Parmar", designation:"Web Development Lead", domain:"Web Development", portrait:"/team/portraits/vansh-parmar.webp", hasPortrait:true },
  { id:"harsh-saxena", name:"Harsh Saxena", designation:"AI/ML Lead", domain:"AI/ML", portrait:"/team/portraits/harsh-saxena.webp", hasPortrait:true },
  { id:"anuj-shrivastava", name:"Anuj Shrivastava", designation:"Gen AI Lead", domain:"Gen AI", portrait:"/team/portraits/anuj-shrivastava.webp", hasPortrait:true },
  { id:"adarsh", name:"Adarsh", designation:"Gen AI Lead", domain:"Gen AI", portrait:"/team/portraits/adarsh.webp", hasPortrait:true },
  { id:"animesh-singh", name:"Animesh Singh", designation:"Game Development Lead", domain:"Game Development", portrait:"/team/portraits/animesh-singh.webp", hasPortrait:true },
  { id:"devanshu-aslaliya", name:"Devanshu Aslaliya", designation:"DevOps Lead", domain:"Cloud & DevOps", portrait:"/team/portraits/devanshu-aslaliya.webp", hasPortrait:true },
  { id:"piyush-singh-suryawanshi", name:"Piyush Singh Suryawanshi", designation:"Data Science Lead", domain:"Data Science", portrait:"/team/portraits/piyush-singh-suryawanshi.webp", hasPortrait:true },
  { id:"nihar", name:"Nihar", designation:"DSA Lead", domain:"DSA", portrait:"/team/portraits/nihar.webp", hasPortrait:true },
  { id:"aman-sharma", name:"Aman Sharma", designation:"App Development Lead", domain:"App Development", portrait:"/team/portraits/aman-sharma.webp", hasPortrait:true },
  { id:"dhruv-bhola", name:"Dhruv Bhola", designation:"Research Lead", portrait:"/team/portraits/dhruv-bhola-v2.webp", hasPortrait:true },
  { id:"kushagra-bajpai", name:"Kushagra Bajpai", designation:"Event Management Lead", portrait:"/contact/portrait-placeholder-1.svg" },
  { id:"vivek-haldkar", name:"Vivek Haldkar", designation:"PR/Outreach Lead", portrait:"/team/portraits/vivek-haldkar.webp", hasPortrait:true },
  { id:"shubhojeet-vibhu-roy", name:"Shubhojeet Vibhu Roy", designation:"Social Media Lead", portrait:"/team/portraits/shubhojeet-vibhu-roy.webp", hasPortrait:true },
  { id:"pulkit-meena", name:"Pulkit Meena", designation:"Design Lead", domain:"Design", portrait:"/team/portraits/pulkit-meena.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];

// Share the approved spelling and portrait; retain the Sponsor Us designation.
export const outreachLead = { ...axiosLeads.find(member=>member.id==="vivek-haldkar")!, designation:"PR Lead" };

export const assistantLeads = [
  { id:"rudra-mahajan", name:"Rudra Mahajan", designation:"Web Development Asst. Lead", domain:"Web Development", portrait:"/team/portraits/rudra-mahajan.webp", hasPortrait:true },
  { id:"nitin-kumar-patel", name:"Nitin Kumar Patel", designation:"AI/ML Asst. Lead", domain:"AI/ML", portrait:"/team/portraits/nitin-kumar-patel.webp", hasPortrait:true },
  { id:"anuska-das", name:"Anuska Das", designation:"Gen AI Asst. Lead", domain:"Gen AI", portrait:"/team/portraits/anuska-das-v2.webp", hasPortrait:true },
  { id:"ananya-jain", name:"Ananya Jain", designation:"Gen AI Asst. Lead", domain:"Gen AI", portrait:"/team/portraits/ananya-jain.webp", hasPortrait:true },
  { id:"harivasudevan", name:"Harivasudevan", designation:"Game Development Asst. Lead", domain:"Game Development", portrait:"/team/portraits/harivasudevan.webp", hasPortrait:true },
  { id:"tanmay-jain", name:"Tanmay Jain", designation:"DevOps Asst. Lead", domain:"Cloud & DevOps", portrait:"/team/portraits/tanmay-jain.webp", hasPortrait:true },
  { id:"satvik-sehgal", name:"Satvik Sehgal", designation:"Data Science Asst. Lead", domain:"Data Science", portrait:"/team/portraits/satvik-sehgal.webp", hasPortrait:true },
  { id:"naman-mangla", name:"Naman Mangla", designation:"DSA Asst. Lead", domain:"DSA", portrait:"/team/portraits/naman-mangla.webp", hasPortrait:true },
  { id:"sreejan-verma", name:"Sreejan Verma", designation:"App Development Asst. Lead", portrait:"/team/portraits/sreejan-verma.webp", hasPortrait:true },
  { id:"nishant-pratap-singh", name:"Nishant Pratap Singh", designation:"Research Asst. Lead", domain:"Research", portrait:"/team/portraits/nishant-pratap-singh.webp", hasPortrait:true },
  { id:"daksh-verma", name:"Daksh Verma", designation:"Event Executive", portrait:"/team/portraits/daksh-verma.webp", hasPortrait:true },
  { id:"ruchir-shukla", name:"Ruchir Shukla", designation:"Event Executive", portrait:"/team/portraits/ruchir-shukla.webp", hasPortrait:true },
  { id:"tuhina-aktar", name:"Tuhina Aktar", designation:"Event Executive", portrait:"/team/portraits/tuhina-aktar.webp", hasPortrait:true },
  { id:"janadath-smitha", name:"Janadath Smitha", designation:"PR/Outreach Executive", portrait:"/team/portraits/janadath-smitha.webp", hasPortrait:true },
  { id:"garvit-sharma", name:"Garvit Sharma", designation:"PR/Outreach Executive", portrait:"/team/portraits/garvit-sharma.webp", hasPortrait:true },
  { id:"soumya-gour", name:"Soumya Gour", designation:"PR/Outreach Executive", portrait:"/team/portraits/soumya-gour.webp", hasPortrait:true },
  { id:"sammed-jain", name:"Sammed Jain", designation:"PR/Outreach Executive", portrait:"/team/portraits/sammed-jain.webp", hasPortrait:true },
  { id:"daksh-meel", name:"Daksh Meel", designation:"PR/Outreach Executive", portrait:"/team/portraits/daksh-meel.webp", hasPortrait:true },
  { id:"aaditya-zala", name:"Aaditya Zala", designation:"Social Media Executive", portrait:"/team/portraits/aaditya-zala.webp", hasPortrait:true },
  { id:"sanskrati-lahariya", name:"Sanskrati Lahariya", designation:"Social Media Executive", portrait:"/team/portraits/sanskrati-lahariya-v2.webp", hasPortrait:true },
  { id:"isha-gupta", name:"Isha", designation:"Social Media Executive", portrait:"/team/portraits/isha-gupta.webp", hasPortrait:true },
  { id:"vansh-jain", name:"Vansh Jain", designation:"Graphic Designer", portrait:"/team/portraits/vansh-jain.webp", hasPortrait:true },
  { id:"vishishta-gautam", name:"Vishishta Gautam", designation:"Graphic Designer", portrait:"/team/portraits/vishishta-gautam.webp", hasPortrait:true },
  { id:"animesh-video-editor", name:"Animesh", designation:"Video Editor", portrait:"/team/portraits/animesh-video-editor-v3.webp", hasPortrait:true },
  { id:"nihal-malviya", name:"Nihal Malviya", designation:"Video Editor", portrait:"/team/portraits/nihal-malviya.webp", hasPortrait:true },
  { id:"abhinav-gundiya", name:"Abhinav Gundiya", designation:"Video Editor", portrait:"/team/portraits/abhinav-gundiya.webp", hasPortrait:true },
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
  { id:"anukalp", name:"Anukalp", designation:representativeDesignation, portrait:"/team/portraits/anukalp.webp", hasPortrait:true },
  { id:"gagan-thakran", name:"Gagan Thakran", designation:representativeDesignation, portrait:"/contact/portrait-placeholder-1.svg" },
  { id:"pranav-tanwar", name:"Pranav Tanwar", designation:representativeDesignation, portrait:"/contact/portrait-placeholder-1.svg" },
] as const satisfies readonly TeamMember[];
