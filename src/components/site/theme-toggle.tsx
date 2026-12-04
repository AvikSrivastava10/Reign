"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    window.localStorage.setItem("reigns-theme", theme);
  } catch {
    // The theme still works when browser storage is unavailable.
  }
}

export function ThemeToggle() {
  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("reigns-theme");
      const nextTheme = savedTheme === "light" ? "light" : "dark";
      document.documentElement.dataset.theme = nextTheme;
    } catch {
      // Keep the server-rendered default when storage is blocked.
    }
  }, []);

  function toggleTheme() {
    const currentTheme = document.documentElement.dataset.theme;
    const nextTheme: Theme = currentTheme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
  }

  return (
    <button
      aria-label="Toggle color theme"
      className="icon-button"
      onClick={toggleTheme}
      type="button"
    >
      <Sun aria-hidden="true" className="theme-icon-dark" size={16} />
      <Moon aria-hidden="true" className="theme-icon-light" size={16} />
    </button>
  );
}
