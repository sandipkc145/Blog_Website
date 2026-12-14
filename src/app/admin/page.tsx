import Link from "next/link";
import { createPostAction } from "@/actions/post.actions";
import { DeletePostButton } from "@/components/delete-post-button";
import { PostForm } from "@/components/post-form";
import { PublishToggleButton } from "@/components/publish-toggle-button";
import { getAllPosts } from "@/lib/queries";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const posts = await getAllPosts();

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section aria-labelledby="posts-heading">
        <h1 id="posts-heading" className="font-serif text-3xl font-semibold tracking-tight">
          Posts
        </h1>
        <p className="mt-1 text-sm text-muted">
          {posts.length} total, drafts included.
        </p>

        {posts.length === 0 ? (
          <p className="mt-6 rounded-lg border border-dashed border-line bg-surface p-8 text-muted">
            No posts yet. Write your first one in the form.
          </p>
        ) : (
          <ul className="mt-6 divide-y divide-line rounded-lg border border-line bg-surface">
            {posts.map((post) => (
              <li key={post.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="block truncate font-medium hover:text-accent"
                  >
                    {post.title}
                  </Link>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <span className={post.published ? "font-medium text-success" : ""}>
                      {post.published ? "Published" : "Draft"}
                    </span>
                    <span>Updated {formatDate(post.updatedAt)}</span>
                    <span className="truncate">/{post.slug}</span>
                  </p>
                </div>
                <div className="flex flex-wrap items-start gap-2">
                  {post.published && (
                    <Link href={`/blog/${post.slug}`} className="btn btn-quiet">View</Link>
                  )}
                  <Link href={`/admin/posts/${post.id}/edit`} className="btn btn-quiet">Edit</Link>
                  <PublishToggleButton id={post.id} published={post.published} />
                  <DeletePostButton id={post.id} title={post.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside aria-labelledby="new-post-heading" className="lg:sticky lg:top-6 lg:self-start">
        <div className="rounded-lg border border-line bg-surface p-5">
          <h2 id="new-post-heading" className="mb-4 font-serif text-xl font-semibold">
            New post
          </h2>
          <PostForm mode="create" action={createPostAction} />
        </div>
      </aside>
    </div>
  );
}
