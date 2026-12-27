import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Syne, Playfair_Display, Work_Sans, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { AppHeader } from "@/components/layout/app-header";
import { AppFooter } from "@/components/layout/app-footer";
import { StorageScopeServer } from "@/components/layout/storage-scope-server";
import { InteractiveBackdrop } from "@/components/layout/interactive-backdrop";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const playfairDisplay = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const metadataOrigin =
  process.env["NEXT_PUBLIC_APP_URL"]?.trim() ||
  process.env["BETTER_AUTH_URL"]?.trim() ||
  "https://dsa-compass-alpha.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(metadataOrigin),
  title: "DSA Compass — Unified Technical Interview Preparation",
  description:
    "An original, unified DSA preparation platform for college students. Track progress across overlapping curated sheets, schedule spaced revision, and resume preparation seamlessly.",
  openGraph: {
    title: "DSA Compass — Unified Technical Interview Preparation",
    description:
      "Track progress across overlapping curated DSA sheets, practice in browser sandboxes, and schedule spaced repetition.",
    type: "website",
    siteName: "DSA Compass",
  },
  twitter: {
    card: "summary_large_image",
    title: "DSA Compass — Unified Technical Interview Preparation",
    description:
      "Track progress across overlapping curated DSA sheets, practice in browser sandboxes, and schedule spaced repetition.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${playfairDisplay.variable} ${workSans.variable} ${sourceCodePro.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="relative flex min-h-full flex-col bg-[var(--bg-page)] text-base text-[var(--text-primary)] selection:bg-[var(--brand-primary)] selection:text-white">
        {/* Interactive Ambient Aurora Mesh & Cursor Spotlight Backdrop */}
        <Suspense fallback={null}>
          <InteractiveBackdrop />
        </Suspense>

        {/* Floating Liquid Glass Navbar */}
        <Suspense fallback={<div className="h-20 w-full" aria-hidden="true" />}>
          <AppHeader />
        </Suspense>

        <main
          id="main-content"
          className="animate-page-enter relative z-0 mx-auto w-full max-w-[var(--content-max-w)] flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8"
        >
          {children}
        </main>

        <AppFooter />

        <Suspense fallback={null}>
          <StorageScopeServer />
        </Suspense>
      </body>
    </html>
  );
}
