"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

type Theme = "dark" | "light";

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  window.localStorage.setItem("reigns-theme", theme);
}

export function ThemeToggle() {
  useEffect(() => {
    const savedTheme = window.localStorage.getItem("reigns-theme");
    const nextTheme = savedTheme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = nextTheme;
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
