"use client";

import * as React from "react";
import { MoonIcon, SunIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

type ThemePreference = "system" | "light" | "dark";

const STORAGE_KEY = "student-task-theme";

function applyDocumentTheme(pref: ThemePreference, systemDark: boolean) {
  const root = document.documentElement;
  const resolvedDark = pref === "dark" || (pref === "system" && systemDark);
  root.classList.toggle("dark", resolvedDark);
  root.classList.toggle("light", !resolvedDark);
}

export function ThemeToggle() {
  const [isDark, setIsDark] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const saved = (window.localStorage.getItem(STORAGE_KEY) ??
      "system") as ThemePreference;
    const initialPref: ThemePreference =
      saved === "light" || saved === "dark" ? saved : "system";

    applyDocumentTheme(initialPref, mediaQuery.matches);
    setIsDark(
      initialPref === "dark" ||
        (initialPref === "system" && mediaQuery.matches),
    );

    const handleSystemChange = (event: MediaQueryListEvent) => {
      const currentPref = (window.localStorage.getItem(STORAGE_KEY) ??
        "system") as ThemePreference;
      if (currentPref === "system") {
        applyDocumentTheme("system", event.matches);
        setIsDark(event.matches);
      }
    };

    mediaQuery.addEventListener("change", handleSystemChange);
    return () => mediaQuery.removeEventListener("change", handleSystemChange);
  }, []);

  const handleToggle = () => {
    const nextDark = !isDark;
    const nextPref: ThemePreference = nextDark ? "dark" : "light";
    window.localStorage.setItem(STORAGE_KEY, nextPref);
    applyDocumentTheme(nextPref, nextDark);
    setIsDark(nextDark);
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      className="min-h-9 px-2.5"
    >
      {isDark ? (
        <SunIcon className="size-4 text-amber-400" aria-hidden="true" />
      ) : (
        <MoonIcon className="size-4 text-slate-600" aria-hidden="true" />
      )}
      <span className="sr-only">
        {isDark ? "Mode Gelap Aktif" : "Mode Terang Aktif"}
      </span>
    </Button>
  );
}
