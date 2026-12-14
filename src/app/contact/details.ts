export const primaryEmail = "axios.iiitbhopal@gmail.com";
export const institutionalEmail = "axios@iiitbhopal.ac.in";
export const linkedin = "https://www.linkedin.com/company/axios-iiit-bhopal/";
export const instagram = "https://www.instagram.com/axios.iiitbhopal/";

export { studentCoordinators } from "@/data/axiosMembers";

export function telHref(phone:string) {
  return "tel:"+phone.replace(/[^+0-9]/g,"");
}

