import type { MetadataRoute } from "next";
import { origin, publicProfiles } from "../lib/db";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [{ url: origin() }, ...((await publicProfiles()).map(profile => ({
    url: `${origin()}/students/${profile.slug}`,
    ...(profile.updated ? { lastModified: new Date(profile.updated) } : {}),
  })))];
}
