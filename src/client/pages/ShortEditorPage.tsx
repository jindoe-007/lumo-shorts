import { ArrowLeft, ExternalLink, Users } from "lucide-react";
import { useEffect } from "react";
import { LumoMark } from "../components/LumoMark";

export function ShortEditorPage({
  projectId,
  onNavigate,
}: {
  projectId?: string;
  onNavigate: (path: string) => void;
}) {
  const editorUrl = projectId
    ? `/editor.html?project=${encodeURIComponent(projectId)}&detail`
    : "/editor.html?detail";

  useEffect(() => {
    document.title = projectId ? `${projectId} · Lumo Shorts Editor` : "Editor · Lumo Shorts";
  }, [projectId]);

  const go = (path: string) => (e: React.MouseEvent) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <div className="flex h-dvh flex-col bg-canvas text-ink overflow-hidden">
      <div className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4">
        <div className="flex items-center gap-3">
          <a
            href="/studio"
            onClick={go("/studio")}
            className="lumo-btn lumo-btn-quiet !min-h-[30px] !px-2.5 !text-xs"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Alle Shorts</span>
          </a>
          <span className="h-4 w-px bg-line" aria-hidden="true" />
          <a
            href="/"
            onClick={go("/")}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink no-underline"
          >
            <LumoMark size={18} />
            <span>Lumo Shorts</span>
          </a>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/studio/characters"
            onClick={go("/studio/characters")}
            className="lumo-btn !min-h-[30px] !px-2.5 !text-xs"
          >
            <Users size={13} aria-hidden="true" />
            <span>Figuren-Studio</span>
          </a>
          <a
            href={editorUrl}
            target="_blank"
            rel="noreferrer"
            className="lumo-btn lumo-btn-quiet !min-h-[30px] !px-2.5 !text-xs"
            title="Editor in eigenem Tab öffnen"
          >
            <ExternalLink size={13} aria-hidden="true" />
            <span className="hidden sm:inline">Vollbild-Tab</span>
          </a>
        </div>
      </div>

      <iframe
        key={editorUrl}
        src={editorUrl}
        title="Lumo Shorts PixiJS Editor"
        className="w-full flex-1 border-0 bg-[#101010]"
      />
    </div>
  );
}
