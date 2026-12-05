import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Tugas Kuliah",
  description:
    "Aplikasi manajemen tugas kuliah modern untuk mencatat, memantau progres, dan mengatur deadline akademik mahasiswa.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${schibsted.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-stabilo selection:text-ink-900">
        <a
          href="#dashboard-heading"
          className="visually-hidden focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-md focus:bg-ink-900 focus:px-3.5 focus:py-2 focus:text-xs focus:font-medium focus:text-white focus:shadow-md dark:focus:bg-ink-100 dark:focus:text-ink-900"
        >
          Langsung ke konten utama
        </a>
        {children}
        <Toaster position="bottom-right" />
      </body>
    </html>
  );
}
