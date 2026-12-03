import { redirect } from "next/navigation";
import { auth, authReady } from "../../lib/db";
import { AuthForm } from "./form";
export async function AuthPage({ signup, invalid }: { signup: boolean; invalid?: boolean }) {
  const ready = authReady();
  if (ready) {
    const client = await auth();
    const { data } = await client.auth.getUser();
    if (data.user) redirect("/dashboard");
  }
  return <div className="shell auth-page"><AuthForm signup={signup} ready={ready} invalid={invalid} /></div>;
}
