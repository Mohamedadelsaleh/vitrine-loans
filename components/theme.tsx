"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

/**
 * A two-position theme switch, not a checkbox.
 *
 * The control shows both grounds at once and slides a thumb between them, so
 * the current theme is legible without reading a label: the thumb sits on the
 * ground you are looking at. It is one tap in either direction, the same size
 * in both states, and the two labels stay put, so switching never moves the
 * page. The choice is written to localStorage and applied by an inline script
 * before first paint, so a reload opens on the chosen theme with no flash.
 */
export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    const current = document.documentElement.dataset.theme;
    if (current === "dark" || current === "light") setTheme(current);
  }, []);

  function choose(next: Theme) {
    if (next === theme) return;
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem("vitrine-theme", next);
    } catch {
      /* private mode: the switch still works for this visit */
    }
  }

  return (
    <div className="themeswitch" data-active={theme} role="group" aria-label="Colour theme">
      <span className="themeswitch__thumb" aria-hidden="true" />
      <button
        type="button"
        className="themeswitch__opt"
        data-on={theme === "light" ? "true" : "false"}
        aria-pressed={theme === "light"}
        onClick={() => choose("light")}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <circle cx="6" cy="6" r="2.6" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="1" strokeLinecap="round">
            <path d="M6 .6v1.6M6 9.8v1.6M.6 6h1.6M9.8 6h1.6M2.2 2.2l1.1 1.1M8.7 8.7l1.1 1.1M9.8 2.2L8.7 3.3M3.3 8.7L2.2 9.8" />
          </g>
        </svg>
        Day
      </button>
      <button
        type="button"
        className="themeswitch__opt"
        data-on={theme === "dark" ? "true" : "false"}
        aria-pressed={theme === "dark"}
        onClick={() => choose("dark")}
      >
        <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
          <path d="M8.6 8.2A4.1 4.1 0 0 1 3.9 2a4.6 4.6 0 1 0 4.7 6.2Z" fill="currentColor" />
        </svg>
        Night
      </button>
    </div>
  );
}
