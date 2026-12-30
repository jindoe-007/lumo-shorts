import {
  Archive,
  ArrowUpRight,
  Clock,
  Copy,
  Film,
  Layers,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { FPS } from "../../engine/director";
import { fromScript, pilot, uid, type Episode } from "../../engine/project";
import { studioApi, type ProjectSummary } from "../lib/api";
import { StudioLayout } from "./StudioLayout";

const EXAMPLE_SCRIPT = [
  "Die Ansage | Wir sparen ab heute Zeit. | newsStudio | spaJune | 2.5",
  "Das Team wartet | Wer hat den Kaffee? | livingroom | spaGrant, spaJune | 3",
  "Die Antwort | Die Pause macht jetzt die Maschine. | kitchenTable | spaGrant, coffeeMug | 3",
].join("\n");

function formatDuration(frames: number): string {
  const sec = frames / FPS;
  return `${sec.toFixed(1).replace(".", ",")} s`;
}

export function ShortsOverview({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [customCount, setCustomCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newScript, setNewScript] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projs, chars] = await Promise.all([
        studioApi.listProjects(),
        studioApi.listCharacters(),
      ]);
      setProjects(projs);
      setCustomCount(chars.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Projekte konnten nicht geladen werden.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = "Shorts · Lumo Shorts Studio";
    void load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);
    try {
      const ep: Episode = fromScript(newTitle || "Neuer Short", newScript);
      await studioApi.saveProject(ep);
      setShowCreate(false);
      setNewTitle("");
      setNewScript("");
      onNavigate(`/studio/editor/${ep.id}`);
    } catch (err) {
      setCreateError(err instanceof Error ? err.message : "Konnte Short nicht erstellen.");
    } finally {
      setCreating(false);
    }
  }

  async function handleDuplicate(id: string) {
    try {
      const source = await studioApi.getProject(id);
      const copy: Episode = {
        ...structuredClone(source),
        id: uid(),
        title: `${source.title.slice(0, 86)} · Kopie`,
      };
      await studioApi.saveProject(copy);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kopie fehlgeschlagen.");
    }
  }

  async function handleArchive(id: string, title: string) {
    if (!window.confirm(`„${title}“ ins Archiv verschieben?`)) return;
    try {
      await studioApi.archiveProject(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Archivieren fehlgeschlagen.");
    }
  }

  async function handleStartPilotCopy() {
    try {
      const ep: Episode = { ...pilot(), id: uid(), title: "Die letzte Pommes · Kopie" };
      await studioApi.saveProject(ep);
      onNavigate(`/studio/editor/${ep.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Konnte Pilotkopie nicht anlegen.");
    }
  }

  return (
    <StudioLayout
      activeSection="shorts"
      onNavigate={onNavigate}
      actions={
        <button type="button" className="lumo-btn lumo-btn-solid" onClick={() => setShowCreate(true)}>
          <Plus size={15} aria-hidden="true" />
          <span>Neuer Short</span>
        </button>
      }
    >
      <div className="page-width py-8 md:py-10">
        {/* Top Summary Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
          <div>
            <span className="landing-eyebrow">Lumo Paper-Cutout Studio</span>
            <h1 className="mt-1.5 text-3xl font-semibold tracking-tight">Deine Shorts</h1>
            <p className="mt-1.5 text-sm text-ink-muted">
              Ein fester 9:16-Hausstil — verwalte Episoden, öffne den PixiJS-Editor oder gestalte neue Figuren für
              deinen Cast.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="lumo-btn"
              onClick={() => onNavigate("/studio/characters")}
            >
              <Users size={15} aria-hidden="true" />
              <span>Figuren ({customCount} eigene)</span>
            </button>
            <button type="button" className="lumo-btn" onClick={handleStartPilotCopy}>
              <Sparkles size={15} aria-hidden="true" />
              <span>Pommes-Vorlage kopieren</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Shorts Grid */}
        <section className="mt-7" aria-label="Gespeicherte Shorts">
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="studio-card h-72 animate-pulse bg-surface-muted" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* New Short Tile */}
              <button
                type="button"
                onClick={() => setShowCreate(true)}
                className="studio-card studio-card-interactive flex min-h-[280px] flex-col items-center justify-center gap-3 border-dashed p-6 text-center hover:border-accent"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Plus size={22} aria-hidden="true" />
                </span>
                <div>
                  <div className="text-base font-semibold text-ink">Neuen Short anlegen</div>
                  <p className="mt-1 max-w-[26ch] text-xs leading-relaxed text-ink-muted">
                    Leer starten oder Szenen direkt per Skriptzeilen importieren.
                  </p>
                </div>
              </button>

              {projects.map((proj) => {
                const thumbSet = proj.firstSet === "harbour" ? "park" : proj.firstSet;
                return (
                  <article key={proj.id} className="studio-card studio-card-interactive flex flex-col overflow-hidden">
                    <a
                      href={`/studio/editor/${proj.id}`}
                      onClick={(e) => {
                        if (!e.metaKey && !e.ctrlKey) {
                          e.preventDefault();
                          onNavigate(`/studio/editor/${proj.id}`);
                        }
                      }}
                      className="group relative flex h-44 items-end justify-center overflow-hidden bg-surface-muted no-underline"
                    >
                      <img
                        src={`/library/sets/${thumbSet}.svg`}
                        alt=""
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = "none";
                        }}
                        className="absolute inset-0 h-full w-full object-cover opacity-50 transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="relative z-10 flex items-end gap-1 pb-1">
                        {proj.cast.slice(0, 3).map((cid) => (
                          <img
                            key={cid}
                            src={cid.startsWith("custom-") ? `/api/characters/${cid}.svg` : `/library/cast/${cid}.svg`}
                            alt=""
                            className="h-32 w-auto object-contain drop-shadow"
                          />
                        ))}
                        {proj.cast.length === 0 && (
                          <Film size={32} className="mb-12 text-ink-muted opacity-50" aria-hidden="true" />
                        )}
                      </div>
                      <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-md bg-canvas/85 px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink backdrop-blur-sm">
                        Öffnen <ArrowUpRight size={12} aria-hidden="true" />
                      </span>
                    </a>

                    <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                      <div>
                        <h2 className="m-0 text-base font-semibold text-ink">{proj.title}</h2>
                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                          <span className="inline-flex items-center gap-1">
                            <Layers size={13} aria-hidden="true" />
                            {proj.count} {proj.count === 1 ? "Szene" : "Szenen"}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock size={13} aria-hidden="true" />
                            {formatDuration(proj.frames)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
                        <button
                          type="button"
                          className="lumo-btn lumo-btn-solid !min-h-[30px] !px-3 !text-xs"
                          onClick={() => onNavigate(`/studio/editor/${proj.id}`)}
                        >
                          Im Editor öffnen
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            className="lumo-btn lumo-btn-quiet lumo-btn-icon !h-[30px] !w-[30px]"
                            title="Duplizieren"
                            aria-label={`${proj.title} duplizieren`}
                            onClick={() => handleDuplicate(proj.id)}
                          >
                            <Copy size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="lumo-btn lumo-btn-quiet lumo-btn-icon !h-[30px] !w-[30px] hover:!text-red-400"
                            title="Archivieren"
                            aria-label={`${proj.title} archivieren`}
                            onClick={() => handleArchive(proj.id, proj.title)}
                          >
                            <Archive size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-short-title"
        >
          <div className="studio-card w-full max-w-lg p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
              <h2 id="create-short-title" className="m-0 text-lg font-semibold">
                Neuen Short erstellen
              </h2>
              <button
                type="button"
                className="lumo-btn lumo-btn-quiet lumo-btn-icon"
                aria-label="Schließen"
                onClick={() => setShowCreate(false)}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 grid gap-4">
              <label className="grid gap-1.5 text-xs font-medium text-ink-secondary">
                Titel
                <input
                  type="text"
                  className="studio-input"
                  maxLength={100}
                  placeholder="z. B. Die Kaffeepause"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  autoFocus
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-ink-secondary">
                Szenenliste (optional — eine Zeile pro Szene)
                <textarea
                  rows={6}
                  className="studio-input font-mono text-xs leading-relaxed"
                  placeholder="Handlung | Bildtext | Kulisse | Figuren | Sekunden"
                  value={newScript}
                  onChange={(e) => setNewScript(e.target.value)}
                />
              </label>

              <p className="m-0 text-xs text-ink-muted">
                Leer lassen startet mit einer frischen Szene im Wohnzimmer. Mit{" "}
                <code>|</code> trennst du Handlung, Untertitel, Kulissen-ID, Figuren und Dauer in Sekunden.
              </p>

              {createError && (
                <p className="m-0 rounded-md bg-red-500/10 px-3 py-2 text-xs text-red-400">{createError}</p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <button
                  type="button"
                  className="lumo-btn"
                  onClick={() => {
                    setNewTitle("Die Kaffeepause");
                    setNewScript(EXAMPLE_SCRIPT);
                  }}
                >
                  Beispiel einsetzen
                </button>
                <div className="flex gap-2">
                  <button type="button" className="lumo-btn" onClick={() => setShowCreate(false)}>
                    Abbrechen
                  </button>
                  <button type="submit" disabled={creating} className="lumo-btn lumo-btn-solid">
                    {creating ? "Erstelle…" : "Short anlegen"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </StudioLayout>
  );
}
