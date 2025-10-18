import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PDF Tools",
  description: "Simple web tools to merge, split, rotate and extract text from PDFs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen bg-background text-foreground`}>
        <header className="border-b border-black/10 dark:border-white/10 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="mx-auto max-w-5xl px-4 py-4 flex items-center justify-between">
            <Link href="/" className="font-semibold tracking-tight text-lg">PDF Tools</Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/merge" className="hover:underline">Merge</Link>
              <Link href="/split" className="hover:underline">Split</Link>
              <Link href="/rotate" className="hover:underline">Rotate</Link>
              <Link href="/extract-text" className="hover:underline">Extract Text</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">
          {children}
        </main>
        <footer className="mt-12 border-t border-black/10 dark:border-white/10">
          <div className="mx-auto max-w-5xl px-4 py-6 text-xs text-black/60 dark:text-white/60">
            Built with Next.js and pdf-lib.
          </div>
        </footer>
      </body>
    </html>
  );
}
