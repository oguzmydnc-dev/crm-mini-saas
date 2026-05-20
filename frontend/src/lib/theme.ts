export type Theme = "light" | "dark";

export const THEME_KEY = "shopreply.theme";

export function getPreferredTheme(): Theme {
  if (typeof window === "undefined") {
    return "light";
  }

  const stored = window.localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") {
    return stored;
  }

  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  try {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_KEY, theme);
    window.dispatchEvent(new CustomEvent("shopreply-theme-change", { detail: theme }));
  } catch {
    // Theme persistence is best-effort in restricted browser contexts.
  }
}
