import { Navbar } from "@/components/navbar";

export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        {children}
      </main>
      <footer className="border-t border-line py-8 text-center text-sm text-muted">
        Fieldnotes
      </footer>
    </>
  );
}
