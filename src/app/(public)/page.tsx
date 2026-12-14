import { PostCard } from "@/components/post-card";
import { getPublishedPosts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const posts = await getPublishedPosts();

  return (
    <>
      <header className="mb-12 max-w-2xl">
        <h1 className="font-serif text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
          Fieldnotes
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-muted">
          Short, practical writing from the people who build the product.
        </p>
      </header>

      {posts.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line bg-surface p-8 text-muted">
          Nothing published yet. New posts will show up here.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}
