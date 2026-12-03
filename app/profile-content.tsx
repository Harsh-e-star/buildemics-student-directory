import { BadgeCheck } from "lucide-react";
import { initials, type Profile } from "../lib/profile";

export function ProfileContent({ profile, verified = false, sample = false, tools }: { profile: Profile; verified?: boolean; sample?: boolean; tools?: React.ReactNode }) {
  return <>
    <header className="profile-header panel">
      <span className="avatar profile-avatar">{initials(profile.name) || "ST"}</span>
      {verified && <span className="badge"><BadgeCheck size={16} aria-hidden /> Buildemics Researcher</span>}
      <h1>{profile.name || "Your display name"}</h1>
      <p className="profile-headline">{profile.headline}</p>
      <p className="subject">{[profile.subject, profile.grade && `Grade ${profile.grade}`, profile.school].filter(Boolean).join(" · ")}</p>
      {sample && <p className="small">Fictional sample profile</p>}
      {tools}
    </header>
    <div className="profile-body">
      {profile.about && <section><h2>About</h2><p>{profile.about}</p></section>}
      {profile.interests.length > 0 && <section><h2>Research interests</h2><p>{profile.interests.join(" · ")}</p></section>}
      {profile.skills.length > 0 && <section><h2>Skills</h2><div className="tags">{profile.skills.map(skill => <span key={skill}>{skill}</span>)}</div></section>}
      {([["Research", profile.research], ["Projects", profile.projects]] as const).map(([label, entries]) => entries.length > 0 && <section key={label}><h2>{label}</h2>
        {entries.map((item, i) => <article className="panel work" key={i}><h3>{item.title}</h3>
          {item.summary && <p>{item.summary}</p>}{item.approach && <p><strong>Approach</strong> {item.approach}</p>}
          {item.outcome && <p><strong>Outcome</strong> {item.outcome}</p>}
          {item.url && <a href={item.url} rel="nofollow ugc noreferrer">View project</a>}
        </article>)}
      </section>)}
      {profile.achievements.length > 0 && <section><h2>Achievements</h2><ul>{profile.achievements.map((item, i) => <li key={i}>{item}</li>)}</ul></section>}
      {profile.links.length > 0 && <section><h2>Links</h2><ul>{profile.links.map((url, i) => <li key={i}><a href={url} rel="nofollow ugc noreferrer">{new URL(url).hostname}</a></li>)}</ul></section>}
    </div>
  </>;
}
