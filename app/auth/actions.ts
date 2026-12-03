"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { auth, authReady } from "../../lib/db";

export type AuthStatus = { message: string };
const credentials = z.object({ email: z.email().max(254), password: z.string().min(8).max(128) });

export async function authenticate(_: AuthStatus, form: FormData): Promise<AuthStatus> {
  if (!authReady()) return { message: "Authentication is awaiting Supabase configuration." };
  const result = credentials.safeParse({ email: String(form.get("email")).trim(), password: form.get("password") });
  if (!result.success) return { message: "Enter a valid email and a password of 8 to 128 characters." };
  const client = await auth();
  if (form.get("mode") === "signup") {
    if (form.get("confirm") !== form.get("password")) return { message: "Passwords do not match. Re-enter both fields." };
    const { data, error } = await client.auth.signUp(result.data);
    if (error) return { message: error.status === 429 ? "Too many signups right now. Please wait a few minutes and try again." : "Signup could not be completed. Check your email or try signing in." };
    if (data.session) redirect("/dashboard");
    return { message: "Check your inbox for a confirmation link, then sign in." };
  }
  const { error } = await client.auth.signInWithPassword(result.data);
  if (error) return { message: "Sign-in failed. Check your credentials and confirm your email." };
  redirect("/dashboard");
}
