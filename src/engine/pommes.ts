import { acting, flight, FPS, frameCount, grab, mix, pulse, ramp, shots } from './director'
import { defaults, type Key, type Values } from './animation'
import type { Entry, Shot, Layer } from './project'

export const extras: Entry[] = Object.entries({
  harbour: 'Evening Harbor',
  post: 'Wooden Bollard',
  carton: 'Fry Carton',
  fry: 'Last Fry',
  spark: 'Sparkle',
  gull: 'Seagull',
  shade: 'Flight Shadow',
  heart: 'Heart',
}).map(([id, name]) => ({
  id,
  name,
  type: id === 'harbour' ? 'sets' : 'props',
  floor: 792,
  front: false,
  views: [],
}))
const faces = {
  hungry: ['neutral', 'smile', 7, 5],
  blink: ['neutral', 'closed', 0, 0],
  rival: ['annoyed', 'closed', 7, 0],
  challenge: ['rage', 'closed', 7, 0],
  smug: ['smug', 'smile', 6, 0],
  focus: ['annoyed', 'closed', 7, 5],
  shock: ['shocked', 'smallO', 6, 1],
  sky: ['shocked', 'smallO', 4, -9],
  above: ['worried', 'closed', 0, -11],
  empty: ['worried', 'closed', 6, 6],
  deadpan: ['tired', 'closed', 0, 0],
} as const
function actingPose(t: number, right: boolean) {
  const a = acting(t, right)
  const pose =
    a.blink > 0.32
      ? 'blink'
      : t < 3.72
        ? 'hungry'
        : t < 4.64
          ? 'rival'
          : t < 6.78
            ? right && t > 5.85
              ? 'smug'
              : 'challenge'
            : t < 7.24
              ? 'rival'
              : t < 8.76
                ? 'focus'
                : t < 9.43
                  ? 'shock'
                  : t < 11.31
                    ? 'sky'
                    : t < 13.84
                      ? 'above'
                      : t < 14.56
                        ? 'empty'
                        : 'deadpan'
  const [mood, mouth, gaze, gazeY] = faces[pose]
  return {
    mood,
    mouth,
    gaze: pose === 'above' && right ? 8 : gaze,
    gazeY,
    blink: pose === 'blink',
    lift: a.y - 502,
    sway: a.lean,
    lean: deg(a.lean / 310),
    head: deg(a.tilt),
    shoulderR: deg(mix(0.02, -1.14, a.arm)),
    elbowR: deg(mix(-0.12, -1.59 - a.lean * 0.011, a.arm) - 1.04 * Math.sin(Math.PI * a.arm)),
  }
}
const deg = (a: number) => (a * 180) / Math.PI
const round = (a: number) => Math.round(a * 1000) / 1000

// Convert the original directing curves once, when creating the editable project.
// Constant runs and straight segments need only their end points.
function track(l: Layer, s: Shot, fn: (t: number) => Partial<Values>, stride = 3) {
  const samples: { at: number; v: Partial<Values> }[] = []
  for (let at = 0; at < s.frames; at++) {
    const source = s.start + (at * s.span) / s.frames
    if (at && at !== s.frames - 1 && Math.floor(source) % stride !== 0) continue
    const v = fn(Math.floor(source + 1e-8) / FPS)
    for (const [k, n] of Object.entries(v))
      if (typeof n === 'number') Object.assign(v, { [k]: round(n) })
    samples.push({ at, v })
  }
  Object.assign(l, samples[0].v)
  const keys = new Map<number, Key>()
  for (const field of Object.keys(samples[0].v) as (keyof Values)[]) {
    if (samples.every((k) => k.v[field] === samples[0].v[field])) continue
    samples.forEach(({ at, v }, i) => {
      const prev = samples[i - 1]?.v[field],
        val = v[field],
        next = samples[i + 1]?.v[field]
      if (i > 0 && prev === val && (val === next || next === undefined || typeof val !== 'number'))
        return
      if (typeof val === 'number' && typeof prev === 'number' && typeof next === 'number') {
        const left = at - samples[i - 1].at,
          right = samples[i + 1].at - at
        if (Math.abs((val - prev) * right - (next - val) * left) < 0.0001) return
      }
      if (!keys.has(at)) keys.set(at, { at, ease: 'linear', v: {} })
      Object.assign(keys.get(at)!.v, { [field]: val })
    })
  }
  l.keys = [...keys.values()].sort((a, b) => a.at - b.at)
}

export function unfold(s: Shot, make: (id: string) => Layer) {
  const shot = shots.findLast((item) => Math.round(item.start * FPS) <= s.start) ?? shots[0]
  const end = shots[shots.indexOf(shot) + 1]?.start ?? frameCount / FPS
  function lens(t: number) {
    return shot.from.map((n, i) => mix(n, shot.to[i], ramp(t, shot.start, end)))
  }
  const [cx, cy, zoom] = lens(s.start / FPS),
    [endX, endY, endZoom] = lens((s.start + s.span) / FPS)
  Object.assign(s, { set: 'harbour', cx, cy, endX, endY, zoom, endZoom, foreground: true })
  const actors = ['spaGrant', 'spaJune'].map((id, i) => {
    const l = make(id)
    Object.assign(l, {
      x: i ? 415 : 125,
      y: 792,
      size: 404,
      motion: 'still',
      flip: !!i,
      compact: true,
      autoBlink: false,
      armFront: 'r',
    })
    track(l, s, (t) => actingPose(t, !!i))
    return l
  })
  const create = (id: string, x: number, y: number, size: number) =>
    Object.assign(make(id), { x, y, size })
  const post = create('post', 270, 643, 187)
  const carton = create('carton', 270, 580, 80)
  track(
    carton,
    s,
    (t) => ({ rotation: deg(0.092 * Math.sin((t - grab) * 40) * pulse(t, grab, 9.21, 9.57)) }),
    1,
  )
  const spark = create('spark', 279, 521, 38)
  track(
    spark,
    s,
    (t) => ({
      size: Math.max(
        0.01,
        38 * 0.96 * (pulse(t, 0.4, 1, 1.55) + pulse(t, 2.7, 2.95, 3.22) + pulse(t, 7, 7.3, 7.7)),
      ),
      rotation: deg((t - s.start / FPS) * 2) + (deg((s.start / FPS) * 2) % 180),
    }),
    2,
  )
  const shade = create('shade', 0, 710, 54)
  track(shade, s, (t) => ({
    x: mix(-170, 750, ramp(t, 7.53, 8.61)),
    opacity: 100 * pulse(t, 7.52, 8.14, 8.6),
  }))
  const gull = create('gull', 0, 0, 180)
  track(
    gull,
    s,
    (t) => {
      const b = flight(t)
      const perched = t >= 11.25
      return {
        x: perched ? 0 : b.x,
        y: perched ? 0 : b.y,
        rotation: deg(b.tilt),
        opacity: t >= 8.06 ? 100 : 0,
        follow: perched ? actors[0].id : '',
        anchor: 'head',
        fold: b.fold * 100,
        feet: 25 + 75 * ramp(t, 10.66, 11.23),
        blink: (t > 11.26 && t < 11.42) || (t > 12.64 && t < 13.14) || t > 15.13,
        speedLines: 100 * pulse(t, 8.35, 8.91, 9.44),
      }
    },
    1,
  )
  const fry = create('fry', 270, 528, 80)
  track(
    fry,
    s,
    (t) => {
      const b = flight(t)
      return {
        x: b.carried ? 0 : 270,
        y: b.carried ? 0 : 528,
        follow: b.carried ? gull.id : '',
        anchor: 'beak',
        opacity: b.fryVisible ? 100 : 0,
        stretch: (1 - b.gulp) * 100,
        rotation: b.carried
          ? deg(b.tilt - 0.64 * Math.sin((t - grab) * 6) * pulse(t, grab, 9.53, 11.8) - b.gulp * 1.7)
          : 0,
      }
    },
    1,
  )
  const heart = create('heart', 0, 0, 40)
  track(heart, s, (t) => ({
    follow: gull.id,
    anchor: 'center',
    x: 54 + 6 * Math.sin(t * 7),
    y: -58 - 45 * ramp(t, 14.4, 16),
    rotation: deg(0.2),
    size: Math.max(0.01, 40 * (ramp(t, 14.6, 14.92) + 0.24 * pulse(t, 14.87, 14.99, 15.2))),
  }))
  const layers = [...actors, post, fry, carton, spark, shade, gull, heart].filter((l) => {
    if (l.asset === 'spark' || l.asset === 'heart')
      return l.size > 1 || l.keys?.some((k) => (k.v.size ?? 0) > 1)
    return l.opacity !== 0 || l.keys?.some((k) => (k.v.opacity ?? 0) > 0)
  })
  // Parent switches are cuts between coordinate spaces, never interpolate through them.
  for (const l of layers) {
    let parent = l.follow ?? defaults.follow
    for (const k of l.keys ?? [])
      if (k.v.follow !== undefined && k.v.follow !== parent) {
        const previous = l.keys!.filter((p) => p.at < k.at).at(-1)
        if (previous) previous.ease = 'hold'
        parent = k.v.follow
      }
    if (!layers.some((o) => o.id === l.follow)) l.follow = ''
  }
  s.layers.unshift(...layers)
}
