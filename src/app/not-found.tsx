import Link from "next/link";
import { TopBar } from "@/components/TopBar";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopBar />
      <main className="mx-auto flex flex-1 flex-col justify-center px-6 py-16 md:px-10">
        <h1 className="text-title font-normal tracking-tight text-foreground">
          Page not found
        </h1>
        <p className="mt-4 text-sm text-muted">
          The page you&apos;re looking for doesn&apos;t exist.
        </p>
        <Link
          href="/"
          className="mt-8 text-sm text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
        >
          Back to work
        </Link>
      </main>
    </div>
  );
}
