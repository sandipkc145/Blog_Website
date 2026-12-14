import { desc, eq, getTableColumns, and } from "drizzle-orm";
import { db } from "@/db";
import { posts, users, type PostWithAuthor } from "@/db/schema";

const postWithAuthor = {
  ...getTableColumns(posts),
  authorName: users.name,
};

export async function getPublishedPosts(): Promise<PostWithAuthor[]> {
  return db
    .select(postWithAuthor)
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.published, true))
    .orderBy(desc(posts.publishedAt), desc(posts.createdAt));
}

export async function getPublishedPostBySlug(
  slug: string,
): Promise<PostWithAuthor | null> {
  const [post] = await db
    .select(postWithAuthor)
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(and(eq(posts.slug, slug), eq(posts.published, true)))
    .limit(1);
  return post ?? null;
}

export async function getAllPosts(): Promise<PostWithAuthor[]> {
  return db
    .select(postWithAuthor)
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .orderBy(desc(posts.updatedAt));
}

export async function getPostById(id: string): Promise<PostWithAuthor | null> {
  const [post] = await db
    .select(postWithAuthor)
    .from(posts)
    .leftJoin(users, eq(posts.authorId, users.id))
    .where(eq(posts.id, id))
    .limit(1);
  return post ?? null;
}
