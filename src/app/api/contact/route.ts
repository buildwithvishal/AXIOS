import { isIP } from "node:net";
import nodemailer from "nodemailer";
import { primaryEmail } from "../../contact/details";
import { validateSubmission } from "../../contact/submission";

const maxBytes = 16_384;
const windowMs = 10 * 60 * 1000;
const perIp = new Map<string, number>();
let windowEnd = 0;
let total = 0;

function consumeQuota(request:Request) {
  const now=Date.now();
  if (now>=windowEnd) {
    windowEnd=now+windowMs;
    total=0;
    perIp.clear();
  }
  // Only trust a platform-provided address where the ingress overwrites it.
  const ip=process.env.VERCEL==="1" ? request.headers.get("x-vercel-forwarded-for")?.trim() : undefined;
  const key=ip&&isIP(ip) ? ip : "shared";
  const used=perIp.get(key)??0;
  if (total>=30 || used>=(key==="shared"?10:4)) return Math.max(1,Math.ceil((windowEnd-now)/1000));
  perIp.set(key,used+1);
  total++;
  return 0;
}

class BodyTooLarge extends Error {}
async function readJson(request:Request):Promise<unknown> {
  if (Number(request.headers.get("content-length"))>maxBytes) throw new BodyTooLarge();
  const reader=request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const decoder=new TextDecoder("utf-8",{fatal:true});
  let size=0;
  let result="";
  try {
    while (true) {
      const chunk=await reader.read();
      if (chunk.done) break;
      size+=chunk.value.byteLength;
      if (size>maxBytes) throw new BodyTooLarge();
      result+=decoder.decode(chunk.value,{stream:true});
    }
    return JSON.parse(result+decoder.decode());
  } catch (error) {
    void reader.cancel().catch(()=>{});
    throw error;
  } finally {
    reader.releaseLock();
  }
}

function reply(status:number,message:string,retryAfter?:number) {
  const headers:Record<string,string>={"Cache-Control":"no-store"};
  if (retryAfter) headers["Retry-After"]=String(retryAfter);
  return Response.json({ok:status===200,message},{status,headers});
}

export async function POST(request:Request) {
  const origin=request.headers.get("origin");
  if (request.headers.get("sec-fetch-site")==="cross-site" ||
      (origin && origin!==new URL(request.url).origin &&
        origin!=="https://"+request.headers.get("host") &&
        origin!=="http://"+request.headers.get("host"))) {
    return reply(403,"Please send your message from the AXIOS contact page.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json") {
    return reply(415,"Use the form on the AXIOS contact page.");
  }
  let raw:unknown;
  try { raw=await readJson(request); }
  catch (error) {
    return error instanceof BodyTooLarge?reply(413,"Your message is too large. Shorten it and try again."):reply(400,"Check the form and try again.");
  }
  const validated=validateSubmission(raw);
  if ("error" in validated) return reply(400,validated.error);
  const pass=process.env.AXIOS_GMAIL_APP_PASSWORD?.replace(/\s/g,"");
  if (!pass) return reply(503,"Online delivery isn’t configured yet. Please use the Email Us link.");
  const retryAfter=consumeQuota(request);
  if (retryAfter) return reply(429,"Too many submissions. Please wait a few minutes or email AXIOS directly.",retryAfter);

  const {name,email,subject,message}=validated.data;
  const submittedAt=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"long",timeStyle:"medium"}).format(new Date());
  const smtp=nodemailer.createTransport({
    host:"smtp.gmail.com",port:465,secure:true,
    auth:{user:primaryEmail,pass},
    connectionTimeout:8000,greetingTimeout:8000,socketTimeout:15000,
    disableFileAccess:true,disableUrlAccess:true,
  });
  try {
    const result=await smtp.sendMail({
      from:{name:"AXIOS Website",address:primaryEmail},
      to:primaryEmail,
      replyTo:{name,address:email},
      subject:"[AXIOS contact] "+subject,
      text:["Name: "+name,"Email: "+email,"Subject: "+subject,"Submitted: "+submittedAt+" (IST)","",message].join("\n"),
    });
    if (!result.accepted?.includes(primaryEmail)) return reply(502,"Gmail didn’t accept the message. Please email AXIOS directly.");
    return reply(200,"Message accepted for delivery. AXIOS can reply to the email you provided.");
  } catch {
    return reply(502,"We couldn’t confirm delivery. Please email AXIOS directly.");
  } finally {
    smtp.close();
  }
}

