import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { Providers } from "./providers";

// Note: next/font/google requires fetching webfonts at build time. To keep
// this project buildable in fully offline/restricted network environments
// (and to avoid a hard runtime dependency on Google's font CDN), SRMS uses a
// carefully tuned native system-font stack instead — see the
// `--font-display` / `--font-sans` variables in globals.css. Swap in
// next/font/google (Sora + Inter) freely in environments with open network
// access; the class names below already match that pairing's intent.
const fontVariables = "";

export const metadata: Metadata = {
  title: "SRMS — Smart Real Estate Management System",
  description:
    "Search, book and manage residential and commercial properties with a modern, role-based real estate platform.",
};

export const viewport: Viewport = {
  themeColor: "#0a1630",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${fontVariables} h-full`} suppressHydrationWarning>
      <body className="flex min-h-full flex-col antialiased">
        <Providers>
          <Navbar />
          <ErrorBoundary fallbackTitle="This page hit a snag">
            <main className="flex-1">{children}</main>
          </ErrorBoundary>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
