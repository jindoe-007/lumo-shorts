import { Moon, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { LumoMark } from "./LumoMark";

export function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme !== "light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("lumo-shorts-theme");
      if (saved === "light" || saved === "dark") {
        document.documentElement.dataset.theme = saved;
        setDark(saved === "dark");
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    setDark(next === "dark");
    try {
      localStorage.setItem("lumo-shorts-theme", next);
    } catch {
      // Ignore storage errors
    }
  }

  const label = dark ? "Helles Design aktivieren" : "Dunkles Design aktivieren";
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      className="lumo-btn lumo-btn-quiet lumo-btn-icon"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}

export function PageHeader({
  children,
  actions,
  onNavigate,
  showThemeToggle = true,
}: {
  children?: ReactNode;
  actions?: ReactNode;
  onNavigate?: (path: string) => void;
  showThemeToggle?: boolean;
}) {
  return (
    <header className="page-header">
      <div className="page-width page-header-row">
        <a
          href="/"
          className="page-brand"
          aria-label="Lumo Shorts Startseite"
          onClick={(e) => {
            if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
              e.preventDefault();
              onNavigate("/");
            }
          }}
        >
          <LumoMark size={26} />
          <span>Lumo</span>
          <span className="page-brand-tag">Shorts</span>
        </a>
        <div className="flex justify-center min-w-0">{children}</div>
        <div className="page-header-actions">
          {showThemeToggle && <ThemeToggle />}
          {actions}
        </div>
      </div>
    </header>
  );
}
