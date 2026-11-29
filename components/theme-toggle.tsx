"use client";

import { useTheme } from "next-themes";

import { ThemeSwitch } from "@/components/arc/theme-switch/theme-switch";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  // resolvedTheme is undefined on the server; ThemeSwitch swaps its icon in place once the stored theme arrives.
  return <ThemeSwitch iconOnly theme={resolvedTheme === "dark" ? "dark" : "light"} onThemeChange={(next) => setTheme(next)} />;
}
