import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updatePostAction } from "@/actions/post.actions";
import { PostForm } from "@/components/post-form";
import { getPostById } from "@/lib/queries";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit post" };

type Props = { params: Promise<{ id: string }> };

export default async function EditPostPage({ params }: Props) {
  const { id } = await params;
  if (!isUuid(id)) notFound();

  const post = await getPostById(id);
  if (!post) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin" className="text-sm text-muted hover:text-ink">
        ← Back to posts
      </Link>
      <h1 className="mt-4 mb-6 font-serif text-3xl font-semibold tracking-tight">
        Edit post
      </h1>
      <div className="rounded-lg border border-line bg-surface p-6">
        <PostForm
          mode="edit"
          post={post}
          action={updatePostAction.bind(null, post.id)}
        />
      </div>
    </div>
  );
}
