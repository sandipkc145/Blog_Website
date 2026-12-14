"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import type { Post } from "@/db/schema";
import type { ActionState } from "@/lib/utils";

type Props = {
  mode: "create" | "edit";
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  post?: Pick<
    Post,
    "title" | "excerpt" | "content" | "coverImage" | "published"
  >;
};

export function PostForm({ mode, action, post }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    null,
  );

  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "edit" && state?.success) {
      router.push("/admin");
      router.refresh();
    }
    if (mode === "create" && state?.success) {
      setCoverImage("");
    }
  }, [mode, state, router]);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;

    const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
    const preset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
    if (!cloud || !preset) {
      setUploadError(
        "Uploads are not set up yet. Add the Cloudinary keys to .env.local, or paste an image link.",
      );
      input.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Choose an image under 5 MB.");
      input.value = "";
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", preset);
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
        { method: "POST", body },
      );
      const data = await res.json();
      if (!res.ok || !data.secure_url) {
        throw new Error(data.error?.message ?? "Upload failed.");
      }
      setCoverImage(data.secure_url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  // React resets uncontrolled forms after every action, so a failed submit
  // repopulates from the values the server sent back.
  const values = state && !state.success ? state.values : undefined;
  const fieldErrors = state && !state.success ? state.fieldErrors : undefined;

  const defaults = {
    title: values?.title ?? post?.title ?? "",
    excerpt: values?.excerpt ?? post?.excerpt ?? "",
    content: values?.content ?? post?.content ?? "",
    published: values ? values.published === "on" : (post?.published ?? false),
  };

  return (
    <form action={formAction} className="space-y-5" noValidate>
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          defaultValue={defaults.title}
          maxLength={150}
          required
          aria-invalid={Boolean(fieldErrors?.title)}
          aria-describedby={fieldErrors?.title ? "title-error" : undefined}
          className="field"
        />
        {fieldErrors?.title && (
          <p id="title-error" className="field-error">{fieldErrors.title[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="excerpt" className="mb-1 block text-sm font-medium">
          Summary <span className="font-normal text-muted">(shown on the home page)</span>
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          rows={2}
          defaultValue={defaults.excerpt}
          maxLength={300}
          aria-invalid={Boolean(fieldErrors?.excerpt)}
          aria-describedby={fieldErrors?.excerpt ? "excerpt-error" : undefined}
          className="field"
        />
        {fieldErrors?.excerpt && (
          <p id="excerpt-error" className="field-error">{fieldErrors.excerpt[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="content" className="mb-1 block text-sm font-medium">
          Body <span className="font-normal text-muted">(separate paragraphs with a blank line)</span>
        </label>
        <textarea
          id="content"
          name="content"
          rows={mode === "edit" ? 18 : 10}
          defaultValue={defaults.content}
          required
          aria-invalid={Boolean(fieldErrors?.content)}
          aria-describedby={fieldErrors?.content ? "content-error" : undefined}
          className="field font-serif text-base leading-relaxed"
        />
        {fieldErrors?.content && (
          <p id="content-error" className="field-error">{fieldErrors.content[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="coverImage" className="mb-1 block text-sm font-medium">
          Cover image <span className="font-normal text-muted">(optional)</span>
        </label>
        <input
          id="coverImage"
          name="coverImage"
          type="url"
          placeholder="https://example.com/photo.jpg"
          value={coverImage}
          onChange={(e) => setCoverImage(e.target.value)}
          aria-invalid={Boolean(fieldErrors?.coverImage)}
          className="field"
        />
        {fieldErrors?.coverImage && (
          <p className="field-error">{fieldErrors.coverImage[0]}</p>
        )}
        <div className="mt-2 flex items-center gap-3">
          <label className="btn btn-quiet cursor-pointer">
            {uploading ? "Uploading…" : "Upload from computer"}
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              disabled={uploading}
              className="sr-only"
            />
          </label>
          {coverImage && (
            <button
              type="button"
              onClick={() => setCoverImage("")}
              className="text-sm text-muted hover:text-ink"
            >
              Remove
            </button>
          )}
        </div>
        {uploadError && <p className="field-error">{uploadError}</p>}
        {coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverImage}
            alt=""
            className="mt-3 max-h-48 rounded-md border border-line"
          />
        )}
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="published"
          defaultChecked={defaults.published}
          className="size-4 accent-accent"
        />
        Publish now
      </label>

      <div aria-live="polite" className="min-h-5 text-sm">
        {state && !state.success && (
          <p role="alert" className="text-danger">{state.error}</p>
        )}
        {state?.success && state.message && (
          <p className="text-success">{state.message}</p>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {pending ? "Saving…" : mode === "create" ? "Save post" : "Save changes"}
        </button>
        {mode === "edit" && (
          <a href="/admin" className="btn btn-quiet">Cancel</a>
        )}
      </div>
    </form>
  );
}
