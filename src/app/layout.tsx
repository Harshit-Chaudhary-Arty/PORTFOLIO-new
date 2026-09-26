import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { DevAdminLink } from "@/components/DevAdminLink";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: {
    default: "Portfolio — Graphic Design & Video",
    template: "%s — Portfolio",
  },
  description:
    "Freelance graphic design and video work. Selected projects in branding, motion, and editorial.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} min-h-full`} suppressHydrationWarning>
      <body className="min-h-full antialiased" suppressHydrationWarning>
        <SmoothScroll>
          {children}
          <DevAdminLink />
        </SmoothScroll>
        <div className="site-grain" aria-hidden />
      </body>
    </html>
  );
}
