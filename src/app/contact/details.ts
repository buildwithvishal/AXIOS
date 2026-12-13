export const primaryEmail = "axios.iiitbhopal@gmail.com";
export const institutionalEmail = "axios@iiitbhopal.ac.in";
export const linkedin = "https://www.linkedin.com/company/axios-iiit-bhopal/";
export const instagram = "https://www.instagram.com/axios.iiitbhopal/";

export const studentCoordinators = [
  { id:"rohit", name:"Rohit Meena", phone:"+91 7732839253", portrait:"/contact/portrait-placeholder-1.svg" },
  { id:"atharv", name:"Atharv Agarwal", phone:"+91 7747849113", portrait:"/contact/portrait-placeholder-2.svg" },
] as const;

export function telHref(phone:string) {
  return "tel:"+phone.replace(/[^+0-9]/g,"");
}

