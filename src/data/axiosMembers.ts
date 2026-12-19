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

// Team order and displayed roles follow the approved master roster.
export const teamCoordinators = [
  { id:"rohit", name:"Rohit Meena", designation:"Technical & Development Coordinator", phone:"+91 7732839253", portrait:"/team/portraits/rohit-v2.webp", hasPortrait:true, email:"rrrohitmeena@gmail.com", linkedIn:"https://www.linkedin.com/in/rohit-meena-8babba324/" },
  { id:"atharv", name:"Atharv Agrawal", designation:"Operational & Logistics Coordinator", phone:"+91 7747849113", portrait:"/team/portraits/atharv-v2.webp", hasPortrait:true, email:"cse24u020121@gmail.com", linkedIn:"https://www.linkedin.com/in/atharvagrawal1704/" },
  { id:"vikram-yadav", name:"Vikram Yadav", designation:"Secretary", portrait:"/team/portraits/vikram-yadav.webp", hasPortrait:true },
  { id:"rohit-malviya", name:"Rohit Malviya", designation:"Treasurer", portrait:"/team/portraits/rohit-malviya-v2.webp", hasPortrait:true, linkedIn:"https://www.linkedin.com/in/rohit-malviya-8972942a6/" },
] as const satisfies readonly TeamMember[];

export const axiosLeads = [
  { id:"vishal-chaudhary", name:"Vishal Chaudhary", designation:"Web Development Lead", domain:"Web Development", portrait:"/team/portraits/vishal-chaudhary-v2.webp", hasPortrait:true, email:"vishallakshya2004@gmail.com", linkedIn:"https://www.linkedin.com/in/vishal-chaudhary-v20/" },
  { id:"vansh-parmar", name:"Vansh Parmar", designation:"Web Development Lead", domain:"Web Development", portrait:"/team/portraits/vansh-parmar.webp", hasPortrait:true, email:"vanshparmar.work@gmail.com", linkedIn:"https://www.linkedin.com/in/vansh-parmar-852358321/" },
  { id:"harsh-saxena", name:"Harsh Saxena", designation:"AI/ML Lead", domain:"AI/ML", portrait:"/team/portraits/harsh-saxena.webp", hasPortrait:true },
  { id:"anuj-shrivastava", name:"Anuj Shrivastava", designation:"Gen AI Lead", domain:"Gen AI", portrait:"/team/portraits/anuj-shrivastava.webp", hasPortrait:true, email:"shrivastavaanuj059@gmail.com", linkedIn:"https://www.linkedin.com/in/anuj-shrivastava-899122325/" },
  { id:"adarsh", name:"Adarsh", designation:"Gen AI Lead", domain:"Gen AI", portrait:"/team/portraits/adarsh.webp", hasPortrait:true, email:"adarsh01102005@gmail.com", linkedIn:"https://www.linkedin.com/in/adarshg28/" },
  { id:"animesh-singh", name:"Animesh Singh", designation:"Game Development Lead", domain:"Game Development", portrait:"/team/portraits/animesh-singh.webp", hasPortrait:true, email:"singh.animesh.tanwar@gmail.com", linkedIn:"https://www.linkedin.com/in/animesh-singh-160925325/" },
  { id:"devanshu-aslaliya", name:"Devanshu Aslaliya", designation:"DevOps Lead", domain:"Cloud & DevOps", portrait:"/team/portraits/devanshu-aslaliya.webp", hasPortrait:true, email:"devanshuaslaliya@gmail.com", linkedIn:"https://www.linkedin.com/in/devanshu-aslaliya-1027b6324/" },
  { id:"piyush-singh-suryawanshi", name:"Piyush Singh Suryawanshi", designation:"Data Science Lead", domain:"Data Science", portrait:"/team/portraits/piyush-singh-suryawanshi.webp", hasPortrait:true, email:"suryawanshipiyush2006@gmail.com", linkedIn:"https://www.linkedin.com/in/piyush-singh-suryawanshi-55a990324/" },
  { id:"nihar", name:"Nihar", designation:"DSA Lead", domain:"DSA", portrait:"/team/portraits/nihar.webp", hasPortrait:true, email:"nihargadhia91096@gmail.com", linkedIn:"https://www.linkedin.com/in/nihar-gadhia-44a375324/" },
  { id:"aman-sharma", name:"Aman Sharma", designation:"App Development Lead", domain:"App Development", portrait:"/team/portraits/aman-sharma.webp", hasPortrait:true },
  { id:"dhruv-bhola", name:"Dhruv Bhola", designation:"Research Lead", portrait:"/team/portraits/dhruv-bhola-v2.webp", hasPortrait:true, email:"dharuvbhola@gmail.com", linkedIn:"https://www.linkedin.com/in/dhruvbhola/" },
  { id:"kushagra-bajpai", name:"Kushagra Bajpai", designation:"Event Management Lead", portrait:"/contact/portrait-placeholder-1.svg" },
  { id:"vivek-haldkar", name:"Vivek Haldkar", designation:"PR/Outreach Lead", portrait:"/team/portraits/vivek-haldkar.webp", hasPortrait:true, email:"vivek1919h@gmail.com", linkedIn:"https://www.linkedin.com/in/vivek-haldkar-9b8382324/" },
  { id:"shubhojeet-vibhu-roy", name:"Shubhojeet Vibhu Roy", designation:"Social Media Lead", portrait:"/team/portraits/shubhojeet-vibhu-roy.webp", hasPortrait:true },
  { id:"pulkit-meena", name:"Pulkit Meena", designation:"Design Lead", domain:"Design", portrait:"/team/portraits/pulkit-meena.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];

// Contact Us reuses the same coordinator records and keeps its shorter title.
export const studentCoordinators = teamCoordinators
  .filter(member=>"phone" in member)
  .map(member=>({...member, designation:"Coordinator"}));

// Share the approved spelling and portrait; retain the Sponsor Us designation.
export const outreachLead = { ...axiosLeads.find(member=>member.id==="vivek-haldkar")!, designation:"PR Lead" };

export const assistantLeads = [
  { id:"rudra-mahajan", name:"Rudra Mahajan", designation:"Web Development Asst. Lead", domain:"Web Development", portrait:"/team/portraits/rudra-mahajan.webp", hasPortrait:true, email:"rudramahajan44@gmail.com", linkedIn:"https://www.linkedin.com/in/rudra-mahajan-963634389/" },
  { id:"nitin-kumar-patel", name:"Nitin Kumar Patel", designation:"AI/ML Asst. Lead", domain:"AI/ML", portrait:"/team/portraits/nitin-kumar-patel.webp", hasPortrait:true, email:"nitinpatel6875@gmail.com", linkedIn:"https://www.linkedin.com/in/nitin-kumar-patel-2047b32b1/" },
  { id:"anuska-das", name:"Anuska Das", designation:"Gen AI Asst. Lead", domain:"Gen AI", portrait:"/team/portraits/anuska-das-v2.webp", hasPortrait:true, email:"anuskadasxa@gmail.com", linkedIn:"https://www.linkedin.com/in/anuska-das-7746a3400/" },
  { id:"ananya-jain", name:"Ananya Jain", designation:"Gen AI Asst. Lead", domain:"Gen AI", portrait:"/team/portraits/ananya-jain.webp", hasPortrait:true, email:"jainananya376@gmail.com", linkedIn:"https://www.linkedin.com/in/ananya-jain-95770833b/" },
  { id:"harivasudevan", name:"Harivasudevan", designation:"Game Development Asst. Lead", domain:"Game Development", portrait:"/team/portraits/harivasudevan.webp", hasPortrait:true, email:"harivasudevan1050@gmail.com", linkedIn:"https://www.linkedin.com/in/harivasudevan-d-n-99589236b/" },
  { id:"tanmay-jain", name:"Tanmay Jain", designation:"DevOps Asst. Lead", domain:"Cloud & DevOps", portrait:"/team/portraits/tanmay-jain.webp", hasPortrait:true, email:"jaintanmay080108@gmail.com", linkedIn:"https://www.linkedin.com/in/tanmay-jain-995a243a8/" },
  { id:"satvik-sehgal", name:"Satvik Sehgal", designation:"Data Science Asst. Lead", domain:"Data Science", portrait:"/team/portraits/satvik-sehgal.webp", hasPortrait:true, email:"satviksehgal1805@gmail.com", linkedIn:"https://www.linkedin.com/in/satvik-sehgal-a149883a9/" },
  { id:"naman-mangla", name:"Naman Mangla", designation:"DSA Asst. Lead", domain:"DSA", portrait:"/team/portraits/naman-mangla.webp", hasPortrait:true, email:"tech07naman@gmail.com", linkedIn:"https://www.linkedin.com/in/naman-mangla-learner/" },
  { id:"sreejan-verma", name:"Sreejan Verma", designation:"App Development Asst. Lead", portrait:"/team/portraits/sreejan-verma.webp", hasPortrait:true, email:"sreejanverma2004@gmail.com", linkedIn:"https://www.linkedin.com/in/sreejan12/" },
  { id:"nishant-pratap-singh", name:"Nishant Pratap Singh", designation:"Research Asst. Lead", domain:"Research", portrait:"/team/portraits/nishant-pratap-singh.webp", hasPortrait:true, email:"npratapsingh0904@gmail.com", linkedIn:"https://www.linkedin.com/in/nishant-pratap-singh-b96871257/" },
  { id:"daksh-verma", name:"Daksh Verma", designation:"Event Executive", portrait:"/team/portraits/daksh-verma.webp", hasPortrait:true, email:"dakshvermajm295@gmail.com", linkedIn:"https://www.linkedin.com/in/daksh-verma-3282053b8/" },
  { id:"ruchir-shukla", name:"Ruchir Shukla", designation:"Event Executive", portrait:"/team/portraits/ruchir-shukla.webp", hasPortrait:true, email:"shuklaruchir20@gmail.com", linkedIn:"https://www.linkedin.com/in/ruchir-shukla-9a49833a9/" },
  { id:"tuhina-aktar", name:"Tuhina Aktar", designation:"Event Executive", portrait:"/team/portraits/tuhina-aktar.webp", hasPortrait:true, email:"hinaaktar11@gmail.com" },
  { id:"janadath-smitha", name:"Janadath Smitha", designation:"PR/Outreach Executive", portrait:"/team/portraits/janadath-smitha.webp", hasPortrait:true },
  { id:"garvit-sharma", name:"Garvit Sharma", designation:"PR/Outreach Executive", portrait:"/team/portraits/garvit-sharma.webp", hasPortrait:true, email:"garvitsh12@gmail.com", linkedIn:"https://www.linkedin.com/in/garvit-sharma-9536a7376/" },
  { id:"soumya-gour", name:"Soumya Gour", designation:"PR/Outreach Executive", portrait:"/team/portraits/soumya-gour.webp", hasPortrait:true, email:"goursoumya976@gmail.com", linkedIn:"https://www.linkedin.com/in/soumya-gour-ab3278381/" },
  { id:"sammed-jain", name:"Sammed Jain", designation:"PR/Outreach Executive", portrait:"/team/portraits/sammed-jain.webp", hasPortrait:true },
  { id:"daksh-meel", name:"Daksh Meel", designation:"PR/Outreach Executive", portrait:"/team/portraits/daksh-meel.webp", hasPortrait:true, email:"dakshmeel212@gmail.com", linkedIn:"https://www.linkedin.com/in/daksh-meel-616a41373/" },
  { id:"aaditya-zala", name:"Aaditya Zala", designation:"Social Media Executive", portrait:"/team/portraits/aaditya-zala.webp", hasPortrait:true, email:"aadityazala07@gmail.com", linkedIn:"https://www.linkedin.com/in/aadityazala/" },
  { id:"sanskrati-lahariya", name:"Sanskrati Lahariya", designation:"Social Media Executive", portrait:"/team/portraits/sanskrati-lahariya-v2.webp", hasPortrait:true },
  { id:"isha-gupta", name:"Isha", designation:"Social Media Executive", portrait:"/team/portraits/isha-gupta.webp", hasPortrait:true, email:"ishagupta5645@gmail.com", linkedIn:"https://www.linkedin.com/in/isha-gupta-4a5aa5376/" },
  { id:"vansh-jain", name:"Vansh Jain", designation:"Graphic Designer", portrait:"/team/portraits/vansh-jain.webp", hasPortrait:true },
  { id:"vishishta-gautam", name:"Vishishta Gautam", designation:"Graphic Designer", portrait:"/team/portraits/vishishta-gautam.webp", hasPortrait:true, email:"gautamvishishta24@gmail.com", linkedIn:"https://www.linkedin.com/in/vishishta-g-86a931303/" },
  { id:"animesh-video-editor", name:"Animesh", designation:"Video Editor", portrait:"/team/portraits/animesh-video-editor-v3.webp", hasPortrait:true, email:"animesh007atwork@gmail.com", linkedIn:"https://www.linkedin.com/in/animesh-singh-kathait-801150366/" },
  { id:"nihal-malviya", name:"Nihal Malviya", designation:"Video Editor", portrait:"/team/portraits/nihal-malviya.webp", hasPortrait:true },
  { id:"abhinav-gundiya", name:"Abhinav Gundiya", designation:"Video Editor", portrait:"/team/portraits/abhinav-gundiya.webp", hasPortrait:true },
] as const satisfies readonly TeamMember[];


// First Year Representatives verified against the supplied photo folders.
const representativeDesignation = "First Year Representative";
export const representatives = [
  { id:"tridip-dandapath", name:"Tridip Dandapath", designation:representativeDesignation, portrait:"/team/portraits/tridip-dandapath.webp", hasPortrait:true },
  { id:"pravir-pranjal", name:"Pravir Pranjal", designation:representativeDesignation, portrait:"/team/portraits/pravir-pranjal.webp", hasPortrait:true, email:"pravirpranjal1@gmail.com", linkedIn:"https://www.linkedin.com/in/pravir-pranjal-35908a2b3/" },
  { id:"kartika-sapkal", name:"Kartika Sapkal", designation:representativeDesignation, portrait:"/team/portraits/kartika-sapkal.webp", hasPortrait:true, email:"kartikasapkal06@gmail.com", linkedIn:"https://www.linkedin.com/in/kartika-sapkal-740812430/" },
  { id:"tanishq-jaiswal", name:"Tanishq Jaiswal", designation:representativeDesignation, portrait:"/team/portraits/tanishq-jaiswal.webp", hasPortrait:true },
  { id:"yashica-bijlani", name:"Yashica Bijlani", designation:representativeDesignation, portrait:"/team/portraits/yashica-bijlani.webp", hasPortrait:true, email:"yashicabijlani29@gmail.com", linkedIn:"https://www.linkedin.com/in/yashica-bijlani-a2b691340/" },
  { id:"harshit-kumar-sinha", name:"Harshit Kumar Sinha", designation:representativeDesignation, portrait:"/team/portraits/harshit-kumar-sinha.webp", hasPortrait:true, email:"call.me.anshuu@gmail.com", linkedIn:"https://www.linkedin.com/in/harshitkumarsinha/" },
  { id:"vedashri-jadhav", name:"Vedashri Jadhav", designation:representativeDesignation, portrait:"/team/portraits/vedashri-jadhav.webp", hasPortrait:true, email:"vedashri588@gmail.com", linkedIn:"https://www.linkedin.com/in/vedashri-jadhav-042a18433/" },
  { id:"krishan-bhakar", name:"Krishan Bhakar", designation:representativeDesignation, portrait:"/team/portraits/krishan-bhakar.webp", hasPortrait:true, email:"krishanbhakar2107@gmail.com", linkedIn:"https://www.linkedin.com/in/krishan-bhakar-aaaa40433/" },
  { id:"divyansh-choubey", name:"Divyansh Choubey", designation:representativeDesignation, portrait:"/team/portraits/divyansh-choubey.webp", hasPortrait:true },
  { id:"parag-gawande", name:"Parag Gawande", designation:representativeDesignation, portrait:"/team/portraits/parag-gawande.webp", hasPortrait:true, email:"gparag960@gmail.com", linkedIn:"https://www.linkedin.com/in/parag-gawande-5355b342a/" },
  { id:"anukalp", name:"Anukalp", designation:representativeDesignation, portrait:"/team/portraits/anukalp.webp", hasPortrait:true, email:"anukalpsanjetiya@gmail.com", linkedIn:"https://www.linkedin.com/in/anukalpsanjetiya/" },
  { id:"gagan-thakran", name:"Gagan Thakran", designation:representativeDesignation, portrait:"/contact/portrait-placeholder-1.svg" },
  { id:"pranav-tanwar", name:"Pranav Tanwar", designation:representativeDesignation, portrait:"/contact/portrait-placeholder-1.svg", email:"pranavtanwar763@gmail.com", linkedIn:"https://www.linkedin.com/in/pranav-tanwar-195a9a410/" },
] as const satisfies readonly TeamMember[];
