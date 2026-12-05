"use client";

import * as React from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "student-task-theme";
const THEME_EVENT = "student-task-theme-change";

function readIsDark(): boolean {
  if (typeof window === "undefined") return false;
  const saved = (window.localStorage.getItem(STORAGE_KEY) ??
    "system") as ThemePreference;
  const systemDark = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)").matches
    : false;
  return saved === "dark" || (saved === "system" && systemDark);
}

function syncDocumentClass(isDark: boolean) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", isDark);
  root.classList.toggle("light", !isDark);
}

function subscribeTheme(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const mediaQuery = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;

  const handleChange = () => {
    syncDocumentClass(readIsDark());
    onStoreChange();
  };

  mediaQuery?.addEventListener("change", handleChange);
  window.addEventListener(THEME_EVENT, handleChange);
  window.addEventListener("storage", handleChange);

  return () => {
    mediaQuery?.removeEventListener("change", handleChange);
    window.removeEventListener(THEME_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}

export function ThemeToggle() {
  const isDark = React.useSyncExternalStore(
    subscribeTheme,
    readIsDark,
    () => false,
  );

  React.useEffect(() => {
    syncDocumentClass(isDark);
  }, [isDark]);

  const handleToggle = () => {
    const nextDark = !isDark;
    const nextPref: ThemePreference = nextDark ? "dark" : "light";
    window.localStorage.setItem(STORAGE_KEY, nextPref);
    syncDocumentClass(nextDark);
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      className="text-ink-500 hover:text-ink-900 dark:text-ink-400 dark:hover:text-ink-50"
    >
      {isDark ? (
        <SunIcon className="size-4" aria-hidden="true" />
      ) : (
        <MoonIcon className="size-4" aria-hidden="true" />
      )}
      <span className="sr-only">
        {isDark ? "Mode Gelap Aktif" : "Mode Terang Aktif"}
      </span>
    </Button>
  );
}
