import Link from "next/link";
import { AppShell } from "@/components/AppShell";

export default function NotFound() {
  return (
    <AppShell>
      <main className="flex flex-1 flex-col justify-center px-5 py-16 md:px-10">
        <h1 className="text-title font-normal tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="mt-4 text-sm text-muted">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/design"
          className="mt-8 text-sm text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
        >
          Back to work
        </Link>
      </main>
    </AppShell>
  );
}
