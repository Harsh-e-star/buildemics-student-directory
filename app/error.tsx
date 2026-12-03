"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <section className="shell reading"><h1>Something went wrong</h1>
    <p>The page could not be loaded. Please try again.</p>
    <button type="button" className="button" onClick={reset}>Try again</button>
  </section>;
}
