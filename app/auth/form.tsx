"use client";

import Link from "next/link";
import { useActionState } from "react";
import { authenticate } from "./actions";

export function AuthForm({ signup, ready, invalid }: { signup: boolean; ready: boolean; invalid?: boolean }) {
  const [status, action, pending] = useActionState(authenticate, { message: "" });
  return <section className="panel auth-panel">
    <p className="eyebrow">STUDENT ACCOUNT</p>
    <h1>{signup ? "Create an account" : "Sign in"}</h1>
    <p>{signup ? "Build a profile and share your research when you’re ready." : "Open your private profile workspace."}</p>
    {!ready && <p className="notice">Student accounts are awaiting Supabase configuration.</p>}
    {invalid && <p className="notice">This confirmation link is invalid or has expired.</p>}
    <form action={action} className="stack">
      <input type="hidden" name="mode" value={signup ? "signup" : "login"} />
      <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" minLength={8} maxLength={128} autoComplete={signup ? "new-password" : "current-password"} required /></label>
      {signup && <label>Confirm password<input name="confirm" type="password" minLength={8} maxLength={128} autoComplete="new-password" required
        onInput={event => { const field = event.currentTarget; const password = (field.form?.elements.namedItem("password") as HTMLInputElement | null)?.value; field.setCustomValidity(field.value && field.value !== password ? "Passwords do not match." : ""); }} /></label>}
      <button className="button" disabled={pending || !ready}>{pending ? "Please wait…" : signup ? "Create account" : "Sign in"}</button>
      {status.message && <p role="status" className="notice">{status.message}</p>}
    </form>
    <p>{signup ? "Already have an account?" : "New to the directory?"} <Link href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link></p>
  </section>;
}
