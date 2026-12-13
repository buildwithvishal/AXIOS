export const fields = {name:100,email:254,subject:160,message:3000} as const;
type ContactFields = Record<keyof typeof fields,string>;
const singleLine = /^[^\p{Cc}\u2028\u2029]+$/u;
const mailbox = /^[a-z0-9.!#$%&'*+/=?^_{}|~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

export function validateSubmission(input:unknown):{data:ContactFields}|{error:string} {
  if (!input || typeof input!=="object" || Array.isArray(input)) return {error:"Check the form and try again."};
  const form=input as Record<string,unknown>;
  if (form.website!=="") return {error:"This submission was blocked. Please try again."};
  const data={} as ContactFields;
  for (const key of Object.keys(fields) as (keyof ContactFields)[]) {
    const value=form[key];
    if (typeof value!=="string" || !value.trim() || value.length>fields[key]) {
      return {error:"Fill in all four fields and stay within their length limits."};
    }
    if (key!=="message" && !singleLine.test(value)) return {error:"Use one line for your name, email and subject."};
    data[key]=value.trim();
  }
  const local=data.email.split("@")[0];
  if (!mailbox.test(data.email)||local.length>64||local.startsWith(".")||local.endsWith(".")||local.includes("..")) {
    return {error:"Enter a valid email address so AXIOS can reply."};
  }
  return {data};
}

