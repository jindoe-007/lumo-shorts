import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, PreviewServer, ViteDevServer } from "vite";
import { buildCharacterSvgString } from "../shared/buildCharacterSvg";
import { normalizeCharacterSpec, type CustomCharacterRecord } from "../shared/characterSpec";

interface RenderJobStatus {
  state: "running" | "done" | "failed";
  progress: number;
  error?: string;
}

const jobs = new Map<string, RenderJobStatus>();
const VALID_ID = /^[a-zA-Z0-9_-]{1,70}$/;

async function readJsonBody(req: IncomingMessage, maxBytes = 3_000_000): Promise<string> {
  let text = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    text += chunk;
    if (text.length > maxBytes) throw Object.assign(new Error("Anfrage zu groß."), { statusCode: 413 });
  }
  return text;
}

function sendJson(res: ServerResponse, data: unknown, code = 200) {
  res.statusCode = code;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("cache-control", "no-store");
  res.end(JSON.stringify(data));
}

function isTrustedLocal(req: IncomingMessage): boolean {
  const host = req.headers.host || "";
  if (!/^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)) return false;
  if (req.headers.origin && req.headers.origin !== `http://${host}`) return false;
  return true;
}

function listCustomCharacters(customDir: string): CustomCharacterRecord[] {
  if (!existsSync(customDir)) return [];
  const items: CustomCharacterRecord[] = [];
  for (const name of readdirSync(customDir)) {
    if (!name.endsWith(".json")) continue;
    try {
      const raw = JSON.parse(readFileSync(resolve(customDir, name), "utf8")) as CustomCharacterRecord;
      if (raw && typeof raw.id === "string" && VALID_ID.test(raw.id)) {
        items.push(raw);
      }
    } catch {
      // Ignore malformed file
    }
  }
  return items.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
}

function listProjects(projectsDir: string) {
  if (!existsSync(projectsDir)) return [];
  return readdirSync(projectsDir)
    .filter((n) => /^[\w-]+\.json$/.test(n))
    .map((name) => {
      const raw = JSON.parse(readFileSync(resolve(projectsDir, name), "utf8")) as {
        id: string;
        title: string;
        scenes: Array<{ frames: number; set: string; layers: Array<{ type: string; asset: string }> }>;
      };
      const frames = (raw.scenes || []).reduce((sum, s) => sum + (s.frames || 0), 0);
      const cast = [...new Set((raw.scenes || []).flatMap((s) => (s.layers || []).filter((l) => l.type === "cast").map((l) => l.asset)))];
      const firstSet = raw.scenes?.[0]?.set || "livingroom";
      return {
        id: raw.id,
        title: raw.title,
        count: raw.scenes.length,
        frames,
        cast,
        firstSet,
      };
    });
}

function startRenderJob(root: string, outputDir: string, rawEpisodeJson: string): { job: string } {
  if ([...jobs.values()].some((j) => j.state === "running")) {
    throw Object.assign(new Error("Es läuft bereits ein Export."), { statusCode: 409 });
  }
  mkdirSync(outputDir, { recursive: true });
  const job = randomUUID();
  writeFileSync(resolve(outputDir, `${job}.json`), rawEpisodeJson);
  const status: RenderJobStatus = { state: "running", progress: 0 };
  jobs.set(job, status);
  const child = spawn(process.execPath, ["scripts/render.mjs", `--job=${job}`], {
    cwd: root,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (data) => {
    for (const m of String(data).matchAll(/(\d+) \/ (\d+)/g)) {
      status.progress = Math.round((Number(m[1]) / Number(m[2])) * 100);
    }
  });
  child.stderr.on("data", (d) => {
    log = (log + String(d)).slice(-1800);
  });
  child.on("error", (e) => {
    log = e.message;
  });
  child.on("close", (code) => {
    status.state = code === 0 ? "done" : "failed";
    if (code) status.error = log || "Fehler beim Rendern.";
    else status.progress = 100;
  });
  return { job };
}

function configureApi(server: ViteDevServer | PreviewServer) {
  const root = server.config.root;
  const projectsDir = resolve(root, "projects");
  const outputDir = resolve(root, "output");
  const customCastDir = resolve(root, "data/custom-cast");
  const projectPath = (id: string) => resolve(projectsDir, `${id}.json`);

  // 1) New Lumo Shorts Studio API (/api/*)
  server.middlewares.use("/api", async (req, res, next) => {
    if (!req.url) return next();
    if (!isTrustedLocal(req)) return sendJson(res, { error: "Nur lokal verfügbar." }, 403);

    try {
      const url = new URL(req.url, "http://localhost");
      const pathname = url.pathname.replace(/\/+$/, "") || "/";

      // Custom characters SVG endpoint: GET /api/characters/:id.svg
      const svgMatch = /^\/characters\/([a-zA-Z0-9_-]{1,70})\.svg$/.exec(pathname);
      if (req.method === "GET" && svgMatch) {
        const id = svgMatch[1];
        const svgPath = resolve(customCastDir, `${id}.svg`);
        if (existsSync(svgPath)) {
          res.statusCode = 200;
          res.setHeader("content-type", "image/svg+xml; charset=utf-8");
          res.setHeader("cache-control", "no-store");
          res.end(readFileSync(svgPath, "utf8"));
          return;
        }
        return sendJson(res, { error: "Figur nicht gefunden." }, 404);
      }

      // GET /api/characters
      if (req.method === "GET" && pathname === "/characters") {
        return sendJson(res, { characters: listCustomCharacters(customCastDir) });
      }

      // POST /api/characters (create or update a custom Paper-Cutout character)
      if (req.method === "POST" && pathname === "/characters") {
        const raw = JSON.parse(await readJsonBody(req, 500_000)) as Record<string, unknown>;
        const spec = normalizeCharacterSpec(raw);
        const now = new Date().toISOString();
        mkdirSync(customCastDir, { recursive: true });
        const jsonPath = resolve(customCastDir, `${spec.id}.json`);
        const existing = existsSync(jsonPath)
          ? (JSON.parse(readFileSync(jsonPath, "utf8")) as CustomCharacterRecord)
          : null;

        const record: CustomCharacterRecord = {
          ...spec,
          createdAt: existing?.createdAt || now,
          updatedAt: now,
        };
        const svg = buildCharacterSvgString(record);
        writeFileSync(resolve(customCastDir, `${record.id}.svg`), `${svg}\n`, "utf8");
        writeFileSync(jsonPath, `${JSON.stringify(record, null, 2)}\n`, "utf8");
        return sendJson(res, { character: record });
      }

      // DELETE /api/characters/:id
      const delCharMatch = /^\/characters\/([a-zA-Z0-9_-]{1,70})$/.exec(pathname);
      if (req.method === "DELETE" && delCharMatch) {
        const id = delCharMatch[1];
        const jsonPath = resolve(customCastDir, `${id}.json`);
        const svgPath = resolve(customCastDir, `${id}.svg`);
        if (existsSync(jsonPath)) unlinkSync(jsonPath);
        if (existsSync(svgPath)) unlinkSync(svgPath);
        return sendJson(res, { ok: true });
      }

      // GET /api/projects
      if (req.method === "GET" && pathname === "/projects") {
        return sendJson(res, { projects: listProjects(projectsDir) });
      }

      // GET /api/projects/:id
      const getProjMatch = /^\/projects\/([a-zA-Z0-9_-]{1,70})$/.exec(pathname);
      if (req.method === "GET" && getProjMatch) {
        const file = projectPath(getProjMatch[1]);
        if (!existsSync(file)) return sendJson(res, { error: "Projekt nicht gefunden." }, 404);
        return sendJson(res, JSON.parse(readFileSync(file, "utf8")));
      }

      // POST /api/projects
      if (req.method === "POST" && pathname === "/projects") {
        const text = await readJsonBody(req);
        const p = JSON.parse(text) as { id?: string; version?: number; title?: string; scenes?: unknown[] };
        if (!p.id || !VALID_ID.test(p.id) || p.version !== 2 || !p.title || !Array.isArray(p.scenes) || !p.scenes.length || p.scenes.length > 150) {
          return sendJson(res, { error: "Ungültiges Projekt." }, 400);
        }
        mkdirSync(projectsDir, { recursive: true });
        const target = projectPath(p.id);
        const tmp = `${target}.${randomUUID()}.tmp`;
        writeFileSync(tmp, `${JSON.stringify(p, null, 2)}\n`, "utf8");
        renameSync(tmp, target);
        return sendJson(res, { ok: true, id: p.id });
      }

      // DELETE /api/projects/:id (archives project)
      const delProjMatch = /^\/projects\/([a-zA-Z0-9_-]{1,70})$/.exec(pathname);
      if (req.method === "DELETE" && delProjMatch) {
        const id = delProjMatch[1];
        const file = projectPath(id);
        if (existsSync(file)) {
          mkdirSync(resolve(projectsDir, "archive"), { recursive: true });
          renameSync(file, resolve(projectsDir, "archive", `${id}-${Date.now()}.json`));
        }
        return sendJson(res, { ok: true });
      }

      return sendJson(res, { error: "Nicht gefunden." }, 404);
    } catch (e: unknown) {
      const err = e as Error & { statusCode?: number };
      return sendJson(res, { error: err.message || "Serverfehler" }, err.statusCode || 400);
    }
  });

  // 2) V2 Editor API (/studio-api/*) for full compatibility with src/engine/studio.ts
  server.middlewares.use("/studio-api", async (req, res, next) => {
    if (!req.url) return next();
    if (!isTrustedLocal(req)) return sendJson(res, { error: "Nur lokal verfügbar." }, 403);

    try {
      const url = new URL(req.url, "http://localhost");
      const id = url.searchParams.get("id") || "";
      if (id && !VALID_ID.test(id)) return sendJson(res, { error: "Ungültige ID" }, 400);

      if (req.method === "GET") {
        if (url.pathname === "/projects") {
          return sendJson(res, listProjects(projectsDir).map(({ id, title, count }) => ({ id, title, count })));
        }
        if (url.pathname === "/open" && id && existsSync(projectPath(id))) {
          return sendJson(res, JSON.parse(readFileSync(projectPath(id), "utf8")));
        }
        if (url.pathname === "/status" && jobs.has(id)) {
          return sendJson(res, jobs.get(id));
        }
        if (url.pathname === "/movie" && id && existsSync(resolve(outputDir, `${id}.mp4`))) {
          res.setHeader("content-type", "video/mp4");
          res.setHeader("content-disposition", `attachment; filename="Lumo-${id}.mp4"`);
          createReadStream(resolve(outputDir, `${id}.mp4`)).pipe(res);
          return;
        }
      }

      if (req.method === "POST" && req.headers["content-type"]?.startsWith("application/json") && id) {
        mkdirSync(projectsDir, { recursive: true });
        const path = projectPath(id);
        if (url.pathname === "/archive" && existsSync(path)) {
          mkdirSync(resolve(projectsDir, "archive"), { recursive: true });
          renameSync(path, resolve(projectsDir, "archive", `${id}-${Date.now()}.json`));
          return sendJson(res, { ok: true });
        }

        const text = await readJsonBody(req);
        if (url.pathname === "/speech") {
          // Dynamically import optional local voice helper if present
          const voiceMod = await import(resolve(root, "scripts/voices.mjs"));
          const sample = await voiceMod.speech(root, JSON.parse(text));
          res.setHeader("content-type", "audio/wav");
          res.setHeader("cache-control", "no-store");
          res.end(sample);
          return;
        }

        const p = JSON.parse(text) as { id?: string; version?: number; title?: string; scenes?: unknown[] };
        if (p.id !== id || p.version !== 2 || !p.title || !Array.isArray(p.scenes) || !p.scenes.length || p.scenes.length > 150) {
          return sendJson(res, { error: "Ungültiges Projekt." }, 400);
        }
        if (url.pathname === "/brief") {
          const dir = resolve(outputDir, "briefs");
          mkdirSync(dir, { recursive: true });
          const name = `${randomUUID()}.json`;
          writeFileSync(resolve(dir, name), JSON.stringify(p, null, 2), { flag: "wx" });
          return sendJson(res, { path: `output/briefs/${name}` });
        }
        if (url.pathname === "/save") {
          const tmp = `${path}.${randomUUID()}.tmp`;
          writeFileSync(tmp, `${JSON.stringify(p, null, 2)}\n`);
          renameSync(tmp, path);
          return sendJson(res, { ok: true });
        }
        if (url.pathname === "/render") {
          return sendJson(res, startRenderJob(root, outputDir, text));
        }
      }

      return sendJson(res, { error: "Nicht gefunden." }, 404);
    } catch (e: unknown) {
      const err = e as Error & { statusCode?: number };
      return sendJson(res, { error: err.message || "Fehler" }, err.statusCode || 400);
    }
  });
}

export function localApiPlugin(): Plugin {
  return {
    name: "lumo-shorts-local-api",
    configureServer: configureApi,
    configurePreviewServer: configureApi,
  };
}
