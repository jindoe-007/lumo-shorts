import { Check, Plus, RefreshCw, Save, Search, Shuffle, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import library from "../../engine/library.json";
import { moods, mouths, views } from "../../engine/project";
import { buildCharacterSvgString } from "../../shared/buildCharacterSvg";
import {
  BEARD_STYLES,
  DEFAULT_CHARACTER_SPEC,
  GLASSES_STYLES,
  HAIR_STYLES,
  HAIR_SWATCHES,
  HEADWEAR_STYLES,
  OUTFIT_SWATCHES,
  PANTS_STYLES,
  randomCharacterAppearance,
  SHIRT_STYLES,
  SKIN_SWATCHES,
  type CharacterAppearance,
  type CharacterSpec,
  type CustomCharacterRecord,
} from "../../shared/characterSpec";
import { studioApi } from "../lib/api";
import { StudioLayout } from "./StudioLayout";

type PreviewView = "front" | "three-quarter" | "side" | "back";

const BUILTIN_CAST = library.filter((e) => e.type === "cast");

function ColorPickerRow({
  label,
  value,
  swatches,
  onChange,
}: {
  label: string;
  value: string;
  swatches: string[];
  onChange: (hex: string) => void;
}) {
  return (
    <div className="grid gap-1.5">
      <div className="flex items-center justify-between text-xs text-ink-secondary">
        <span>{label}</span>
        <span className="font-mono text-[11px] text-ink-muted">{value}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {swatches.map((hex) => (
          <button
            key={hex}
            type="button"
            title={hex}
            aria-label={`${label} ${hex}`}
            aria-pressed={value.toUpperCase() === hex.toUpperCase()}
            onClick={() => onChange(hex)}
            className="h-6 w-6 rounded-full border transition-transform hover:scale-110"
            style={{
              backgroundColor: hex,
              borderColor: value.toUpperCase() === hex.toUpperCase() ? "var(--color-accent)" : "var(--color-line-strong)",
              boxShadow: value.toUpperCase() === hex.toUpperCase() ? "0 0 0 2px var(--color-canvas), 0 0 0 4px var(--color-accent)" : undefined,
            }}
          />
        ))}
        <input
          type="color"
          aria-label={`${label} eigene Farbe`}
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          className="h-6 w-7 cursor-pointer rounded border border-line bg-transparent p-0"
        />
      </div>
    </div>
  );
}

function makeFreshDraft(): CharacterSpec {
  return {
    id: "",
    ...structuredClone(DEFAULT_CHARACTER_SPEC),
  };
}

export function CharactersStudio({
  onNavigate,
  startNew = false,
}: {
  onNavigate: (path: string) => void;
  startNew?: boolean;
}) {
  const [customCharacters, setCustomCharacters] = useState<CustomCharacterRecord[]>([]);
  const [draft, setDraft] = useState<CharacterSpec>(() => makeFreshDraft());
  const [previewView, setPreviewView] = useState<PreviewView>("front");
  const [previewMood, setPreviewMood] = useState("neutral");
  const [previewMouth, setPreviewMouth] = useState("closed");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<"custom" | "builtin">("custom");

  const loadCharacters = useCallback(async () => {
    try {
      const list = await studioApi.listCharacters();
      setCustomCharacters(list);
      if (!startNew && list.length > 0 && !draft.id) {
        setDraft(structuredClone(list[0]));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Figuren konnten nicht geladen werden.");
    }
  }, [startNew]);

  useEffect(() => {
    document.title = "Figuren · Lumo Shorts Studio";
    void loadCharacters();
  }, [loadCharacters]);

  useEffect(() => {
    if (startNew) {
      setDraft(makeFreshDraft());
    }
  }, [startNew]);

  const previewSvg = useMemo(
    () =>
      buildCharacterSvgString(
        { ...draft, id: draft.id || "preview" },
        {
          activeView: previewView,
          activeExpression: previewMood,
          activeMouth: previewMouth,
        },
      ),
    [draft, previewView, previewMood, previewMouth],
  );

  function patchAppearance(patch: Partial<CharacterAppearance>) {
    setDraft((prev) => ({
      ...prev,
      appearance: { ...prev.appearance, ...patch },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    setSavedNotice(null);
    try {
      const saved = await studioApi.saveCharacter(draft);
      setDraft(saved);
      await loadCharacters();
      setFilterTab("custom");
      setSavedNotice(`„${saved.name}“ gespeichert — sofort in allen Shorts verfügbar.`);
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Speichern fehlgeschlagen.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Eigene Figur „${name}“ wirklich löschen?`)) return;
    try {
      await studioApi.deleteCharacter(id);
      if (draft.id === id) setDraft(makeFreshDraft());
      await loadCharacters();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Löschen fehlgeschlagen.");
    }
  }

  const filteredBuiltin = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BUILTIN_CAST.filter((c) => !q || c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q));
  }, [search]);

  return (
    <StudioLayout
      activeSection="characters"
      onNavigate={onNavigate}
      actions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="lumo-btn"
            onClick={() => {
              setDraft(makeFreshDraft());
              setPreviewView("front");
              setPreviewMood("neutral");
              setPreviewMouth("closed");
            }}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Neue Figur</span>
          </button>
          <button type="button" disabled={saving} className="lumo-btn lumo-btn-solid" onClick={handleSave}>
            <Save size={15} aria-hidden="true" />
            <span>{saving ? "Speichere…" : "Figur speichern"}</span>
          </button>
        </div>
      }
    >
      <div className="page-width py-6 md:py-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
          <div>
            <span className="landing-eyebrow">Fester Hausstil · Paper-Cutout Rig Builder</span>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">Figuren-Studio</h1>
            <p className="mt-1 text-sm text-ink-muted">
              Gestalte eigene Figuren im festen Cutout-Stil. Jede gespeicherte Figur erhält automatisch alle 4 Ansichten
              und Gelenke für den Shorts-Editor.
            </p>
          </div>
          {savedNotice && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-accent/40 bg-accent-soft px-3.5 py-2 text-xs font-medium text-accent">
              <Check size={14} aria-hidden="true" />
              <span>{savedNotice}</span>
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs text-red-400">
              {error}
            </div>
          )}
        </div>

        {/* Main Creator Grid */}
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          {/* Left: Live 4-View Paper-Cutout Preview Stage */}
          <section className="studio-card flex flex-col justify-between p-5" aria-label="Live-Vorschau">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ansicht wählen">
                {(Object.entries(views) as Array<[PreviewView, string]>).map(([vid, vlabel]) => (
                  <button
                    key={vid}
                    type="button"
                    className="studio-pill"
                    aria-pressed={previewView === vid}
                    onClick={() => setPreviewView(vid)}
                  >
                    {vlabel}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  className="lumo-btn !min-h-[30px] !px-2.5 !text-xs"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      appearance: randomCharacterAppearance(),
                    }))
                  }
                >
                  <Shuffle size={13} aria-hidden="true" />
                  <span>Zufall</span>
                </button>
                <button
                  type="button"
                  className="lumo-btn lumo-btn-quiet !min-h-[30px] !px-2.5 !text-xs"
                  onClick={() => {
                    setPreviewView("front");
                    setPreviewMood("neutral");
                    setPreviewMouth("closed");
                  }}
                >
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Paper Stage Canvas */}
            <div
              className="my-5 flex min-h-[420px] items-center justify-center rounded-xl border border-line p-6"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 1px 1px, var(--color-canvas-dot) 1px, transparent 0)",
                backgroundSize: "18px 18px",
                backgroundColor: "var(--color-surface-muted)",
              }}
            >
              <div
                className="h-[360px] w-full max-w-[280px] [&>svg]:h-full [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: previewSvg }}
              />
            </div>

            {/* Live Expression & Mouth Tester */}
            <div className="grid gap-3 border-t border-line pt-4 sm:grid-cols-2">
              <label className="grid gap-1 text-xs text-ink-muted">
                Ausdruck testen (9 Stimmungen)
                <select
                  className="studio-input"
                  value={previewMood}
                  onChange={(e) => setPreviewMood(e.target.value)}
                >
                  {Object.entries(moods).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-xs text-ink-muted">
                Mundform testen (Lip-Sync)
                <select
                  className="studio-input"
                  value={previewMouth}
                  onChange={(e) => setPreviewMouth(e.target.value)}
                >
                  {Object.entries(mouths).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* Right: Character Inspector Controls */}
          <aside className="studio-card flex flex-col gap-5 p-5" aria-label="Figur anpassen">
            <div className="grid gap-3 border-b border-line pb-4">
              <label className="grid gap-1 text-xs font-medium text-ink-secondary">
                Name der Figur
                <input
                  type="text"
                  className="studio-input"
                  maxLength={60}
                  value={draft.name}
                  onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                  placeholder="z. B. Milo"
                />
              </label>
              <label className="grid gap-1 text-xs font-medium text-ink-secondary">
                Rolle / Notiz (optional)
                <input
                  type="text"
                  className="studio-input"
                  maxLength={80}
                  value={draft.role}
                  onChange={(e) => setDraft({ ...draft, role: e.target.value })}
                  placeholder="z. B. Barista, Nachbar, Chef"
                />
              </label>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="grid gap-1.5">
                  <span className="text-xs text-ink-secondary">Körperbau</span>
                  <div className="flex gap-1.5">
                    {([
                      ["adult", "Erwachsen"],
                      ["kid", "Kind"],
                    ] as const).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className="studio-pill flex-1 justify-center"
                        aria-pressed={draft.bodyType === id}
                        onClick={() => setDraft({ ...draft, bodyType: id })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-1.5">
                  <span className="text-xs text-ink-secondary">Augen / Stil</span>
                  <div className="flex gap-1.5">
                    {([
                      ["male", "Klassisch"],
                      ["female", "Wimpern"],
                    ] as const).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        className="studio-pill flex-1 justify-center"
                        aria-pressed={draft.gender === id}
                        onClick={() => setDraft({ ...draft, gender: id })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Face & Hair */}
            <div className="grid gap-3.5 border-b border-line pb-4">
              <ColorPickerRow
                label="Hautfarbe"
                value={draft.appearance.skinColor}
                swatches={SKIN_SWATCHES}
                onChange={(skinColor) => patchAppearance({ skinColor })}
              />

              <div className="grid gap-1.5">
                <span className="text-xs text-ink-secondary">Frisur</span>
                <div className="flex flex-wrap gap-1.5">
                  {HAIR_STYLES.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      className="studio-pill"
                      aria-pressed={draft.appearance.hairStyle === h.id}
                      onClick={() => patchAppearance({ hairStyle: h.id })}
                    >
                      {h.label}
                    </button>
                  ))}
                </div>
              </div>

              <ColorPickerRow
                label="Haarfarbe"
                value={draft.appearance.hairColor}
                swatches={HAIR_SWATCHES}
                onChange={(hairColor) => patchAppearance({ hairColor, beardColor: hairColor })}
              />

              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs text-ink-secondary">
                  Bart
                  <select
                    className="studio-input"
                    value={draft.appearance.beardStyle}
                    onChange={(e) => patchAppearance({ beardStyle: e.target.value as CharacterAppearance["beardStyle"] })}
                  >
                    {BEARD_STYLES.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-xs text-ink-secondary">
                  Brille
                  <select
                    className="studio-input"
                    value={draft.appearance.glasses}
                    onChange={(e) => patchAppearance({ glasses: e.target.value as CharacterAppearance["glasses"] })}
                  >
                    {GLASSES_STYLES.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid gap-2">
                <label className="grid gap-1 text-xs text-ink-secondary">
                  Kopfbedeckung
                  <select
                    className="studio-input"
                    value={draft.appearance.headwear}
                    onChange={(e) => patchAppearance({ headwear: e.target.value as CharacterAppearance["headwear"] })}
                  >
                    {HEADWEAR_STYLES.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </label>
                {draft.appearance.headwear !== "none" && (
                  <ColorPickerRow
                    label="Mützen- / Cap-Farbe"
                    value={draft.appearance.headwearColor}
                    swatches={OUTFIT_SWATCHES}
                    onChange={(headwearColor) => patchAppearance({ headwearColor })}
                  />
                )}
              </div>
            </div>

            {/* Outfit */}
            <div className="grid gap-3.5">
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-xs text-ink-secondary">
                  Oberteil
                  <select
                    className="studio-input"
                    value={draft.appearance.shirtStyle}
                    onChange={(e) => patchAppearance({ shirtStyle: e.target.value as CharacterAppearance["shirtStyle"] })}
                  >
                    {SHIRT_STYLES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1 text-xs text-ink-secondary">
                  Hose
                  <select
                    className="studio-input"
                    value={draft.appearance.pantsStyle}
                    onChange={(e) => patchAppearance({ pantsStyle: e.target.value as CharacterAppearance["pantsStyle"] })}
                  >
                    {PANTS_STYLES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <ColorPickerRow
                label="Oberteil-Farbe"
                value={draft.appearance.shirtColor}
                swatches={OUTFIT_SWATCHES}
                onChange={(shirtColor) => patchAppearance({ shirtColor })}
              />

              <ColorPickerRow
                label="Hosen-Farbe"
                value={draft.appearance.pantsColor}
                swatches={["#26344A", "#2B313D", "#4F5D6B", "#5B4A3F", "#3A4E48", "#8B7D6B"]}
                onChange={(pantsColor) => patchAppearance({ pantsColor })}
              />

              <ColorPickerRow
                label="Schuh-Farbe"
                value={draft.appearance.shoeColor}
                swatches={["#1D222B", "#3A312C", "#465451", "#783B35", "#D8D4C9"]}
                onChange={(shoeColor) => patchAppearance({ shoeColor })}
              />
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
              {draft.id ? (
                <button
                  type="button"
                  className="lumo-btn lumo-btn-danger"
                  onClick={() => handleDelete(draft.id, draft.name)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  <span>Löschen</span>
                </button>
              ) : (
                <span className="text-xs text-ink-muted">Noch ungespeichert</span>
              )}
              <button type="button" disabled={saving} className="lumo-btn lumo-btn-solid" onClick={handleSave}>
                <Save size={15} aria-hidden="true" />
                <span>{saving ? "Speichere…" : "Speichern"}</span>
              </button>
            </div>
          </aside>
        </div>

        {/* Cast Library Below */}
        <section className="mt-10 border-t border-line pt-8" aria-label="Figuren-Bibliothek">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="studio-pill"
                aria-pressed={filterTab === "custom"}
                onClick={() => setFilterTab("custom")}
              >
                Eigene Figuren ({customCharacters.length})
              </button>
              <button
                type="button"
                className="studio-pill"
                aria-pressed={filterTab === "builtin"}
                onClick={() => setFilterTab("builtin")}
              >
                Standard-Cast ({BUILTIN_CAST.length})
              </button>
            </div>

            {filterTab === "builtin" && (
              <div className="relative w-full max-w-xs">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  className="studio-input !pl-8"
                  placeholder="Cast durchsuchen…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            )}
          </div>

          {filterTab === "custom" ? (
            customCharacters.length === 0 ? (
              <div className="studio-card mt-5 p-8 text-center">
                <p className="m-0 text-sm font-medium text-ink">Noch keine eigenen Figuren gespeichert.</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Stelle oben deine Figur zusammen und klicke auf „Figur speichern“ — sie erscheint sofort hier und in
                  der Bibliothek jedes Shorts.
                </p>
              </div>
            ) : (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
                {customCharacters.map((c) => {
                  const active = draft.id === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setDraft(structuredClone(c))}
                      className={`studio-card studio-card-interactive flex flex-col items-center p-3 text-center ${
                        active ? "!border-accent bg-accent-soft" : ""
                      }`}
                    >
                      <img
                        src={`/api/characters/${c.id}.svg?t=${encodeURIComponent(c.updatedAt)}`}
                        alt={c.name}
                        className="h-32 w-full object-contain"
                      />
                      <span className="mt-2 truncate w-full text-xs font-semibold text-ink">{c.name}</span>
                      <span className="truncate w-full text-[11px] text-ink-muted">
                        {c.role || (c.bodyType === "kid" ? "Kind" : "Erwachsen")}
                      </span>
                    </button>
                  );
                })}
              </div>
            )
          ) : (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6">
              {filteredBuiltin.map((c) => (
                <div
                  key={c.id}
                  className="studio-card flex flex-col items-center p-3 text-center"
                >
                  <img
                    src={`/library/cast/${c.id}.svg`}
                    alt={c.name}
                    className="h-32 w-full object-contain"
                    loading="lazy"
                  />
                  <span className="mt-2 truncate w-full text-xs font-semibold text-ink">{c.name}</span>
                  <span className="font-mono text-[10px] text-ink-muted">{c.id}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </StudioLayout>
  );
}
