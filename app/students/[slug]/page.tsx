import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { origin, publicProfile } from "../../../lib/db";
import { ProfileContent } from "../../profile-content";
import { Share } from "../../share";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await publicProfile(slug);
  if (!profile) return { title: "Profile unavailable", robots: { index: false, follow: false } };
  const path = `/students/${slug}`;
  return {
    title: profile.name,
    description: profile.headline,
    alternates: { canonical: path },
    openGraph: { title: profile.name, description: profile.headline, url: path, type: "profile", images: [`${path}/opengraph-image`] },
  };
}

export default async function Student({ params }: Props) {
  const { slug } = await params;
  const profile = await publicProfile(slug);
  if (!profile) notFound();
  const url = `${origin()}/students/${slug}`;
  const person = {
    "@context": "https://schema.org", "@type": "Person", "@id": `${url}#person`,
    name: profile.name, description: profile.headline, url,
    knowsAbout: [...new Set([profile.subject, ...profile.interests, ...profile.skills].filter(Boolean))],
    ...(profile.school ? { affiliation: { "@type": "EducationalOrganization", name: profile.school } } : {}),
  };
  return <article className="shell profile-page">
    <Link href="/" className="back">Student directory</Link>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
    <ProfileContent profile={profile} verified={profile.verified} sample={profile.sample} tools={<Share />} />
  </article>;
}
