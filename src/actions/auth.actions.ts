"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import { signIn } from "@/lib/auth";
import { safeRedirectPath, type ActionState } from "@/lib/utils";
import { loginSchema, registerSchema } from "@/lib/validations";

function text(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "");
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = { email: text(formData, "email"), password: text(formData, "password") };
  const parsed = loginSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      success: false,
      error: "Check the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values: { email: raw.email },
    };
  }

  const redirectTo = safeRedirectPath(formData.get("callbackUrl"));

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        error:
          error.type === "CredentialsSignin"
            ? "Incorrect email or password."
            : "Could not sign you in. Try again.",
        values: { email: raw.email },
      };
    }
    // signIn throws a redirect on success; let Next.js handle it.
    throw error;
  }

  return { success: true };
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const raw = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    password: text(formData, "password"),
  };
  const parsed = registerSchema.safeParse(raw);
  const values = { name: raw.name, email: raw.email };

  if (!parsed.success) {
    return {
      success: false,
      error: "Check the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
      values,
    };
  }

  const { name, email, password } = parsed.data;

  try {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (existing) {
      return {
        success: false,
        error: "An account with this email already exists.",
        fieldErrors: { email: ["An account with this email already exists."] },
        values,
      };
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const role = adminEmail && email === adminEmail ? "admin" : "user";

    await db.insert(users).values({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 10),
      role,
    });
  } catch (error) {
    console.error("registerAction failed:", error);
    return {
      success: false,
      error: "Could not create your account. Try again.",
      values,
    };
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/" });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        error: "Account created, but sign-in failed. Go to the sign-in page.",
        values,
      };
    }
    throw error;
  }

  return { success: true };
}
