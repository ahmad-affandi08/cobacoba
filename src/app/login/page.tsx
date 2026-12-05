import type { Metadata } from "next";
import { DeskIllustration } from "@/components/illustrations";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk | Tugas Kuliah",
};

export default function LoginPage() {
  return (
    <main className="mx-auto grid min-h-screen w-full max-w-5xl content-center gap-14 px-4 py-12 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
      <div className="space-y-8">
        <p className="text-lg font-extrabold tracking-[-0.03em] text-ink-900 dark:text-ink-50">
          Tugas Kuliah
        </p>
        <h1 className="max-w-[14ch] text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-balance text-ink-900 dark:text-ink-50">
          Semua tenggat kuliah di satu halaman.
        </h1>
        <DeskIllustration className="w-full max-w-sm sm:max-w-md" />
      </div>

      <div className="lg:pt-24">
        <LoginForm />
      </div>
    </main>
  );
}
