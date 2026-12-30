import { LumoMark } from "./LumoMark";

export type LegalPageName = "imprint" | "privacy" | "terms" | "contact";

const legalItems: Array<{ page: LegalPageName; href: string; label: string }> = [
  { page: "imprint", href: "/imprint", label: "Impressum" },
  { page: "privacy", href: "/privacy", label: "Datenschutz" },
  { page: "terms", href: "/terms", label: "Nutzungsbedingungen" },
  { page: "contact", href: "/contact", label: "Kontakt" },
];

export function SiteFooter({
  activePage,
  onNavigate,
}: {
  activePage?: LegalPageName;
  onNavigate?: (path: string) => void;
}) {
  const handleLink = (path: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onNavigate && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <footer className="lumo-site-footer page-width">
      <div className="flex flex-wrap items-center gap-3">
        <a
          href="/"
          onClick={handleLink("/")}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink no-underline"
        >
          <LumoMark size={16} />
          <span>Lumo Shorts</span>
        </a>
        <span className="text-xs text-ink-muted">MIT License · Open Source · GitHub</span>
      </div>
      <nav className="lumo-legal-links" aria-label="Rechtliches">
        {legalItems.map((item) => (
          <a
            key={item.page}
            href={item.href}
            aria-current={activePage === item.page ? "page" : undefined}
            onClick={handleLink(item.href)}
          >
            {item.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
