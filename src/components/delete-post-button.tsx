"use client";

import { useState, useTransition } from "react";
import { deletePostAction } from "@/actions/post.actions";

export function DeletePostButton({ id, title }: { id: string; title: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    if (!window.confirm(`Delete “${title}”? This can’t be undone.`)) return;
    setError(null);
    startTransition(async () => {
      const result = await deletePostAction(id);
      if (result && !result.success) setError(result.error);
    });
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button type="button" onClick={handleClick} disabled={pending} className="btn btn-danger">
        {pending ? "Deleting…" : "Delete"}
      </button>
      {error && <span role="alert" className="mt-1 text-xs text-danger">{error}</span>}
    </span>
  );
}
