"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomBytes } from "node:crypto";
import { auth, changeProfile, ownProfile, requireUser, reserveGeneration } from "../../lib/db";
import { extractPdf, generateProfile } from "../../lib/generate";
import { profileSchema, publicSnapshot, slugFor } from "../../lib/profile";

export type Status = { message: string; ok: boolean };

export async function update(_: Status, form: FormData): Promise<Status> {
  const user = await requireUser();
  const command = form.get("command");
  try {
    const row = await ownProfile(user.id);
    const revision = Number(form.get("revision"));
    if (revision !== row.revision) throw new Error("Your profile changed in another tab. Reload before trying again.");
    let message: string;
    switch (command) {
      case "consent": {
        const consent = form.get("consent") === "on";
        await changeProfile(user.id, revision, consent
          ? { consent: true, consent_at: new Date().toISOString() }
          : { consent: false, consent_at: null, published: null, published_at: null });
        message = consent ? "Consent saved. Your profile requires a separate publish action." : "Consent withdrawn. Your profile is private.";
        break;
      }
      case "save": {
        const draft = profileSchema.parse(JSON.parse(String(form.get("draft"))));
        await changeProfile(user.id, revision, { draft });
        message = "Private draft saved.";
        break;
      }
      case "generate": {
        if (!process.env.GROQ_API_KEY) throw new Error("AI generation requires a configured Groq API key.");
        if (form.get("providerConsent") !== "on") throw new Error("Confirm that you agree to send the source text to Groq.");
        const description = String(form.get("source") ?? "").trim();
        if (description.length > 6500) throw new Error("Keep project notes under 6,500 characters.");
        const file = form.get("resume");
        const hasFile = file instanceof File && file.size > 0;
        if (!hasFile && description.length < 30) throw new Error("Add a PDF or at least 30 characters of project notes.");
        await reserveGeneration(user.id);
        const text = hasFile ? await extractPdf(file) : "";
        const draft = await generateProfile([description, text].filter(Boolean).join("\n\n"));
        await changeProfile(user.id, revision, { draft });
        message = "Draft generated. Review every field before publishing.";
        break;
      }
      case "publish": {
        if (!row.consent) throw new Error("Enable public directory consent before publishing.");
        if (form.get("approved") !== "on") throw new Error("Confirm that you reviewed your public profile.");
        if (!row.draft.name || !row.draft.headline) throw new Error("Save a display name and headline before publishing.");
        const published = publicSnapshot(row.draft, form.get("showSchool") === "on", form.get("showGrade") === "on");
        const slug = row.slug ?? slugFor(published.name, randomBytes(5).toString("hex"));
        await changeProfile(user.id, revision, { published, published_at: new Date().toISOString(), slug });
        message = "Profile published.";
        break;
      }
      case "unpublish":
        await changeProfile(user.id, revision, { published: null, published_at: null });
        message = "Profile unpublished.";
        break;
      default:
        throw new Error("Unknown profile action.");
    }
    revalidatePath("/");
    revalidatePath("/dashboard");
    return { ok: true, message };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error. Try again.";
    return { ok: false, message: message.startsWith("[") || error instanceof SyntaxError ? "Check the field lengths, required titles and HTTPS links." : message };
  }
}

export async function logout() {
  await requireUser();
  const client = await auth();
  await client.auth.signOut();
  redirect("/login");
}
