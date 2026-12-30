import { ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import { PageHeader } from "../components/PageHeader";
import { SiteFooter, type LegalPageName } from "../components/SiteFooter";

const TITLES: Record<LegalPageName, string> = {
  imprint: "Impressum",
  privacy: "Datenschutz",
  terms: "Nutzungsbedingungen",
  contact: "Kontakt",
};

const NAV: Array<{ page: LegalPageName; href: string; label: string }> = [
  { page: "imprint", href: "/imprint", label: "Impressum" },
  { page: "privacy", href: "/privacy", label: "Datenschutz" },
  { page: "terms", href: "/terms", label: "Nutzungsbedingungen" },
  { page: "contact", href: "/contact", label: "Kontakt" },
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
            <span>Studio öffnen</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        }
      >
        <nav className="landing-nav" aria-label="Rechtliches">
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
          <p className="text-xs text-ink-muted">Stand: Dezember 2026</p>
        </header>

        {page === "imprint" && (
          <>
            <section>
              <h2>Projekt &amp; Lizenz</h2>
              <p>
                Lumo Shorts ist ein Open-Source-Projekt unter der MIT-Lizenz. Wenn du diese App öffentlich hostest,
                ersetze diesen Platzhalter durch deine eigenen Anbieterangaben.
              </p>
            </section>
            <section>
              <h2>Quellcode &amp; Kontakt</h2>
              <p>
                GitHub:{" "}
                <a href="https://github.com/jindoe-007" target="_blank" rel="noreferrer" className="text-ink underline">
                  github.com/jindoe-007
                </a>
                <br />
                E-Mail:{" "}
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
              <h2>Lokale Ausführung</h2>
              <p>
                Lumo Shorts läuft vollständig lokal auf deinem Rechner. Figuren, Episodenprojekte und exportierte
                MP4-Dateien werden ausschließlich lokal gespeichert und nicht an externe Server übertragen.
              </p>
            </section>
            <section>
              <h2>Anpassung für Self-Hosting</h2>
              <p>
                Beim öffentlichen Betrieb musst du diese Datenschutzerklärung an dein eigenes Hosting-Setup anpassen.
              </p>
            </section>
          </>
        )}

        {page === "terms" && (
          <>
            <section>
              <h2>1. MIT-Lizenz</h2>
              <p>
                Der Quellcode von Lumo Shorts steht unter der MIT-Lizenz. Du kannst das Projekt frei nutzen, anpassen,
                erweitern und selbst betreiben.
              </p>
            </section>
            <section>
              <h2>2. Rechte an deinen Inhalten</h2>
              <p>
                Alle Rechte an deinen erstellten Figuren, Drehbüchern, Projekten und exportierten Videos verbleiben
                vollständig bei dir.
              </p>
            </section>
          </>
        )}

        {page === "contact" && (
          <section>
            <h2>Direkter Kontakt</h2>
            <p>
              Issues, Ideen und Beiträge gerne über GitHub (
              <a href="https://github.com/jindoe-007" target="_blank" rel="noreferrer" className="text-ink underline">
                github.com/jindoe-007
              </a>
              ) oder per E-Mail an{" "}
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
