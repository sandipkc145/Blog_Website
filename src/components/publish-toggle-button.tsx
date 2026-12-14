"use client";

import { useState, useTransition } from "react";
import { togglePublishAction } from "@/actions/post.actions";

export function PublishToggleButton({
  id,
  published,
}: {
  id: string;
  published: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleClick() {
    setError(null);
    startTransition(async () => {
      const result = await togglePublishAction(id);
      if (result && !result.success) setError(result.error);
    });
  }

  return (
    <span className="inline-flex flex-col items-start">
      <button type="button" onClick={handleClick} disabled={pending} className="btn btn-quiet">
        {pending ? "Saving…" : published ? "Unpublish" : "Publish"}
      </button>
      {error && <span role="alert" className="mt-1 text-xs text-danger">{error}</span>}
    </span>
  );
}
