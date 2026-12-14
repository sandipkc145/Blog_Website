import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .email("Enter a valid email address.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password."),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email,
  // bcrypt only uses the first 72 bytes, so cap there.
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password must be 72 characters or fewer."),
});

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(150, "Title must be 150 characters or fewer."),
  excerpt: z
    .string()
    .trim()
    .max(300, "Excerpt must be 300 characters or fewer."),
  content: z.string().trim().min(10, "Content must be at least 10 characters."),
  coverImage: z
    .string()
    .trim()
    .max(500, "Image link is too long.")
    .refine(
      (v) => v === "" || /^https?:\/\//i.test(v),
      "Enter a full image link starting with https://",
    ),
  published: z.boolean(),
});

export const idSchema = z.string().uuid("Invalid post id.");

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type PostInput = z.infer<typeof postSchema>;
