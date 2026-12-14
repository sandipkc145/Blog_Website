"use server";

import { and, eq, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isUuid, slugify, type ActionState } from "@/lib/utils";
import { idSchema, postSchema } from "@/lib/validations";

const NOT_AUTHORIZED: ActionState = {
  success: false,
  error: "You are not allowed to do that.",
};

/** Defense in depth: middleware already guards /admin, every mutation re-checks. */
async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "admin") return null;
  return session.user;
}

function readPostForm(formData: FormData) {
  return {
    title: String(formData.get("title") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    content: String(formData.get("content") ?? ""),
    coverImage: String(formData.get("coverImage") ?? ""),
    published: formData.get("published") === "on",
  };
}

function toValues(raw: ReturnType<typeof readPostForm>): Record<string, string> {
  return {
    title: raw.title,
    excerpt: raw.excerpt,
    content: raw.content,
    coverImage: raw.coverImage,
    published: raw.published ? "on" : "",
  };
}

function validationFailure(
  raw: ReturnType<typeof readPostForm>,
  error: ZodError,
): ActionState {
  return {
    success: false,
    error: "Check the highlighted fields.",
    fieldErrors: error.flatten().fieldErrors,
    values: toValues(raw),
  };
}

async function generateUniqueSlug(
  title: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(title) || "post";
  let candidate = base;
  let suffix = 2;

  for (;;) {
    const [hit] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(
        excludeId
          ? and(eq(posts.slug, candidate), ne(posts.id, excludeId))
          : eq(posts.slug, candidate),
      )
      .limit(1);
    if (!hit) return candidate;
    candidate = `${base}-${suffix++}`;
  }
}

function revalidateBlog(slug?: string, id?: string) {
  revalidatePath("/");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/blog/${slug}`);
  if (id) revalidatePath(`/admin/posts/${id}/edit`);
}

export async function createPostAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return NOT_AUTHORIZED;

  const raw = readPostForm(formData);
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return validationFailure(raw, parsed.error);

  const { title, excerpt, content, coverImage, published } = parsed.data;

  try {
    const slug = await generateUniqueSlug(title);
    await db.insert(posts).values({
      title,
      slug,
      excerpt: excerpt || null,
      content,
      coverImage: coverImage || null,
      published,
      publishedAt: published ? new Date() : null,
      authorId: admin.id,
    });
    revalidateBlog(slug);
  } catch (error) {
    console.error("createPostAction failed:", error);
    return {
      success: false,
      error: "Could not save the post. Try again.",
      values: toValues(raw),
    };
  }

  return {
    success: true,
    message: published ? "Post published." : "Draft saved.",
  };
}

export async function updatePostAction(
  id: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return NOT_AUTHORIZED;
  if (!isUuid(id)) return { success: false, error: "Invalid post id." };

  const raw = readPostForm(formData);
  const parsed = postSchema.safeParse(raw);
  if (!parsed.success) return validationFailure(raw, parsed.error);

  const { title, excerpt, content, coverImage, published } = parsed.data;

  try {
    const [existing] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, id))
      .limit(1);
    if (!existing) return { success: false, error: "Post not found." };

    // Keep URLs stable once a post has gone live; only re-slug untouched drafts.
    const slug =
      existing.publishedAt || title === existing.title
        ? existing.slug
        : await generateUniqueSlug(title, id);

    await db
      .update(posts)
      .set({
        title,
        slug,
        excerpt: excerpt || null,
        content,
        coverImage: coverImage || null,
        published,
        publishedAt:
          published && !existing.publishedAt ? new Date() : existing.publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, id));

    revalidateBlog(existing.slug, id);
    revalidateBlog(slug, id);
  } catch (error) {
    console.error("updatePostAction failed:", error);
    return {
      success: false,
      error: "Could not update the post. Try again.",
      values: toValues(raw),
    };
  }

  return { success: true, message: "Changes saved." };
}

export async function togglePublishAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return NOT_AUTHORIZED;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { success: false, error: "Invalid post id." };

  try {
    const [existing] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, parsedId.data))
      .limit(1);
    if (!existing) return { success: false, error: "Post not found." };

    const next = !existing.published;
    await db
      .update(posts)
      .set({
        published: next,
        publishedAt: next && !existing.publishedAt ? new Date() : existing.publishedAt,
        updatedAt: new Date(),
      })
      .where(eq(posts.id, existing.id));

    revalidateBlog(existing.slug, existing.id);
    return { success: true, message: next ? "Post published." : "Moved to drafts." };
  } catch (error) {
    console.error("togglePublishAction failed:", error);
    return { success: false, error: "Could not change the publish status." };
  }
}

export async function deletePostAction(id: string): Promise<ActionState> {
  const admin = await requireAdmin();
  if (!admin) return NOT_AUTHORIZED;

  const parsedId = idSchema.safeParse(id);
  if (!parsedId.success) return { success: false, error: "Invalid post id." };

  try {
    const [deleted] = await db
      .delete(posts)
      .where(eq(posts.id, parsedId.data))
      .returning({ slug: posts.slug });
    if (!deleted) return { success: false, error: "Post not found." };

    revalidateBlog(deleted.slug);
    return { success: true, message: "Post deleted." };
  } catch (error) {
    console.error("deletePostAction failed:", error);
    return { success: false, error: "Could not delete the post. Try again." };
  }
}
