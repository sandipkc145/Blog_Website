import Link from "next/link";
import { auth, signOut } from "@/lib/auth";

export async function Navbar() {
  const session = await auth();
  const user = session?.user;

  return (
    <header className="border-b border-line bg-surface">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6"
      >
        <Link href="/" className="font-serif text-xl font-semibold tracking-tight">
          Fieldnotes
        </Link>

        <ul className="flex items-center gap-3 text-sm">
          {user?.role === "admin" && (
            <li>
              <Link href="/admin" className="rounded-md px-2 py-1.5 font-medium text-accent hover:bg-paper">
                Admin
              </Link>
            </li>
          )}
          {user ? (
            <>
              <li className="hidden text-muted sm:block">{user.name}</li>
              <li>
                <form
                  action={async () => {
                    "use server";
                    await signOut({ redirectTo: "/" });
                  }}
                >
                  <button type="submit" className="btn btn-quiet">
                    Sign out
                  </button>
                </form>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link href="/login" className="rounded-md px-2 py-1.5 hover:bg-paper">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="btn btn-primary">
                  Create account
                </Link>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
