import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { empty, profileSchema, type Profile, type PublicProfile } from "./profile";
import { samples } from "./seed";

export const authReady = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const databaseReady = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
export const origin = () => (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");

export async function auth() {
  const jar = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: values => {
        try { values.forEach(({ name, value, options }) => jar.set(name, value, options)); }
        catch { /* Middleware refreshes cookies during page rendering. */ }
      },
    },
  });
}

export const requireUser = cache(async () => {
  if (!authReady()) redirect("/login");
  const client = await auth();
  const { data: { user } } = await client.auth.getUser();
  if (!user) redirect("/login");
  return user;
});

function db() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export interface Row {
  slug: string | null;
  consent: boolean;
  draft: Profile;
  published: Profile | null;
  verified: boolean;
  revision: number;
}

export async function ownProfile(owner: string): Promise<Row> {
  const { data, error } = await db().from("student_profiles")
    .select("slug,consent,draft,published,verified,revision").eq("owner", owner).maybeSingle();
  if (error) throw new Error("Could not load your profile.");
  return data ? { ...data, draft: profileSchema.catch(empty).parse(data.draft) } : {
    slug: null, consent: false, draft: empty, published: null, verified: false, revision: 0,
  };
}

export async function changeProfile(owner: string, revision: number, updates: Record<string, unknown>) {
  const client = db();
  const { error: createError } = await client.from("student_profiles").upsert({ owner }, { onConflict: "owner", ignoreDuplicates: true });
  if (createError) throw new Error("Could not create your profile.");
  const { data, error } = await client.from("student_profiles")
    .update({ ...updates, revision: revision + 1 }).eq("owner", owner).eq("revision", revision).select("revision").maybeSingle();
  if (error) throw new Error("Could not save your profile.");
  if (!data) throw new Error("Your profile changed in another tab. Reload before trying again.");
}

export async function reserveGeneration(owner: string) {
  const client = db();
  const { error: createError } = await client.from("student_profiles").upsert({ owner }, { onConflict: "owner", ignoreDuplicates: true });
  if (createError) throw new Error("Could not create your profile.");
  const cutoff = new Date(Date.now() - 60_000).toISOString();
  const { data, error } = await client.from("student_profiles").update({ last_generation_at: new Date().toISOString() })
    .eq("owner", owner).or(`last_generation_at.is.null,last_generation_at.lt.${cutoff}`).select("owner").maybeSingle();
  if (error || !data) throw new Error("Please wait a minute before generating again.");
}

export const publicProfiles = cache(async (): Promise<PublicProfile[]> => {
  if (!databaseReady()) return samples;
  const { data, error } = await db().from("student_profiles").select("slug,published,published_at,verified")
    .eq("consent", true).not("published", "is", null).order("verified", { ascending: false }).order("published_at", { ascending: false }).order("slug").limit(1000);
  if (error) throw new Error("The student directory is temporarily unavailable.");
  return [...data.flatMap(row => {
    const result = profileSchema.safeParse(row.published);
    return row.slug && result.success ? [{ ...result.data, slug: row.slug, verified: row.verified, updated: row.published_at }] : [];
  }), ...samples];
});

export const publicProfile = cache(async (slug: string): Promise<PublicProfile | undefined> => {
  const sample = samples.find(item => item.slug === slug);
  if (sample || !databaseReady()) return sample;
  const { data, error } = await db().from("student_profiles").select("slug,published,published_at,verified")
    .eq("slug", slug).eq("consent", true).not("published", "is", null).maybeSingle();
  if (error) throw new Error("The profile is temporarily unavailable.");
  const result = profileSchema.safeParse(data?.published);
  if (data && result.success) return { ...result.data, slug, verified: data.verified, updated: data.published_at };
});
