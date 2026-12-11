"use client";

import { useTheme } from "@/contexts/ThemeContext";
import { useHydrated } from "@/hooks/useHydrated";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const hydrated = useHydrated();
  // Server HTML uses the default (dark) label; the real one after hydration.
  const shownTheme = hydrated ? theme : "dark";

  const toggle = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={shownTheme === "dark" ? "Bật chế độ sáng" : "Bật chế độ tối"}
      className="flex size-9 items-center justify-center rounded-lg bg-none outline-none text-muted transition-colors hover:text-text focus:outline-none focus:none "
    >
      {/* Both icons; data-theme CSS shows the right one (no mismatch). */}
      <SunIcon className="size-5 theme-dark-only" />
      <MoonIcon className="size-5 theme-light-only" />
    </button>
  );
}

function SunIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}
