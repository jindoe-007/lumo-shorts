# Lumo Shorts

**Open-source 9:16 animated shorts studio & deterministic rendering engine — built around a single, consistent paper-cutout house style.**

[![License: MIT](https://img.shields.io/badge/License-MIT-c5f74f.svg)](LICENSE)
![React 19](https://img.shields.io/badge/React-19-171717?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-171717?logo=typescript)
![PixiJS 8](https://img.shields.io/badge/PixiJS-8-171717)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-171717?logo=tailwindcss)
![FFmpeg](https://img.shields.io/badge/Export-1080%C3%971920%20MP4-171717?logo=ffmpeg)

Design articulated 4-view paper-cutout characters, direct scenes on a 9:16 PixiJS stage, author episodes via UI or plain JSON/scripts, and render crisp **1080×1920 · 30 fps H.264 MP4** videos locally with headless Chromium and FFmpeg.

![Lumo Shorts Landing Page](docs/images/01-landing.png)

---

## Why Lumo Shorts?

Most AI video workflows struggle with character drift, inconsistent art direction, and slow/expensive generation loops. **Lumo Shorts** solves the visual consistency problem by locking into **one expressive, modular Paper-Cutout style** powered by deterministic vector rigs and a GPU-accelerated PixiJS renderer.

### Built for Humans and Autonomous Content Pipelines

Every episode is a clean, schema-validated JSON document (`version: 2`) or a simple pipe-separated script — making Lumo Shorts ideal as the **rendering & animation engine** inside automated marketing and content pipelines:

- **Coding agents** (e.g., Codex) can author or remix episode JSONs, camera cuts, captions, and character specs deterministically.
- **Serverless GPUs / cloud runners** (e.g., Modal, Google Cloud) can optionally synthesize voiceovers or batch-render headless MP4 outputs.
- **Zero visual drift:** The same character rig renders identically in every scene, angle, mood, and export.

```mermaid
flowchart LR
    A["Character Spec / Episode JSON<br/>(or coding agent script)"] --> B["4-View Paper-Cutout<br/>SVG Rig Generator"]
    B --> C["PixiJS 8 Stage<br/>(540×960 logical · 9:16)"]
    C --> D["Headless Chromium<br/>+ FFmpeg (H.264)"]
    D --> E["1080×1920 · 30 fps<br/>MP4 Short"]
```

---

## Visual Tour

### Shorts Studio Overview (`/studio`)

Manage local episodes, create new shorts from scratch or via script import, duplicate starter templates, archive drafts, and jump straight into the editor.

![Shorts Studio Overview](docs/images/02-shorts-studio.png)

### Paper-Cutout Character Studio (`/studio/characters`)

Build original characters in the fixed Lumo style — body type (adult/kid), eye style, skin tone, 8 hairstyles, beards, glasses, headwear, outfits, and custom color palettes. Every character automatically ships with **4 articulated views** (`front`, `three-quarter`, `side`, `back`), **9 expressions**, **7 lip-sync mouth shapes**, blink overlays, and movable pupils.

![Character Studio](docs/images/03-character-builder.png)

### 9:16 PixiJS Shorts Editor (`/studio/editor/:id`)

Direct shots frame by frame with keyframe interpolation (`smooth`, `linear`, `hold`), joint controls (head, torso, shoulders, elbows, hands, hips, knees, ankles), cross-layer prop attachments, camera zoom/pan, gesture presets, captions, and one-click local MP4 export.

![Shorts Editor](docs/images/04-shorts-editor.png)

---

## Features

- **Single Consistent House Style:** Clean layered Paper-Cutout aesthetic (`lumo-paper-cutout-v2`) with soft contact shadows and zero style drift.
- **10 Original Starter Characters + Custom Builder:** Built-in starter cast (`Grant`, `June`, `Mika`, `Stenz`, `Kit`, `Lin Qiao`, `Alex`, `Maya`, `Nico`, `Sara`) plus a visual creator that saves reusable rigs under `data/custom-cast/`.
- **32 Sets & 45+ Props:** Ready-to-use 9:16 environments (`livingroom`, `newsStudio`, `park`, `kitchenTable`, `chipBoardroom`, `paperTerminal`, and more) and animated props.
- **Pure Functional Keyframe Engine:** Stateless pose evaluation (`src/engine/animation.ts`) makes scrubbing, splitting, retiming, and deterministic frame-by-frame export rock-solid.
- **No GSAP Lock-In:** 100% MIT-friendly core dependencies (`react`, `pixi.js`, `lucide-react`, `tailwindcss`, `vite`).
- **Headless 1080×1920 MP4 Export:** Local Playwright + FFmpeg pipeline with `ffprobe` validation for frame count, resolution, and frame rate.
- **Optional Local Voice Lab:** Includes scripts (`scripts/voice-install.sh`, `scripts/voice-server.sh`) for optional local speech preview via ZONOS3-Mini on Apple Silicon (not required for running the studio or exporting silent shorts).

---

## Quickstart

### Prerequisites

- **Node.js 22+**
- **Chrome / Chromium** and **FFmpeg** (only required for MP4 export)

### Install & Run

```bash
git clone https://github.com/jindoe-007/lumo-shorts.git
cd lumo-shorts
npm install
npm run dev
```

Open `http://127.0.0.1:5174`:

| Route | View |
| --- | --- |
| `/` | Landing page with interactive demo, cast preview, and starter shorts |
| `/studio` | Shorts overview (create, import, duplicate, archive, open) |
| `/studio/characters` | Paper-Cutout Character Builder with live 4-view & expression tester |
| `/studio/editor/:id` | Full PixiJS 9:16 timeline & keyframe editor |

### Headless MP4 Rendering

Render any episode JSON straight to a `1080×1920 · 30 fps` H.264 MP4:

```bash
npm run render -- --project=projects/meeting.json
```

Verify frame determinism across the pilot episode:

```bash
npm run verify
```

### Script Import Format

Create new shorts quickly using plain pipe-separated lines in the **New Short** modal:

```text
The Announcement | We save time starting today. | newsStudio | spaJune | 2.5
The Team Waits   | Who made the coffee?          | livingroom | spaGrant, spaJune | 3
The Punchline    | The machine takes the break.  | kitchenTable | spaGrant, coffeeMug | 3
```

Format: `Action | Caption | Set ID | Characters / Props | Duration (s)`

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server + local API on `127.0.0.1:5174` |
| `npm run check` | Run TypeScript type check (`tsc --noEmit`) |
| `npm test` | Run Vitest unit tests (director, project schema, character builder) |
| `npm run build` | Type-check and build production bundles (`index.html` + `editor.html`) |
| `npm run preview` | Preview the production build locally |
| `npm run render -- --project=projects/<id>.json` | Export episode JSON to `output/*.mp4` |

---

## Project Structure

```text
lumo-shorts/
├── docs/images/              # README showcase screenshots
├── projects/                 # Starter episode JSON files (version: 2)
│   ├── pommes.json           # "The Last Fry" (9-scene slapstick pilot)
│   ├── meeting.json          # "Just One Click" (7-scene studio short)
│   ├── frequent-walker.json
│   └── frequent-walker-cutout.json
├── public/
│   ├── library/
│   │   ├── cast/             # 10 original 4-view Paper-Cutout SVG rigs
│   │   ├── sets/             # 32 9:16 scene backdrops
│   │   └── props/            # 45 SVG props
│   └── die-letzte-pommes.mp4 # Rendered hero sample short
├── scripts/
│   ├── render.mjs            # Headless Chromium + FFmpeg MP4 exporter
│   └── voice-*.sh / *.mjs    # Optional local voice lab helpers
├── src/
│   ├── client/               # React 19 UI (Landing, Legal, Studio, Character Builder)
│   ├── engine/               # PixiJS 8 renderer, rig baker, keyframe engine, editor
│   ├── server/               # Local Vite middleware API (/api & /studio-api)
│   └── shared/               # Character spec schema & pure SVG rig generator
├── tests/                    # Vitest tests for rig builder, director & projects
├── index.html                # React shell entry
├── editor.html               # PixiJS editor entry
└── LICENSE                   # MIT License
```

---

## License

Released under the [MIT License](LICENSE). Built by [JD](https://github.com/jindoe-007).
