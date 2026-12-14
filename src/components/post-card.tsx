import Link from "next/link";
import type { PostWithAuthor } from "@/db/schema";
import { formatDate, makeExcerpt } from "@/lib/utils";

export function PostCard({ post }: { post: PostWithAuthor }) {
  return (
    <article className="relative flex h-full flex-col rounded-lg border border-line bg-surface p-6 transition-colors hover:border-accent">
      {post.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.coverImage}
          alt=""
          className="mb-4 aspect-[16/9] w-full rounded-md object-cover"
        />
      )}
      <p className="text-sm text-muted">
        <time dateTime={post.publishedAt?.toISOString()}>
          {formatDate(post.publishedAt)}
        </time>
        {post.authorName ? ` by ${post.authorName}` : null}
      </p>
      <h2 className="mt-3 font-serif text-2xl font-semibold leading-snug tracking-tight">
        <Link
          href={`/blog/${post.slug}`}
          className="after:absolute after:inset-0 after:content-['']"
        >
          {post.title}
        </Link>
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-muted">
        {makeExcerpt(post.excerpt, post.content)}
      </p>
    </article>
  );
}
