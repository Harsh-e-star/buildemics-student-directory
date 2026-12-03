import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { auth, authReady, origin } from "../lib/db";
import "@fontsource-variable/inter";
import "./style.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin()),
  title: { default: "Student Directory | Buildemics", template: "%s | Buildemics" },
  description: "Explore the research, projects and skills of student researchers and builders.",
};

function Brand() {
  return <Link href="/" className="brand"><span><Sparkles size={19} aria-hidden /></span>Buildemics</Link>;
}

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { data } = authReady() ? await (await auth()).auth.getClaims() : { data: null };
  return <html lang="en"><body>
    <a className="skip" href="#main">Skip to content</a>
    <header className="site-header"><div className="shell bar"><Brand /><nav aria-label="Main">
      <Link className="nav-directory" href="/">Explore students</Link>
      {data?.claims ? <Link href="/dashboard" className="button secondary">My profile</Link> : <>
        <Link href="/login">Sign in</Link><Link href="/signup" className="button">Create your profile</Link>
      </>}
    </nav></div></header>
    <main id="main">{children}</main>
    <footer><div className="shell bar"><Brand /><nav aria-label="Footer">
      <Link href="/">Directory</Link><Link href="/privacy">Privacy</Link><a href="https://www.buildemics.com">Buildemics.com</a>
    </nav><small>© 2026 Buildemics Student Directory</small></div></footer>
  </body></html>;
}
