import type { Metadata } from "next";
import Link from "next/link";
import { registerAction } from "@/actions/auth.actions";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4 py-12">
      <Link href="/" className="mb-8 font-serif text-xl font-semibold">
        Fieldnotes
      </Link>
      <h1 className="mb-6 font-serif text-3xl font-semibold tracking-tight">
        Create account
      </h1>
      <AuthForm mode="register" action={registerAction} />
    </main>
  );
}
