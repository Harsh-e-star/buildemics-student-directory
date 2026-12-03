import type { Metadata } from "next";
export const metadata: Metadata = { title: "Privacy" };
export default function Privacy() {
  return <article className="shell reading"><h1>Privacy</h1>
    <h2>What you share</h2><p>Drafts are private. Public directory consent and a separate publish action are required. You can preview exactly what will appear, including whether to display your school and grade. Your account email stays private.</p>
    <h2>AI generation</h2><p>We extract text from uploaded PDFs and send it with your project notes to Groq after your confirmation. Avoid personal contact information, dates of birth and private details in uploads or notes. We process PDFs in memory and keep the editable draft.</p>
    <h2>Removing your profile</h2><p>Withdraw consent or unpublish in your dashboard to remove your profile from the directory, its public URL and the discovery feeds. Search engines and third parties may retain copies they collected earlier.</p>
    <h2>Assignment demonstration</h2><p>Seed profiles are fictional. Use fictional inputs when evaluating the assignment. Use with real students calls for age-appropriate consent, guardian authorization where applicable, moderation and a jurisdiction-specific privacy review.</p>
  </article>;
}
