"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.dataset.theme === "dark");
  }, []);

  function toggleTheme() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.documentElement.style.colorScheme = next;
    try { localStorage.setItem("buildemics-theme", next); } catch { /* Theme still applies for this visit. */ }
    setDark(next === "dark");
  }

  return (
    <button
      aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
      aria-pressed={dark}
      className="theme-toggle"
      onClick={toggleTheme}
      title={`Switch to ${dark ? "light" : "dark"} mode`}
      type="button"
    >
      {dark ? <Sun aria-hidden="true" size={17} /> : <Moon aria-hidden="true" size={17} />}
      <span className="sr-only">{dark ? "Light mode" : "Dark mode"}</span>
    </button>
  );
}
