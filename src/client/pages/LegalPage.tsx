import { ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import { PageHeader } from "../components/PageHeader";
import { SiteFooter, type LegalPageName } from "../components/SiteFooter";

const TITLES: Record<LegalPageName, string> = {
  imprint: "Legal Notice",
  privacy: "Privacy Policy",
  terms: "Terms of Use",
  contact: "Contact",
};

const NAV: Array<{ page: LegalPageName; href: string; label: string }> = [
  { page: "imprint", href: "/imprint", label: "Legal Notice" },
  { page: "privacy", href: "/privacy", label: "Privacy" },
  { page: "terms", href: "/terms", label: "Terms" },
  { page: "contact", href: "/contact", label: "Contact" },
];

export function LegalPage({
  page,
  onNavigate,
}: {
  page: LegalPageName;
  onNavigate: (path: string) => void;
}) {
  const title = TITLES[page];

  useEffect(() => {
    document.title = `${title} · Lumo Shorts`;
  }, [title]);

  const go = (path: string) => (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <PageHeader
        onNavigate={onNavigate}
        actions={
          <a href="/studio" onClick={go("/studio")} className="lumo-btn lumo-btn-solid">
            <span>Open Studio</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        }
      >
        <nav className="landing-nav" aria-label="Legal">
          {NAV.map((item) => (
            <a
              key={item.page}
              href={item.href}
              aria-current={page === item.page ? "page" : undefined}
              onClick={go(item.href)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </PageHeader>

      <main className="lumo-legal-document page-width">
        <header className="grid gap-2 border-b border-line pb-6">
          <span className="landing-eyebrow">Lumo Shorts · Open Source (MIT)</span>
          <h1>{title}</h1>
          <p className="text-xs text-ink-muted">Updated: December 2026</p>
        </header>

        {page === "imprint" && (
          <>
            <section>
              <h2>Project &amp; License</h2>
              <p>
                Lumo Shorts is an open-source project released under the MIT License. If you host this application
                publicly, replace this placeholder with your own operator details.
              </p>
            </section>
            <section>
              <h2>Source &amp; Contact</h2>
              <p>
                GitHub:{" "}
                <a href="https://github.com/jindoe-007" target="_blank" rel="noreferrer" className="text-ink underline">
                  github.com/jindoe-007
                </a>
                <br />
                Email:{" "}
                <a href="mailto:hi@jindoe.com" className="text-ink underline">
                  hi@jindoe.com
                </a>
              </p>
            </section>
          </>
        )}

        {page === "privacy" && (
          <>
            <section>
              <h2>Local Execution</h2>
              <p>
                Lumo Shorts runs completely locally on your machine. Custom characters, episode projects, and exported
                MP4 files are stored exclusively on your device and are not sent to external servers.
              </p>
            </section>
            <section>
              <h2>Self-Hosting Notice</h2>
              <p>
                If you deploy this project publicly, update this privacy policy to match your hosting setup.
              </p>
            </section>
          </>
        )}

        {page === "terms" && (
          <>
            <section>
              <h2>1. MIT License</h2>
              <p>
                The Lumo Shorts source code is licensed under the MIT License. You are free to use, modify, extend,
                and self-host this project.
              </p>
            </section>
            <section>
              <h2>2. Your Content</h2>
              <p>
                You retain all rights to the characters, scripts, project files, and exported videos you create.
              </p>
            </section>
          </>
        )}

        {page === "contact" && (
          <section>
            <h2>Get in Touch</h2>
            <p>
              Issues, ideas, and contributions are welcome on GitHub (
              <a href="https://github.com/jindoe-007" target="_blank" rel="noreferrer" className="text-ink underline">
                github.com/jindoe-007
              </a>
              ) or via email at{" "}
              <a href="mailto:hi@jindoe.com" className="text-ink underline">
                hi@jindoe.com
              </a>
              .
            </p>
          </section>
        )}
      </main>

      <SiteFooter activePage={page} onNavigate={onNavigate} />
    </div>
  );
}
