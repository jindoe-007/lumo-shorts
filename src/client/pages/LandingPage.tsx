import { ArrowUpRight, Film, Layers, Sparkles, UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { SiteFooter } from "../components/SiteFooter";

type HeroTab = "short" | "cast" | "sets";

const HERO_TABS: Array<{ id: HeroTab; label: string }> = [
  { id: "short", label: "Sample Short" },
  { id: "cast", label: "Character Cast" },
  { id: "sets", label: "Sets" },
];

const FEATURED_CAST = [
  { id: "spaGrant", name: "Grant", role: "Lead · Cutout Rig" },
  { id: "spaJune", name: "June", role: "Lead · Cutout Rig" },
  { id: "stenz", name: "Stenz", role: "Office & Satire" },
  { id: "kit", name: "Kit", role: "Ensemble" },
];

const FEATURED_SETS = [
  { id: "livingroom", name: "Living Room" },
  { id: "newsStudio", name: "News Studio" },
  { id: "park", name: "City Park" },
];

const STARTER_EPISODES = [
  {
    id: "pommes",
    title: "The Last Fry",
    meta: "9 scenes · 16 s · Evening Harbor",
    summary: "Silent slapstick pilot starring Grant, June, a seagull, and full articulated joint choreography.",
    setThumb: "/library/sets/park.svg",
    castIds: ["spaGrant", "spaJune"],
  },
  {
    id: "meeting",
    title: "Just One Click",
    meta: "7 scenes · Office & Studio",
    summary: "Satirical short with Grant and Stenz — ready to edit shot by shot on the timeline.",
    setThumb: "/library/sets/newsStudio.svg",
    castIds: ["spaGrant", "stenz"],
  },
  {
    id: "frequent-walker",
    title: "Frequent Walker",
    meta: "9 scenes · Walk Cycle",
    summary: "Template showcasing walk cycles, camera moves, and cutout timing in 9:16 vertical format.",
    setThumb: "/library/sets/livingroom.svg",
    castIds: ["spaGrant", "stenz"],
  },
];

export function LandingPage({ onNavigate }: { onNavigate: (path: string) => void }) {
  const [heroTab, setHeroTab] = useState<HeroTab>("short");

  useEffect(() => {
    document.title = "Lumo Shorts — Animated 9:16 shorts in one fixed cutout style";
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
            <span>Open Studio</span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        }
      >
        <nav className="landing-nav" aria-label="Landing page navigation">
          <a href="#workflows">Workflow</a>
          <a href="#cast">Characters</a>
          <a href="#shorts">Starter Shorts</a>
        </nav>
      </PageHeader>

      <main>
        {/* Hero */}
        <section className="landing-hero">
          <div className="page-width landing-hero-grid">
            <div>
              <span className="landing-eyebrow">One Fixed Style · 9:16 Paper-Cutout</span>
              <h1 className="mt-3">
                Your shorts,
                <br />
                scene by scene.
              </h1>
              <p className="landing-hero-lead">
                Create animated vertical shorts in a single, consistent paper-cutout style.
                Build articulated characters, direct scenes with keyframes, and export directly to 1080×1920 MP4.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href="/studio" onClick={go("/studio")} className="lumo-btn lumo-btn-solid min-h-[42px] px-5">
                  <span>Open Studio</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a href="/studio/characters" onClick={go("/studio/characters")} className="lumo-btn min-h-[42px] px-5">
                  <UserPlus size={15} aria-hidden="true" />
                  <span>Create Character</span>
                </a>
              </div>
              <div className="mt-8 flex flex-wrap gap-6 border-t border-line pt-5 text-xs text-ink-muted">
                <div>
                  <strong className="block text-sm font-semibold text-ink">1 Fixed House Style</strong>
                  Paper-cutout 4-view rigs
                </div>
                <div>
                  <strong className="block text-sm font-semibold text-ink">10+ Starter Characters &amp; Builder</strong>
                  Custom rigs ready to animate
                </div>
                <div>
                  <strong className="block text-sm font-semibold text-ink">1080 × 1920 · 30 fps</strong>
                  Local MP4 export, no cloud needed
                </div>
              </div>
            </div>

            {/* Interactive Preview Card */}
            <div className="studio-card overflow-hidden p-4">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-1.5" role="group" aria-label="Switch preview">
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
              <h2>From character design to finished short — all in one style.</h2>
              <p>
                No style drift, no fiddly model tuning: the entire studio runs on a single unified paper-cutout
                system with deterministic articulated rigs.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <article className="studio-card flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="landing-eyebrow">01 · Characters</span>
                  <UserPlus size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-semibold">Build custom characters</h3>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  Pick body type, hairstyle, beard, glasses, headwear, and outfit colors. Every character is
                  generated with 4 views (front, three-quarter, profile, back), 9 moods, and 7 mouth shapes.
                </p>
              </article>

              <article className="studio-card flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="landing-eyebrow">02 · Director &amp; Timeline</span>
                  <Layers size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-semibold">Animate scenes &amp; keyframes</h3>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  Drop characters, 32 sets, and 45+ props onto the 9:16 stage. Direct joints, gestures, camera
                  zoom, captions, and cuts straight inside the PixiJS preview.
                </p>
              </article>

              <article className="studio-card flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between">
                  <span className="landing-eyebrow">03 · Export</span>
                  <Film size={18} className="text-accent" aria-hidden="true" />
                </div>
                <h3 className="m-0 text-lg font-semibold">Render locally to MP4</h3>
                <p className="m-0 text-sm leading-relaxed text-ink-muted">
                  Save episodes locally as clean JSON and render crisp 1080×1920 H.264 videos at 30 fps — ready
                  for YouTube Shorts, Reels, or TikTok.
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
                <span className="landing-eyebrow">Character Studio</span>
                <h2>A consistent cast — expandable in seconds.</h2>
                <p>
                  Start with the built-in cast or build new paper-cutout characters that instantly appear across
                  every episode.
                </p>
              </div>
              <a href="/studio/characters" onClick={go("/studio/characters")} className="lumo-btn">
                <Sparkles size={15} aria-hidden="true" />
                <span>Go to Character Studio</span>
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
              <span className="landing-eyebrow">Starter Episodes</span>
              <h2>Open, duplicate, and build from real shorts.</h2>
              <p>All sample episodes live locally inside the studio and can be edited scene by scene.</p>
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
                <span className="landing-eyebrow">Ready?</span>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight md:text-3xl">
                  Start your first Lumo Short.
                </h2>
                <p className="mt-2 max-w-xl text-sm text-ink-muted">
                  Design your own paper-cutout character first or jump straight into a new episode in the 9:16 editor.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a href="/studio/characters" onClick={go("/studio/characters")} className="lumo-btn min-h-[42px] px-5">
                  <span>Design Character</span>
                </a>
                <a href="/studio" onClick={go("/studio")} className="lumo-btn lumo-btn-solid min-h-[42px] px-5">
                  <span>Open Studio</span>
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
