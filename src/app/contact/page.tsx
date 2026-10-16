import type { Metadata } from "next";
import { TopBar } from "@/components/TopBar";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch for freelance graphic design and video projects.",
};

export default function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <TopBar />
      <main className="mx-auto w-full max-w-lg flex-1 px-6 py-16 md:px-10 md:py-24">
        <h1 className="text-title font-normal tracking-tight text-foreground">
          Contact
        </h1>
        <p className="mt-4 text-sm text-muted">
          Have a project in mind? Send a message and I&apos;ll get back to you
          within a few days.
        </p>

        <form
          className="mt-12 space-y-6"
          action="https://formspree.io/f/your-form-id"
          method="POST"
        >
          <div>
            <label
              htmlFor="name"
              className="block text-xs text-muted"
            >
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground transition-colors focus:border-foreground focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="block text-xs text-muted"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="mt-2 w-full border-b border-border bg-transparent py-2 text-sm text-foreground transition-colors focus:border-foreground focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="message"
              className="block text-xs text-muted"
            >
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={5}
              required
              className="mt-2 w-full resize-y border-b border-border bg-transparent py-2 text-sm text-foreground transition-colors focus:border-foreground focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="text-sm text-foreground underline underline-offset-4 transition-opacity hover:opacity-70"
          >
            Send message
          </button>
        </form>
      </main>
    </div>
  );
}
