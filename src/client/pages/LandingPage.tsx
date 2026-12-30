import { ArrowUpRight, Film, Layers, Sparkles, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { SiteFooter } from "../components/SiteFooter";

type HeroTab = "short" | "cast" | "sets";

const HERO_TABS: Array<{ id: HeroTab; label: string }> = [
  { id: "short", label: "Fertiger Short" },
  { id: "cast", label: "Figuren-Cast" },
  { id: "sets", label: "Kulissen" },
];

const FEATURED_CAST = [
  { id: "spaGrant", name: "Grant", role: "Hauptfigur · Cutout-Rig" },
  { id: "spaJune", name: "June", role: "Hauptfigur · Cutout-Rig" },
  { id: "stenz", name: "Stenz", role: "Büro & Satire" },
  { id: "kit", name: "Kit", role: "Ensemble" },
];

const FEATURED_SETS = [
  { id: "livingroom", name: "Wohnzimmer" },
  { id: "newsStudio", name: "Nachrichtenstudio" },
  { id: "park", name: "Stadtpark" },
];

const STARTER_EPISODES = [
  {
    id: "pommes",
    title: "Die letzte Pommes",
    meta: "9 Szenen · 16 Sek. · Abendhafen",
    summary: "Stummer Slapstick-Pilot mit Grant, June, Möwe und voller Gelenk-Choreografie.",
    setThumb: "/library/sets/park.svg",
    castIds: ["spaGrant", "spaJune"],
  },
  {
    id: "meeting",
    title: "Nur ein Klick",
    meta: "7 Szenen · Büro & Studio",
    summary: "Satirischer Kurz-Short mit Grant und Stenz — direkt editierbar in der Timeline.",
    setThumb: "/library/sets/newsStudio.svg",
    castIds: ["spaGrant", "stenz"],
  },
  {
    id: "frequent-walker",
    title: "Frequent Walker",
    meta: "Mehrere Szenen · Geh-Animation",
    summary: "Vorlage für Laufzyklen, Kamerafahrten und Cutout-Timing im 9:16-Format.",
    setThumb: "/library/sets/livingroom.svg",
    castIds: ["spaGrant", "spaJune"],
  },
];

export function LandingPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [heroTab, setHeroTab] = useState<HeroTab>("short");

  useEffect(() => {
    document.title = "Lumo Shorts — Animierte 9:16-Shorts im festen Cutout-Stil";
  }, []);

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
        <nav className="landing-nav" aria-label="Landingpage Navigation">
          <a href="#workflows">Workflow</a>
          <a href="#cast">Figuren</a>
          <a href="#shorts">Starter-Shorts</a>
        </nav>
      </PageHeader>

      <main>
        {/* Hero */}
        <section className="landing-hero">
          <div className="page-width landing-hero-grid">
            <div>
              <span className="landing-eyebrow">Ein fester Stil · 9:16 Paper-Cutout</span>
              <h1 className="mt-3">
                Deine Shorts,
                <br />
                Szene für Szene.
              </h1>
              <p className="landing-hero-lead">
                Erstelle animierte Hochkant-Shorts in einem einzigen, konsistenten Cutout-Stil.
                Baue deine eigenen beweglichen Figuren, animiere Szenen mit Keyframes und exportiere direkt als 1080×1920 MP4.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="/studio" onClick={go("/studio")} className="lumo-btn lumo-btn-solid min-h-[42px] px-5">
                  <span>Studio öffnen</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a href="/studio/characters" onClick={go("/studio/characters")} className="lumo-btn min-h-[42px] px-5">
                  <UserPlus size={15} aria-hidden="true" />
                  <span>Figur erstellen</span>
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-6 border-t border-line pt-5 text-xs text-ink-muted">
                <div>
                  <strong className="block text-sm font-semibold text-ink">1 fester Hausstil</strong>
                  Paper-Cutout 4-Ansichten-Rigs
                </div>
                <div>
                  <strong className="block text-sm font-semibold text-ink">10+ Starter-Figuren &amp; Creator</strong>
                  Eigene Charaktere sofort animierbar
                </div>
                <div>
                  <strong className="block text-sm font-semibold text-ink">1080 × 1920 · 30 fps</strong>
                  Lokaler MP4-Export ohne Cloud
                </div>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="studio-card overflow-hidden p-4">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-1.5" role="group" aria-label="Vorschau wechseln">
                  {HERO_TABS.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      className="studio-pill"
                      aria-pressed={heroTab === tab.id}
                      onClick={() => setHeroTab(tab.id)}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] uppercase tracking-wider text-ink-muted">9:16 Studio</span>
              </div>

              {heroTab === "short" && (
                <div className="relative mx-auto flex aspect-[9/12] max-h-[500px] items-center justify-center overflow-hidden rounded-lg border border-line bg-[#0b0b0d]">
                  <video
                    src="/die-letzte-pommes.mp4"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    className="h-full w-full object-contain"
                  />
                </div>
              )}

              {heroTab === "cast" && (
                <div className="grid grid-cols-2 gap-3">
                  {FEATURED_CAST.map((c) => (
                    <div
                      key={c.id}
                      className="flex flex-col items-center rounded-lg border border-line bg-surface-muted p-4"
                    >
                      <img
                        src={`/library/cast/${c.id}.svg`}
                        alt={c.name}
                        className="h-44 w-full object-contain"
                      />
                      <span className="mt-2 text-sm font-semibold text-ink">{c.name}</span>
                      <span className="text-xs text-ink-muted">{c.role}</span>
                    </div>
                  ))}
                </div>
              )}

              {heroTab === "sets" && (
                <div className="grid grid-cols-3 gap-3">
                  {FEATURED_SETS.map((s) => (
                    <div
                      key={s.id}
                      className="overflow-hidden rounded-lg border border-line bg-surface-muted"
                    >
                      <img
                        src={`/library/sets/${s.id}.svg`}
                        alt={s.name}
                        className="aspect-[9/16] w-full object-cover"
                      />
                      <div className="px-2.5 py-2 text-xs font-medium text-ink">{s.name}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflows" className="landing-section">
          <div className="page-width">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">Workflow</span>
              <h2>Von deiner Figur zum fertigen Short — alles im selben Stil.</h2>
              <p>
                Keine Stilbrüche, kein umständliches Modell-Tuning: Das komplette Studio arbeitet auf einem
                einheitlichen Paper-Cutout-System mit echten Gelenk-Rigs.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <article className="studio-card flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="landing-eyebrow">01 · Figuren</span>
                  <UserPlus size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-semibold">Eigene Figuren bauen</h3>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  Wähle Körperbau, Frisur, Bart, Brille, Kopfbedeckung und Outfitfarben. Jede Figur entsteht sofort mit
                  4 Ansichten (Front, 3/4, Profil, Rücken), 9 Stimmungen und 7 Mundformen.
                </p>
              </article>

              <article className="studio-card flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="landing-eyebrow">02 · Regie &amp; Timeline</span>
                  <Layers size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-semibold">Szenen &amp; Keyframes animieren</h3>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  Ziehe Figuren, 32 Kulissen und 50 Requisiten auf die 9:16-Bühne. Steuere Gelenke, Gesten, Kamera-Zoom,
                  Untertitel und Schnitt direkt in der PixiJS-Vorschau.
                </p>
              </article>

              <article className="studio-card flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="landing-eyebrow">03 · Export</span>
                  <Film size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-semibold">Lokal als MP4 rendern</h3>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  Speichere Episoden lokal als JSON und rendere fertige 1080×1920-Videos mit 30 fps in H.264 — bereit
                  für YouTube Shorts, Reels oder TikTok.
                </p>
              </article>
            </div>
          </div>
        </section>

        {/* Cast Teaser */}
        <section id="cast" className="landing-section">
          <div className="page-width">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div className="landing-section-heading !mb-0">
                <span className="landing-eyebrow">Figuren-Studio</span>
                <h2>Ein konsistenter Cast — erweiterbar in Sekunden.</h2>
                <p>
                  Nutze bestehende Figuren oder erstelle eigene Charaktere im Paper-Cutout-Stil, die sofort in allen
                  Shorts verfügbar sind.
                </p>
              </div>
              <a href="/studio/characters" onClick={go("/studio/characters")} className="lumo-btn">
                <Sparkles size={15} aria-hidden="true" />
                <span>Zum Figuren-Studio</span>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {FEATURED_CAST.map((c) => (
                <a
                  key={c.id}
                  href="/studio/characters"
                  onClick={go("/studio/characters")}
                  className="studio-card studio-card-interactive flex flex-col items-center p-5 text-center no-underline"
                >
                  <img
                    src={`/library/cast/${c.id}.svg`}
                    alt={c.name}
                    className="h-44 w-full object-contain"
                  />
                  <span className="mt-3 text-sm font-semibold text-ink">{c.name}</span>
                  <span className="mt-0.5 text-xs text-ink-muted">{c.role}</span>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Starter Shorts */}
        <section id="shorts" className="landing-section">
          <div className="page-width">
            <div className="landing-section-heading">
              <span className="landing-eyebrow">Starter-Episoden</span>
              <h2>Direkt öffnen, kopieren und weiterbauen.</h2>
              <p>Alle Beispiel-Shorts liegen lokal im Studio bereit und lassen sich Szene für Szene anpassen.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {STARTER_EPISODES.map((ep) => (
                <a
                  key={ep.id}
                  href={`/studio/editor/${ep.id}`}
                  onClick={go(`/studio/editor/${ep.id}`)}
                  className="studio-card studio-card-interactive group overflow-hidden no-underline"
                >
                  <div className="relative flex h-56 items-end justify-center overflow-hidden bg-surface-muted">
                    <img
                      src={ep.setThumb}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="relative z-10 flex items-end gap-2 pb-2">
                      {ep.castIds.map((cid) => (
                        <img
                          key={cid}
                          src={`/library/cast/${cid}.svg`}
                          alt=""
                          className="h-40 w-auto object-contain drop-shadow-md"
                        />
                      ))}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="m-0 text-base font-semibold text-ink">{ep.title}</h3>
                      <ArrowUpRight size={16} className="text-ink-muted group-hover:text-accent" />
                    </div>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wider text-accent">{ep.meta}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">{ep.summary}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="landing-section">
          <div className="page-width">
            <div className="studio-card flex flex-wrap items-center justify-between gap-6 p-8 md:p-10">
              <div>
                <span className="landing-eyebrow">Bereit?</span>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
                  Starte deinen ersten Lumo Short.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-ink-muted">
                  Erstelle zuerst deine eigene Figur im Cutout-Stil oder öffne direkt eine neue Episode im 9:16-Editor.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="/studio/characters" onClick={go("/studio/characters")} className="lumo-btn min-h-[42px] px-5">
                  <span>Figur gestalten</span>
                </a>
                <a href="/studio" onClick={go("/studio")} className="lumo-btn lumo-btn-solid min-h-[42px] px-5">
                  <span>Studio öffnen</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter onNavigate={onNavigate} />
    </div>
  );
}
