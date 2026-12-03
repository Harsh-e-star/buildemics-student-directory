import { origin, publicProfiles } from "../../lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const escape = (value: string) => value.replace(/[\r\n]+/g, " ").replace(/[\[\]\\]/g, "\\$&");
  const links = (await publicProfiles()).map(profile =>
    `- [${escape(profile.name)}](${origin()}/students/${profile.slug}): ${escape([profile.headline, profile.subject, ...profile.skills.slice(0, 3)].filter(Boolean).join(" · "))}${profile.sample ? " (fictional sample)" : ""}`);
  return new Response(["# Buildemics Student Directory", "", "> Public portfolios shared by students who have opted in. Fictional samples are labeled.", "", "## Directory", `- [Browse the directory](${origin()}/)`, "", "## Profiles", ...links, ""].join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
}
