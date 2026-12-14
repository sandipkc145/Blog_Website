import type { Metadata } from "next";
import Link from "next/link";
import { loginAction } from "@/actions/auth.actions";
import { AuthForm } from "@/components/auth-form";
import { safeRedirectPath } from "@/lib/utils";

export const metadata: Metadata = { title: "Sign in" };

type Props = { searchParams: Promise<{ callbackUrl?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const { callbackUrl } = await searchParams;

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-12">
      <Link href="/" className="mb-8 font-serif text-xl font-semibold">
        Fieldnotes
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold tracking-tight">
        Sign in
      </h1>
      <AuthForm
        mode="login"
        action={loginAction}
        callbackUrl={safeRedirectPath(callbackUrl ?? null)}
      />
    </main>
  );
}
