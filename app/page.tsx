import type { Metadata } from "next";
import Link from "next/link";
import { BadgeCheck, FlaskConical, Search, Sparkles } from "lucide-react";
import { publicProfiles } from "../lib/db";
import { initials, searchProfiles, type PublicProfile } from "../lib/profile";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { alternates: { canonical: "/" } };

export function Badge() {
  return <span className="badge"><BadgeCheck size={15} aria-hidden /> Buildemics Researcher</span>;
}

function Card({ profile, index }: { profile: PublicProfile; index: number }) {
  const work = profile.research[0] ?? profile.projects[0];
  return <Link href={`/students/${profile.slug}`} className={`student-card ${profile.verified ? "featured" : ""}`} aria-label={`View ${profile.name}'s profile`}>
    <div className="card-top"><span className={`avatar tone-${index % 5}`}>{initials(profile.name)}</span><span className="card-affordance" aria-hidden>View profile</span></div>
    {profile.verified && <Badge />}
    <h3>{profile.name}</h3>
    <p className="subject">{[profile.sample && "Fictional sample", profile.subject, profile.grade && `Grade ${profile.grade}`, profile.school].filter(Boolean).join(" · ")}</p>
    <p className="headline">{profile.headline}</p>
    <p className="summary">{work?.summary || profile.about}</p>
    {profile.skills.length > 0 && <div className="tags">{profile.skills.slice(0, 3).map(skill => <span key={skill}>{skill}</span>)}</div>}
  </Link>;
}

export default async function Directory({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const filters = Object.fromEntries(["q", "subject", "grade", "skill", "topic", "featured"].map(key => [key, typeof query[key] === "string" ? query[key].slice(0, 160) : ""]));
  const profiles = await publicProfiles();
  const matching = searchProfiles(profiles, filters);
  const featured = matching.filter(profile => profile.verified);
  const other = matching.filter(profile => !profile.verified);
  const options = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const facet = (id: string, label: string, values: string[]) => <select name={id} aria-label={label} defaultValue={filters[id]}>
    <option value="">{label}</option>{options(values).map(value => <option key={value} value={value}>{id === "grade" ? `Grade ${value}` : value}</option>)}
  </select>;
  const hasFilters = Object.values(filters).some(Boolean);
  return <>
    <section className="hero"><div className="shell hero-inner">
      <div className="hero-copy"><p className="eyebrow"><Sparkles size={16} aria-hidden /> THE BUILDEMICS COMMUNITY</p>
        <h1>Young minds. Real research<span>.</span></h1>
        <p>Meet the next generation of researchers and builders. Explore the questions they ask, the projects they make, and the skills they’re developing.</p>
        <div className="hero-stats"><span><strong>{profiles.length}</strong> students</span><span><strong>{profiles.filter(p => p.verified).length}</strong> Buildemics researchers</span><span><strong>{new Set(profiles.map(p => p.subject).filter(Boolean)).size}</strong> subjects</span></div>
      </div>
      <div className="hero-art" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><b></b><b></b><b></b></div>
    </div></section>
    <section className="shell directory" id="directory" aria-label="Search student profiles">
      <form action="/" className="filters">
        <div className="search"><Search size={20} aria-hidden /><input type="search" name="q" aria-label="Search students" placeholder="Search the directory" defaultValue={filters.q} /><button className="button" type="submit">Search</button></div>
        <div className="facets">
          {facet("subject", "All subjects", profiles.map(profile => profile.subject))}
          {facet("grade", "All grades", profiles.map(profile => profile.grade))}
          {facet("skill", "All skills", profiles.flatMap(profile => profile.skills))}
          {facet("topic", "All research topics", profiles.flatMap(profile => profile.interests))}
          <label className="check facet-check"><input name="featured" value="1" type="checkbox" defaultChecked={filters.featured === "1"} /> Researchers only</label>
          {hasFilters && <Link href="/" className="clear">Clear filters</Link>}
        </div>
      </form>
      <p className="result-count">{matching.length} {matching.length === 1 ? "profile" : "profiles"}{hasFilters ? " found" : ""}</p>
      {featured.length > 0 && <section className="card-section"><h2><FlaskConical size={23} aria-hidden /> Featured researchers</h2><div className="grid">{featured.map((profile, index) => <Card key={profile.slug} profile={profile} index={index} />)}</div></section>}
      {other.length > 0 && <section className="card-section"><h2>Explore students</h2><div className="grid">{other.map((profile, index) => <Card key={profile.slug} profile={profile} index={index + 3} />)}</div></section>}
      {matching.length === 0 && <div className="panel"><h2>No matching students</h2><p>Try a different search term or clear your filters.</p><Link href="/" className="button secondary">Clear filters</Link></div>}
      <div className="join"><div><h2>Have a project to share?</h2><p>Create a profile to showcase your work in the directory.</p></div><Link href="/signup" className="button">Create your profile</Link></div>
    </section>
  </>;
}
