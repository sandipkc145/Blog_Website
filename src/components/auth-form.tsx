"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ActionState } from "@/lib/utils";

type Props = {
  mode: "login" | "register";
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  callbackUrl?: string;
};

export function AuthForm({ mode, action, callbackUrl }: Props) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    action,
    null,
  );
  const isRegister = mode === "register";
  const values = state && !state.success ? state.values : undefined;
  const fieldErrors = state && !state.success ? state.fieldErrors : undefined;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

      {isRegister && (
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-medium">Name</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            defaultValue={values?.name ?? ""}
            required
            aria-invalid={Boolean(fieldErrors?.name)}
            className="field"
          />
          {fieldErrors?.name && <p className="field-error">{fieldErrors.name[0]}</p>}
        </div>
      )}

      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          defaultValue={values?.email ?? ""}
          required
          aria-invalid={Boolean(fieldErrors?.email)}
          className="field"
        />
        {fieldErrors?.email && <p className="field-error">{fieldErrors.email[0]}</p>}
      </div>

      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete={isRegister ? "new-password" : "current-password"}
          required
          aria-invalid={Boolean(fieldErrors?.password)}
          className="field"
        />
        {fieldErrors?.password && <p className="field-error">{fieldErrors.password[0]}</p>}
        {isRegister && !fieldErrors?.password && (
          <p className="mt-1 text-xs text-muted">At least 8 characters.</p>
        )}
      </div>

      <div aria-live="polite" className="min-h-5 text-sm">
        {state && !state.success && (
          <p role="alert" className="text-danger">{state.error}</p>
        )}
      </div>

      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "One moment…" : isRegister ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-muted">
        {isRegister ? (
          <>Already have an account? <Link href="/login" className="font-medium text-accent hover:underline">Sign in</Link></>
        ) : (
          <>New here? <Link href="/register" className="font-medium text-accent hover:underline">Create an account</Link></>
        )}
      </p>
    </form>
  );
}
