import { Clapperboard, Plus, Users } from "lucide-react";
import type { ReactNode } from "react";
import { PageHeader } from "../components/PageHeader";

export type StudioSection = "shorts" | "characters" | "editor";

export function StudioLayout({
  activeSection,
  onNavigate,
  actions,
  children,
}: {
  activeSection: StudioSection;
  onNavigate: (path: string) => void;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const go = (path: string) => (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <PageHeader
        onNavigate={onNavigate}
        actions={
          actions ?? (
            <a href="/studio/characters/new" onClick={go("/studio/characters/new")} className="lumo-btn lumo-btn-solid">
              <Plus size={15} aria-hidden="true" />
              <span>New Character</span>
            </a>
          )
        }
      >
        <nav className="studio-tabs" aria-label="Studio sections">
          <a
            href="/studio"
            onClick={go("/studio")}
            className="studio-tab"
            aria-current={activeSection === "shorts" ? "page" : undefined}
          >
            <Clapperboard size={14} aria-hidden="true" />
            <span>Shorts</span>
          </a>
          <a
            href="/studio/characters"
            onClick={go("/studio/characters")}
            className="studio-tab"
            aria-current={activeSection === "characters" ? "page" : undefined}
          >
            <Users size={14} aria-hidden="true" />
            <span>Characters</span>
          </a>
        </nav>
      </PageHeader>
      <main className="flex-1">{children}</main>
    </div>
  );
}
