"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authenticate, type AuthFormState } from "./actions";

const INITIAL_STATE: AuthFormState = { error: null, email: "" };

export function LoginForm() {
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [state, formAction, isPending] = React.useActionState(
    authenticate,
    INITIAL_STATE,
  );
  const isSignUp = mode === "signup";

  return (
    <div className="w-full max-w-sm">
      <div role="group" aria-label="Pilih masuk atau daftar" className="mb-8 flex gap-6 border-b border-ink-200 dark:border-ink-800">
        {(["signin", "signup"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            onClick={() => setMode(value)}
            className={`-mb-px border-b-2 pb-3 text-sm font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 ${
              mode === value
                ? "border-ink-900 text-ink-900 dark:border-ink-50 dark:text-ink-50"
                : "border-transparent text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-50"
            }`}
          >
            {value === "signin" ? "Masuk" : "Daftar akun baru"}
          </button>
        ))}
      </div>

      <form action={formAction} className="space-y-5" noValidate>
        <input type="hidden" name="mode" value={mode} />

        <div className="space-y-2">
          <Label htmlFor="email" className="text-sm font-medium">
            Email
          </Label>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.email}
            required
            className="h-11 bg-card text-base"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password" className="text-sm font-medium">
            Kata sandi
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? 8 : undefined}
            required
            aria-describedby={isSignUp ? "password-hint" : undefined}
            className="h-11 bg-card text-base"
          />
          {isSignUp && (
            <p id="password-hint" className="text-xs text-ink-500 dark:text-ink-400">
              Minimal 8 karakter.
            </p>
          )}
        </div>

        {state.error && (
          <p role="alert" className="text-sm font-medium text-destructive">
            {state.error}
          </p>
        )}

        <Button
          type="submit"
          disabled={isPending}
          className="h-11 w-full rounded-full text-sm font-semibold"
        >
          {isPending
            ? isSignUp
              ? "Membuat akun…"
              : "Masuk…"
            : isSignUp
              ? "Buat akun"
              : "Masuk"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-600 dark:text-ink-300">
        {isSignUp ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
        <button
          type="button"
          onClick={() => setMode(isSignUp ? "signin" : "signup")}
          className="font-semibold text-ink-900 underline underline-offset-4 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/50 dark:text-ink-50"
        >
          {isSignUp ? "Masuk di sini" : "Daftar sekarang"}
        </button>
      </p>
    </div>
  );
}
