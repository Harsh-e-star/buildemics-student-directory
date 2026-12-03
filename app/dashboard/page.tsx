import Link from "next/link";
import { ownProfile, requireUser } from "../../lib/db";
import { logout } from "./actions";
import { Workspace } from "./workspace";

export const metadata = { title: "My profile", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export const maxDuration = 60;
export default async function Dashboard() {
  const user = await requireUser();
  const row = await ownProfile(user.id);
  return <div className="shell dashboard">
    <header className="dashboard-head">
      <div><p className="eyebrow">STUDENT WORKSPACE</p><h1>My profile</h1>
        <p>{row.draft.name ? `Welcome, ${row.draft.name}.` : "Build your research portfolio."} {row.published ? "Your profile is public." : "Your profile is private."}</p></div>
      <div className="inline">{row.published && <Link className="button secondary" href={`/students/${row.slug}`}>Open public profile</Link>}
        <form action={logout}><button className="button secondary">Sign out</button></form></div>
    </header>
    <Workspace row={row} aiReady={Boolean(process.env.GROQ_API_KEY)} />
  </div>;
}
