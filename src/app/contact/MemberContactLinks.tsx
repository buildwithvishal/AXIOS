import { ContactIcon } from "./ContactIcon";

export function MemberContactLinks({name,email,linkedIn}:{name:string;email?:string;linkedIn?:string}) {
  return <div className="atc-person-social">
    {email?<a href={"mailto:"+email} aria-label={"Email "+name}><ContactIcon type="email"/></a>:
      <span aria-hidden="true" title="Email not yet published"><ContactIcon type="email"/></span>}
    {linkedIn?<a href={linkedIn} aria-label={name+" on LinkedIn"} target="_blank" rel="noopener noreferrer"><ContactIcon type="linkedin"/></a>:
      <span aria-hidden="true" title="LinkedIn not yet published"><ContactIcon type="linkedin"/></span>}
  </div>;
}
