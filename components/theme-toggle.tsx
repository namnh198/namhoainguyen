"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { Button } from "@/components/arc/button/button";

const icon = "absolute transition-[transform,opacity] duration-(--duration-fast) ease-(--ease-standard) motion-reduce:transition-none";

/**
 * Arc's ThemeSwitch is always a bordered secondary button, so this composes the ghost Button instead.
 * Both icons are in the markup and the `dark` class picks one, so the first render matches the server whatever the stored theme is.
 */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="ghost"
      size="md"
      aria-label="Toggle theme"
      // A square the height of the search button next to it.
      style={{ width: "var(--control-height-md)", paddingInline: 0 }}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <span className="relative grid size-5 place-items-center" aria-hidden="true">
        <Sun size={16} strokeWidth={1.75} className={`${icon} scale-100 rotate-0 opacity-100 dark:scale-75 dark:-rotate-90 dark:opacity-0`} />
        <Moon size={16} strokeWidth={1.75} className={`${icon} scale-75 rotate-90 opacity-0 dark:scale-100 dark:rotate-0 dark:opacity-100`} />
      </span>
    </Button>
  );
}
