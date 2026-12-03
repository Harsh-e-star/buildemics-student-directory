import { z } from "zod";

const bounded = (length: number) => z.string().trim().max(length);
const url = bounded(400).refine(value => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password;
  } catch { return false; }
}, "Use a valid HTTPS link.");

export const projectSchema = z.object({
  title: bounded(100).min(1), summary: bounded(600), approach: bounded(500),
  outcome: bounded(500), url,
});
export const profileSchema = z.object({
  name: bounded(80), headline: bounded(140), school: bounded(120), grade: bounded(30),
  subject: bounded(70), about: bounded(1200), skills: z.array(bounded(40).min(1)).max(12),
  interests: z.array(bounded(60).min(1)).max(8),
  research: z.array(projectSchema).max(6), projects: z.array(projectSchema).max(6),
  achievements: z.array(bounded(180).min(1)).max(8), links: z.array(url.refine(Boolean, "Enter a link.")).max(6),
});
export const empty = profileSchema.parse({
  name: "", headline: "", school: "", grade: "", subject: "", about: "",
  skills: [], interests: [], research: [], projects: [], achievements: [], links: [],
});
export type Profile = z.infer<typeof profileSchema>;
export type PublicProfile = Profile & { slug: string; verified: boolean; sample?: boolean; updated?: string };

export const redact = (value: string) => value
  .replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi, "[redacted]")
  .replace(/(?<!\w)(?:\+?\d[\s().-]*){9,15}(?!\w)/g, "[redacted]");

export function publicSnapshot(profile: Profile, showSchool: boolean, showGrade: boolean): Profile {
  const school = !showSchool && profile.school.length >= 4
    ? new RegExp(profile.school.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")
    : undefined;
  const clean = (text: string) => redact(school ? text.replace(school, "[school hidden]") : text);
  const boundedText = (text: string, length: number) => clean(text).slice(0, length).trim();
  const cleanLink = (link: string) => {
    if (!link) return "";
    try {
      const decoded = decodeURIComponent(link);
      return clean(decoded) === decoded ? link : "";
    } catch { return ""; }
  };
  const cleanProject = (item: z.infer<typeof projectSchema>) => ({
    title: boundedText(item.title, 100), summary: boundedText(item.summary, 600), approach: boundedText(item.approach, 500),
    outcome: boundedText(item.outcome, 500), url: cleanLink(item.url),
  });
  return {
    name: boundedText(profile.name, 80), headline: boundedText(profile.headline, 140), about: boundedText(profile.about, 1200),
    subject: boundedText(profile.subject, 70), school: showSchool ? redact(profile.school).slice(0, 120).trim() : "", grade: showGrade ? boundedText(profile.grade, 30) : "",
    skills: profile.skills.map(skill => boundedText(skill, 40)), interests: profile.interests.map(interest => boundedText(interest, 60)),
    research: profile.research.map(cleanProject), projects: profile.projects.map(cleanProject),
    achievements: profile.achievements.map(achievement => boundedText(achievement, 180)), links: profile.links.map(cleanLink).filter(Boolean),
  };
}

export function searchProfiles(profiles: PublicProfile[], query: { q?: string; subject?: string; grade?: string; skill?: string; topic?: string; featured?: string }) {
  const terms = (query.q ?? "").toLowerCase().match(/[\p{L}\p{N}+#.-]+/gu) ?? [];
  return profiles.filter(profile => {
    if (query.featured === "1" && !profile.verified) return false;
    if (query.subject && profile.subject !== query.subject) return false;
    if (query.grade && profile.grade !== query.grade) return false;
    if (query.skill && !profile.skills.includes(query.skill)) return false;
    if (query.topic && !profile.interests.includes(query.topic)) return false;
    const searchable = [
      profile.name, profile.headline, profile.school, profile.subject, profile.about,
      ...profile.skills, ...profile.interests,
      ...[...profile.research, ...profile.projects].flatMap(item => [item.title, item.summary]),
    ].join(" ").toLowerCase();
    return terms.every(term => searchable.includes(term));
  }).sort((a, b) => Number(b.verified) - Number(a.verified) || (b.updated ?? "").localeCompare(a.updated ?? ""));
}

export const initials = (name: string) => name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join("").toUpperCase();
export const slugFor = (name: string, suffix: string) => {
  const base = name.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 55).replace(/^-|-$/g, "");
  return `${base || "student"}-${suffix}`;
};
