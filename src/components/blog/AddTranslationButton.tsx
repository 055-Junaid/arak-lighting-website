"use client";
import { useState } from "react";
import { createTranslationAction } from "@/lib/blog/actions";

// Starts the missing language from the blog list; on success the action opens the new draft.
export function AddTranslationButton({ id, label, className }: { id: string; label: string; className?: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  return <>
    <button type="button" className={className} disabled={pending} onClick={async () => {
      setPending(true); setError("");
      const result = await createTranslationAction(id);
      if (result?.error) { setError(result.error); setPending(false); }
    }}>{pending ? "Starting…" : label}</button>
    {error && <span role="alert">{error}</span>}
  </>;
}
