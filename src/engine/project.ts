import { animate, defaults, properties, type Key, type Controls } from './animation'
import { extras, unfold } from './pommes'
import library from './library.json'
import { FPS, shots, frameCount } from './director'

export type Entry = (typeof library)[number]
const customAssetIds = new Set<string>()
export const assets: Entry[] = [...library, ...extras]
export function registerCustomCast(items: Array<{ id: string; name: string }>) {
  for (const item of items) {
    if (!item?.id || customAssetIds.has(item.id)) continue
    customAssetIds.add(item.id)
    assets.unshift({
      id: item.id,
      type: 'cast',
      name: item.name || item.id,
      floor: 780,
      front: false,
      views: ['front', 'three-quarter', 'side', 'back'],
    })
  }
}
export async function loadCustomCast() {
  try {
    const res = await fetch('/api/characters')
    if (!res.ok) return
    const data = (await res.json()) as { characters?: Array<{ id: string; name: string }> }
    if (Array.isArray(data.characters)) registerCustomCast(data.characters)
  } catch {
    // Offline or test environment without local API
  }
}
export const find = (type: string, id: string) => assets.find((a) => a.type === type && a.id === id)
export const url = (e: Entry) =>
  customAssetIds.has(e.id)
    ? '/api/characters/' + e.id + '.svg'
    : extras.includes(e)
      ? '/icons/' + e.id + '.png'
      : '/library/' + e.type + '/' + e.id + '.svg'
export const label = (e: Entry) =>
  e.name.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase())
export const uid = () => crypto.randomUUID()
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n))
export const moods = {
  neutral: 'Neutral',
  happy: 'Fröhlich',
  annoyed: 'Genervt',
  worried: 'Besorgt',
  rage: 'Wütend',
  smug: 'Selbstgefällig',
  shocked: 'Erschrocken',
  panic: 'Panik',
  tired: 'Müde',
}
export const motions = {
  still: 'Still',
  idle: 'Atmen',
  reach: 'Greifen rechts',
  reachLeft: 'Greifen links',
  recoil: 'Erschrecken',
  walk: 'Gehen',
  jump: 'Hüpfen',
  nod: 'Nicken',
  shake: 'Zittern',
  wave: 'Winken',
  turn: 'Drehen',
  pop: 'Auftauchen',
}
export const poses = { idle: 'Ruhig', point: 'Zeigen', both: 'Jubeln', shrug: 'Schulterzucken' }
export const mouths = {
  closed: 'Zu',
  smile: 'Lächeln',
  smallO: 'Staunen',
  wideOpen: 'Offen',
  scream: 'Schrei',
}
export const views = { front: 'Front', 'three-quarter': 'Dreiviertel', side: 'Profil', back: 'Rücken' }
export type Layer = Controls & {
  keys?: Key[]
  autoBlink?: boolean
  compact?: boolean
  armFront?: string
  cadence?: 10 | 30
  id: string
  type: 'cast' | 'props'
  asset: string
  name: string
  x: number
  y: number
  dx: number
  dy: number
  size: number
  rotation: number
  flip: boolean
  mood: string
  motion: string
  view: string
  pose: string
  mouth: string
  gaze: number
  colors: Record<string, string>
}
export type Shot = {
  direction?: string
  pacing?: 'cutout' | 'smooth'
  sound?: string
  id: string
  name: string
  note: string
  range?: [number, number, number?]
  frames: number
  set: string
  start: number
  span: number
  caption: string
  layers: Layer[]
  zoom: number
  endZoom: number
  endX?: number
  endY?: number
  boat?: boolean
  birds?: boolean
  grain?: boolean
  cx: number
  cy: number
  foreground: boolean
}
export type Episode = { version: 2; id: string; title: string; scenes: Shot[] }
export const total = (p: Episode) => p.scenes.reduce((n, s) => n + s.frames, 0)
export function starts(p: Episode) {
  let sum = 0
  return p.scenes.map((s) => {
    const f = sum
    sum += s.frames
    return f
  })
}
export function locate(p: Episode, frame: number) {
  const offsets = starts(p),
    index = Math.max(
      0,
      offsets.findLastIndex((f) => f <= frame),
    )
  const s = p.scenes[index],
    local = clamp(frame - offsets[index], 0, s.frames - 1)
  return { index, s, local, u: local / Math.max(1, s.frames - 1) }
}
export function scene(set = 'livingroom', name = 'Neue Szene'): Shot {
  return {
    id: uid(),
    name,
    note: '',
    frames: 90,
    set,
    start: 0,
    span: 0,
    caption: '',
    layers: [],
    zoom: 1,
    endZoom: 1,
    cx: 270,
    cy: 480,
    foreground: true,
  }
}
export function layer(e: Entry, s: Shot): Layer {
  const n = s.layers.filter((l) => l.type === 'cast').length
  const actor = e.type === 'cast'
  return {
    id: uid(),
    type: actor ? 'cast' : 'props',
    asset: e.id,
    name: label(e),
    x: actor ? [270, 404, 138, 318][n % 4] : 270,
    y: actor ? Math.round(find('sets', s.set)?.floor ?? 790) : 590,
    dx: 0,
    dy: 0,
    size: actor ? 374 : 96,
    rotation: 0,
    flip: actor && n % 2 === 1,
    mood: 'neutral',
    motion: actor ? 'idle' : 'still',
    view: 'front',
    pose: 'idle',
    mouth: 'closed',
    gaze: 0,
    colors: {},
  }
}
function expand(s: Shot) {
  unfold(s, (id) => layer((find('cast', id) ?? find('props', id))!, s))
  return s
}
export const pilot = (): Episode => ({
  version: 2,
  id: 'pommes',
  title: 'Die letzte Pommes',
  scenes: shots.map((shot, i) => {
    const start = Math.round(shot.start * FPS),
      span = (shots[i + 1] ? Math.round(shots[i + 1].start * FPS) : frameCount) - start
    return expand({ ...scene('pilot', shot.name), note: shot.action, start, span, frames: span })
  }),
})
export function fromScript(title: string, script: string): Episode {
  const lines = script
    .split(/\r?\n/)
    .map((x) => x.trim())
    .filter(Boolean)
  return {
    version: 2,
    id: uid(),
    title: title.trim() || 'Neue Folge',
    scenes: (lines.length ? lines : ['']).map((line, i) => {
      const [action, caption = '', location = '', cast = '', length = ''] = line
        .split('|')
        .map((x) => x.trim())
      const match = (type: string, token: string) =>
        assets.find(
          (a) => a.type === type && [a.id, a.name].some((v) => v.toLowerCase() === token.toLowerCase()),
        )
      if (location && !match('sets', location))
        throw Error('Zeile ' + (i + 1) + ' · Unbekannte Kulisse „' + location + '“')
      if (length && (!Number.isFinite(Number(length)) || Number(length) <= 0 || Number(length) > 60))
        throw Error('Zeile ' + (i + 1) + ' · Dauer muss zwischen 0 und 60 s liegen.')
      const s = scene(
        match('sets', location)?.id ?? 'livingroom',
        action.slice(0, 52) || 'Szene ' + (i + 1),
      )
      s.note = action
      s.caption = caption.slice(0, 150)
      if (Number(length) > 0) s.frames = clamp(Math.round(Number(length) * FPS), 1, 1800)
      for (const name of cast.split(',').map((a) => a.trim())) {
        const asset = match('cast', name) || match('props', name)
        if (!asset && name) throw Error('Zeile ' + (i + 1) + ' · Unbekannter Name „' + name + '“')
        if (asset) s.layers.push(layer(asset, s))
      }
      const people = s.layers.filter((l) => l.type === 'cast')
      people.forEach((l, j) => {
        l.x = Math.round((540 * (j + 0.5)) / people.length)
        l.size = people.length > 2 ? 290 : 374
      })
      return s
    }),
  }
}
export function duplicate<T extends Shot | Layer>(item: T): T {
  const copy = structuredClone(item)
  copy.id = uid()
  if ('layers' in copy) {
    const ids = new Map(copy.layers.map((l) => [l.id, uid()]))
    for (const l of copy.layers) {
      l.id = ids.get(l.id)!
      if (l.follow) l.follow = ids.get(l.follow) ?? ''
      for (const k of l.keys ?? []) if (k.v.follow) k.v.follow = ids.get(k.v.follow) ?? ''
    }
  } else {
    copy.follow = ''
    for (const k of copy.keys ?? []) if (k.v.follow) k.v.follow = ''
  }
  return copy
}
export function retime(s: Shot, frames: number) {
  const n = clamp(Math.round(frames), 1, 1800)
  if (s.frames !== n && !s.range && (s.sound || s.layers.some((l) => l.keys?.length))) s.range = [0, s.frames, 1]
  if (s.range && s.frames !== n) {
    const [start, total, rate = 1] = s.range
    s.range = [start, total, (rate * Math.max(1, s.frames - 1)) / Math.max(1, n - 1)]
  }
  s.frames = n
}
export function sample(s: Shot, local: number) {
  const [offset, length, rate = 1] = s.range ?? [0, s.frames, 1]
  const f = offset + local * rate
  const t = clamp(f / Math.max(1, length - 1), 0, 1)
  return {
    f,
    t,
    u: t * t * (3 - 2 * t),
    pilotFrame: Math.floor(s.start + (local * s.span) / s.frames + 1e-8),
  }
}
export function split(s: Shot, at: number) {
  if (at <= 0 || at >= s.frames) throw Error('Schnitt innerhalb der Szene setzen.')
  const b = duplicate(s)
  const left = (s.span * at) / s.frames
  b.start += left
  b.span -= left
  s.span = left
  b.frames -= at
  s.frames = at
  b.name += ' · 2'
  // Keep the original motion sample range for both halves.
  const timeline = s.range ?? [0, s.frames + b.frames]
  const rate = timeline[2] ?? 1
  s.range = [timeline[0], timeline[1], rate]
  b.range = [timeline[0] + at * rate, timeline[1], rate]
  return b
}
export function validate(data: unknown): Episode {
  const p = data as Episode
  const str = (s: unknown, n = 500) => typeof s === 'string' && s.length <= n
  const num = (n: number, min: number, max: number) => Number.isFinite(n) && n >= min && n <= max
  const ids = new Set<string>()
  function check(id: string) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9_-]{1,70}$/.test(id) || ids.has(id))
      throw Error('Ungültige oder doppelte ID')
    ids.add(id)
  }
  if (
    p?.version !== 2 ||
    !str(p.title, 100) ||
    !Array.isArray(p.scenes) ||
    !p.scenes.length ||
    p.scenes.length > 150
  )
    throw Error('Ungültiges Lumo-V2-Projekt (1 bis 150 Szenen).')
  check(p.id)
  for (const s of p.scenes) {
    check(s.id)
    if (s.direction !== undefined && !str(s.direction, 1200)) throw Error('Ungültiger Regieauftrag')
    if (s.pacing !== undefined && !['cutout','smooth'].includes(s.pacing)) throw Error('Ungültiger Bewegungsstil')
    if (s.sound !== undefined && (typeof s.sound !== 'string' || !/^step[0-8]$/.test(s.sound)))
      throw Error('Unbekannte Tonspur')
    if (
      s.set === 'pilot' &&
      Array.isArray(s.layers) &&
      num(s.frames, 1, 1800) &&
      num(s.start, 0, frameCount) &&
      num(s.span, 0, frameCount)
    )
      expand(s)
    if (
      !str(s.name) ||
      !str(s.note, 4000) ||
      !str(s.caption, 150) ||
      !Array.isArray(s.layers) ||
      s.layers.length > 36 ||
      !Number.isInteger(s.frames) ||
      !num(s.frames, 1, 1800) ||
      !num(s.zoom, 0.85, 4) ||
      !num(s.endZoom, 0.85, 4) ||
      !num(s.endX ?? s.cx, 0, 540) ||
      !num(s.endY ?? s.cy, 0, 960) ||
      !num(s.cx, 0, 540) ||
      !num(s.cy, 0, 960) ||
      typeof s.foreground !== 'boolean' ||
      !find('sets', s.set) ||
      ['boat', 'birds', 'grain'].some((k) => k in s && typeof s[k as keyof Shot] !== 'boolean') ||
      !num(s.start, 0, frameCount) ||
      !num(s.span, 0, frameCount - s.start + 1e-8)
    )
      throw Error('Ungültige Szene oder zu viele Ebenen.')
    if (
      s.range &&
      (!Array.isArray(s.range) ||
        !num(s.range[0], 0, 1800) ||
        !num(s.range[1], 1, 1800) ||
        !num(s.range[2] ?? 1, 0, 1800))
    )
      throw Error('Ungültiger Schnitt.')
    for (const l of s.layers) {
      check(l.id)
      function validField(k: string, v: unknown) {
        if (!properties.includes(k as keyof typeof defaults)) return false
        if (k === 'follow') return v === '' || (typeof v === 'string' && /^[a-zA-Z0-9_-]{1,70}$/.test(v))
        if (k === 'anchor')
          return (
            typeof v === 'string' && ['hand-l', 'hand-r', 'head', 'beak', 'center'].includes(String(v))
          )
        if (k === 'blink' || k === 'flip') return typeof v === 'boolean'
        const options = (
          { mood: moods, mouth: mouths, view: views, pose: poses } as Record<string, object>
        )[k]
        if (options) return typeof v === 'string' && Object.hasOwn(options, v)
        return typeof v === 'number' && num(v, -5000, 5000)
      }
      for (const field of Object.keys(defaults) as (keyof Controls)[])
        if (l[field] !== undefined && !validField(field, l[field]))
          throw Error('Ungültiger Regler ' + field)
      if (
        l.keys !== undefined &&
        (!Array.isArray(l.keys) ||
          l.keys.length > 1801 ||
          l.keys.some(
            (k, i) =>
              !num(k.at, 0, 1800) ||
              (i > 0 && k.at <= l.keys![i - 1].at) ||
              !['smooth', 'hold', 'linear'].includes(k.ease) ||
              !k.v ||
              Object.entries(k.v).some(([field, v]) => !validField(field, v)),
          ))
      )
        throw Error('Ungültige Keyframes für ' + l.name)
      for (const field of ['autoBlink', 'compact'] as const)
        if (l[field] !== undefined && typeof l[field] !== 'boolean') throw Error('Ungültige Animation')
      if (l.armFront !== undefined && !['none', 'r', 'l', 'both'].includes(l.armFront))
        throw Error('Ungültiger Vordergrund')
      if (l.cadence !== undefined && ![10, 30].includes(l.cadence)) throw Error('Ungültige Bildrate')
      if (
        !['cast', 'props'].includes(l.type) ||
        !find(l.type, l.asset) ||
        !str(l.name) ||
        !num(l.x, -540, 1080) ||
        !num(l.y, -960, 1920) ||
        !num(l.dx, -1080, 1080) ||
        !num(l.dy, -1920, 1920) ||
        !num(l.size, 0, 1100) ||
        !num(l.rotation, -360, 360) ||
        !num(l.gaze, -12, 12) ||
        typeof l.flip !== 'boolean' ||
        !Object.hasOwn(moods, l.mood) ||
        !Object.hasOwn(motions, l.motion) ||
        !Object.hasOwn(poses, l.pose) ||
        !Object.hasOwn(mouths, l.mouth) ||
        !Object.hasOwn(views, l.view) ||
        !l.colors ||
        !Object.entries(l.colors).every((pair) => pair.every((v) => /^#[0-9a-f]{6}$/i.test(v)))
      )
        throw Error('Ungültige Figur oder Requisite.')
    }
  }
  return p
}
export function review(p: Episode) {
  const issues: string[] = []
  p.scenes.forEach((s, i) => {
    const add = (what: string) => issues.push(i + 1 + ' · ' + what)
    if (s.frames < 9) add('Sehr kurzer Schnitt')
    if (!s.layers.length && !s.caption && s.set !== 'pilot') add('Nur Kulisse')
    if (s.caption.length > Math.max(20, (s.frames / FPS) * 20)) add('Wenig Lesezeit')
    for (const l of s.layers) {
      if (
        [0, 1].some((k) => {
          const { f, t, u } = sample(s, k ? s.frames - 1 : 0)
          const state = animate(l, f, t, u)
          if (state.follow || state.opacity < 1 || state.size < 2) return false
          const z = s.zoom + (s.endZoom - s.zoom) * u
          const cx = s.cx + ((s.endX ?? s.cx) - s.cx) * u
          const cy = s.cy + ((s.endY ?? s.cy) - s.cy) * u
          const offset = (v: number, n: number) => (s.set === 'harbour' ? v : clamp(v, n * (1 - z), 0))
          const x = state.x * z + offset(270 - cx * z, 540)
          const y =
            (state.y - (l.type === 'cast' ? state.size * 0.76 : 0)) * z + offset(480 - cy * z, 960)
          return x < 18 || x > 522 || y < 28 || y > 932
        })
      )
        add(l.name + ' am Bildrand oder außerhalb')
    }
  })
  return issues
}
