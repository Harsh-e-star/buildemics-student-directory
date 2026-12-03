import Link from "next/link";

export default function NotFound() {
  return <section className="shell reading"><h1>Page unavailable</h1>
    <p>This address may have changed or the profile may be private.</p>
    <p><Link href="/">Browse the student directory</Link></p>
  </section>;
}
