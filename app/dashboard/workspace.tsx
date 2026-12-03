"use client";

import { useActionState, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { Eye, FileText, Pencil, ShieldCheck, Sparkles } from "lucide-react";
import type { Row } from "../../lib/db";
import { profileSchema, publicSnapshot, type Profile } from "../../lib/profile";
import { ProfileContent } from "../profile-content";
import { update } from "./actions";

const initial = { message: "", ok: false };
const steps = [
  { title: "Consent", icon: ShieldCheck },
  { title: "Sources & AI", icon: Sparkles },
  { title: "Edit draft", icon: Pencil },
  { title: "Preview & publish", icon: Eye },
];

function ActionForm({ revision, command, children, label, disabled = false, onSubmit }: {
  revision: number; command: string; children?: ReactNode; label: string; disabled?: boolean;
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const [status, action, pending] = useActionState(update, initial);
  return <form action={action} className="stack" onSubmit={onSubmit}>
    <input type="hidden" name="revision" value={revision} /><input type="hidden" name="command" value={command} />
    {children}
    <button className={`button ${command === "unpublish" ? "secondary" : ""}`} disabled={pending || disabled}>
      {pending ? command === "generate" ? "Reading sources and generating…" : "Saving…" : label}
    </button>
    {status.message && <p className={`notice ${status.ok ? "ok" : ""}`} role="status">{status.message}</p>}
  </form>;
}

const fields = [["name", "Display name", 80], ["headline", "Headline", 140], ["school", "School", 120], ["grade", "Grade", 30], ["subject", "Primary subject", 70]] as const;
const groupFields = [["skills", "Skills"], ["interests", "Research interests"], ["achievements", "Achievements"], ["links", "Public links (HTTPS)"]] as const;
const workFields = [["title", "Title", 100], ["summary", "Summary and problem addressed", 600], ["approach", "Approach", 500], ["outcome", "Outcome", 500], ["url", "Public link (HTTPS)", 400]] as const;

function Editor({ row }: { row: Row }) {
  const [draft, setDraft] = useState(row.draft);
  const [lists, setLists] = useState(() => Object.fromEntries(groupFields.map(([key]) => [key, row.draft[key].join("\n")])));
  const value = { ...draft, ...Object.fromEntries(groupFields.map(([key]) => [key, lists[key].split("\n").map(line => line.trim()).filter(Boolean)])) };
  const [error, setError] = useState("");
  return <ActionForm revision={row.revision} command="save" label="Save private draft" onSubmit={event => {
    const result = profileSchema.safeParse(value);
    if (!result.success) {
      event.preventDefault();
      const issue = result.error.issues[0];
      setError(`${issue.path.join(" · ")} — ${issue.message}`);
    } else setError("");
  }}>
    <input type="hidden" name="draft" value={JSON.stringify(value)} />
    <div className="field-grid">{fields.map(([key, label, limit]) => <label key={key}>{label}
      <input value={draft[key]} maxLength={limit} onChange={event => setDraft({ ...draft, [key]: event.target.value })} />
    </label>)}</div>
    <label>About<textarea rows={4} maxLength={1200} value={draft.about} onChange={event => setDraft({ ...draft, about: event.target.value })} /></label>
    <div className="field-grid">{groupFields.map(([key, label]) => <label key={key}>{label}
      <textarea rows={3} placeholder="One item per line" value={lists[key]} onChange={event => setLists({ ...lists, [key]: event.target.value })} />
    </label>)}</div>
    {(["research", "projects"] as const).map(key => <fieldset className="stack" key={key}>
      <legend>{key === "research" ? "Research experience" : "Projects"}</legend>
      {draft[key].map((item, index) => <div className="panel stack work-fields" key={index}>
        {workFields.map(([field, label, limit]) => <label key={field}>{label}
          <input required={field === "title"} maxLength={limit} value={item[field]} onChange={event => setDraft({
            ...draft, [key]: draft[key].map((record, i) => i === index ? { ...record, [field]: event.target.value } : record),
          })} />
        </label>)}
        <button type="button" className="button secondary" onClick={() => setDraft({ ...draft, [key]: draft[key].filter((_, i) => i !== index) })}>Remove entry</button>
      </div>)}
      <button type="button" className="button secondary" disabled={draft[key].length >= 6} onClick={() => setDraft({
        ...draft, [key]: [...draft[key], { title: "", summary: "", approach: "", outcome: "", url: "" }],
      })}>Add {key === "projects" ? "project" : "research entry"}</button>
    </fieldset>)}
    {error && <p className="notice" role="alert">{error}</p>}
  </ActionForm>;
}

function Sources({ revision, aiReady }: { revision: number; aiReady: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>();
  return <ActionForm revision={revision} command="generate" label="Generate private draft" disabled={!aiReady}>
    <div className="drop-zone" onDragOver={event => event.preventDefault()} onDrop={event => {
      event.preventDefault();
      const dropped = event.dataTransfer.files[0];
      if (dropped && input.current) {
        const transfer = new DataTransfer();
        transfer.items.add(dropped);
        input.current.files = transfer.files;
        setFile(dropped);
      }
    }}>
      <FileText size={24} aria-hidden />
      <label htmlFor="resume">Choose or drop a PDF resume</label>
      <input id="resume" ref={input} type="file" accept=".pdf,application/pdf" name="resume" onChange={event => setFile(event.target.files?.[0])} />
      <span className="small">{file ? `${file.name} · ${Math.max(1, Math.round(file.size / 1024))} KB` : "Text-based PDF · up to 3 MB · first 10 pages"}</span>
      {file && <button type="button" className="button secondary" onClick={() => { if (input.current) input.current.value = ""; setFile(undefined); }}>Remove file</button>}
    </div>
    <label>Project notes or resume text
      <textarea name="source" rows={7} maxLength={6500} placeholder="Include project titles, what you did, skills you used and any public project links." />
    </label>
    <label className="check"><input name="providerConsent" type="checkbox" required /> I agree to send extracted text and my project notes to Groq to generate my draft.</label>
    <p className="small">Generation replaces the saved draft. Review the result before publishing.</p>
    {!aiReady && <p className="notice">AI generation awaits Groq configuration. You can edit your draft manually.</p>}
  </ActionForm>;
}

function Preview({ row }: { row: Row }) {
  const [school, setSchool] = useState(Boolean(row.published?.school));
  const [grade, setGrade] = useState(Boolean(row.published?.grade));
  const profile: Profile = publicSnapshot(row.draft, school, grade);
  return <>
    <p>Review the saved draft as visitors would see it. Remove personal details from any field or link before publishing.</p>
    <div className="preview"><ProfileContent profile={profile} verified={row.verified} /></div>
    <ActionForm command="publish" label={row.published ? "Publish changes" : "Publish profile"} revision={row.revision} disabled={!row.consent || !profile.name || !profile.headline}>
      <label className="check"><input type="checkbox" name="showSchool" checked={school} onChange={event => setSchool(event.target.checked)} /> Show school</label>
      <label className="check"><input type="checkbox" name="showGrade" checked={grade} onChange={event => setGrade(event.target.checked)} /> Show grade</label>
      <label className="check"><input name="approved" required type="checkbox" /> I reviewed this public profile and approve its publication.</label>
      {!row.consent && <p className="small">Enable public-directory consent to publish.</p>}
      {(!profile.name || !profile.headline) && <p className="small">Save a display name and headline in the editor to publish.</p>}
    </ActionForm>
    {row.published && <ActionForm command="unpublish" label="Unpublish profile" revision={row.revision} />}
  </>;
}

export function Workspace({ row, aiReady }: { row: Row; aiReady: boolean }) {
  const [step, setStep] = useState(row.published ? 3 : row.draft.name ? 2 : row.consent ? 1 : 0);
  const completed = [row.consent, Boolean(row.draft.name || row.draft.projects.length), Boolean(row.draft.name && row.draft.headline), Boolean(row.published)];
  return <div className="workspace">
    <nav className="step-nav" aria-label="Profile setup">
      {steps.map(({ title, icon: Icon }, index) => <button key={title} aria-current={index === step ? "step" : undefined} type="button" onClick={() => setStep(index)}>
        <Icon size={19} aria-hidden /><span>{title}</span>{completed[index] && <small aria-label="Complete">✓</small>}
      </button>)}
    </nav>
    <section className="panel workspace-panel">
      <h2>{steps[step].title}</h2>
      {step === 0 && <>
        <p>Choose whether you want to appear in the public directory. You can withdraw consent at any time. <Link href="/privacy">Read about privacy</Link>.</p>
        <ActionForm command="consent" label="Save consent" revision={row.revision}>
          <label className="check"><input key={String(row.consent)} name="consent" type="checkbox" defaultChecked={row.consent} /> Show my profile in the Buildemics public directory.</label>
          <p className="small">Turning consent off immediately removes a published profile. Publishing again requires a new review.</p>
        </ActionForm>
      </>}
      {step === 1 && <Sources revision={row.revision} aiReady={aiReady} />}
      {step === 2 && <Editor key={row.revision} row={row} />}
      {step === 3 && <Preview row={row} />}
    </section>
  </div>;
}
