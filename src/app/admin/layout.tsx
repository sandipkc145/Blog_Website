import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { auth } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Second line of defense behind middleware.ts.
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/admin");
  if (session.user.role !== "admin") redirect("/");

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">{children}</main>
    </>
  );
}
