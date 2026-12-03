"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";

export function Share() {
  const [status, setStatus] = useState("");
  return <div><button className="button secondary" onClick={async () => {
    try { await navigator.clipboard.writeText(window.location.href); setStatus("Link copied"); }
    catch { setStatus("Copy the URL from your address bar."); }
  }}><Link2 size={17} aria-hidden /> Copy profile link</button><p className="small" role="status">{status}</p></div>;
}
