import type { Layer, Shot } from './project'
import { FPS } from './director'

export const defaults = {
  head: 0,
  lean: 0,
  sway: 0,
  lift: 0,
  shoulderL: 0,
  shoulderR: 0,
  elbowL: 0,
  elbowR: 0,
  handL: 0,
  handR: 0,
  hipL: 0,
  hipR: 0,
  kneeL: 0,
  kneeR: 0,
  ankleL: 0,
  ankleR: 0,
  gazeY: 0,
  blink: false,
  opacity: 100,
  stretch: 100,
  fold: 0,
  feet: 100,
  speedLines: 0,
  follow: '',
  anchor: 'hand-r',
}
export type Controls = Partial<typeof defaults>
export type Values = typeof defaults &
  Pick<Layer, 'x' | 'y' | 'size' | 'rotation' | 'mood' | 'mouth' | 'gaze' | 'view' | 'pose' | 'flip'>
export type Key = { at: number; ease: 'linear' | 'smooth' | 'hold'; v: Partial<Values> }
export const properties = [
  'x',
  'y',
  'size',
  'rotation',
  'mood',
  'mouth',
  'gaze',
  'view',
  'pose',
  'flip',
  ...Object.keys(defaults),
] as (keyof Values)[]
export function keyAt(obj: Layer, at: number) {
  return obj.keys?.find((k) => Math.abs(k.at - at) < 0.00001)
}
export function addKey(obj: Layer, at: number, values: Partial<Values>) {
  const keys = (obj.keys ??= [])
  let k = keyAt(obj, at)
  if (!k) {
    k = { at, ease: 'smooth', v: {} }
    keys.push(k)
    keys.sort((a, b) => a.at - b.at)
  }
  Object.assign(k.v, values)
  return k
}
export function timeAt(s: Shot, frame: number) {
  return (s.range?.[0] ?? 0) + frame * (s.range?.[2] ?? 1)
}
export function localAt(s: Shot, at: number) {
  return Math.round((at - (s.range?.[0] ?? 0)) / (s.range?.[2] || 1))
}
// Only properties explicitly written on the track participate in interpolation.
export function values(l: Layer, f: number): Values {
  const result = { ...defaults, ...l }
  const previous: Record<string, Key> = {}
  const next: Record<string, Key> = {}
  for (const k of l.keys ?? [])
    for (const field of Object.keys(k.v)) {
      if (k.at <= f + 1e-6) previous[field] = k
      else next[field] ??= k
    }
  for (const field of properties) {
    const a = previous[field],
      b = next[field]
    if (!a && !b) continue
    const start = a?.v[field] ?? result[field],
      end = b?.v[field]
    let value = start
    if (b && typeof start === 'number' && typeof end === 'number' && a?.ease !== 'hold') {
      const p = (f - (a?.at ?? 0)) / (b.at - (a?.at ?? 0))
      const t = a?.ease === 'linear' ? p : p * p * (3 - 2 * p)
      value = start + (end - start) * t
    }
    Object.assign(result, { [field]: value })
  }
  return result
}
export function snapshotPose(l: Layer, f: number) {
  const current = values(l, f)
  return Object.fromEntries(properties.map((k) => [k, current[k]])) as Values
}
export function setValue(
  l: Layer,
  at: number,
  field: keyof Values,
  value: number | string | boolean,
  record: boolean,
) {
  if (record) {
    addKey(l, at, { [field]: value })
    return
  }
  const current = values(l, at)[field]
  const relative = typeof current === 'number' && typeof value === 'number'
  const change = (old: unknown) => {
    if (!relative || typeof old !== 'number') return value
    const shifted = old + value - current
    const ranges: Partial<Record<keyof Values, [number, number]>> = {
      gaze: [-12, 12],
      gazeY: [-12, 12],
      size: [0, 1100],
      x: [-540, 1080],
      y: [-960, 1920],
      rotation: [-360, 360],
      opacity: [0, 100],
      stretch: [0, 300],
    }
    const [min, max] = ranges[field] ?? [-5000, 5000]
    return Math.max(min, Math.min(max, shifted))
  }
  for (const key of l.keys ?? [])
    if (field in key.v) Object.assign(key.v, { [field]: change(key.v[field]) })
  Object.assign(l, { [field]: change(l[field] ?? defaults[field as keyof Controls]) })
}
export function animate(l: Layer, f: number, t: number, u: number) {
  const v = values(l, f)
  const seconds = (l.cadence === 10 ? Math.floor(f / 3) * 3 : f) / FPS
  const cycle = seconds * 2 * Math.PI
  const step = Math.sin(cycle * 1.6)
  const swing = Math.sin(t * Math.PI)
  const reach = Math.sin(Math.PI * Math.min(1, t * 1.2)) ** 2
  v.x += u * l.dx
  v.y += u * l.dy
  if (l.motion === 'pop') v.size *= Math.min(t * 5, 1)
  if (l.motion === 'shake') v.x += Math.sin(seconds * 42) * 7
  if (l.motion === 'turn') v.rotation += u * 360
  if (l.motion === 'jump') {
    v.y -= swing * 100
    v.shoulderL += swing * 95
    v.shoulderR -= swing * 95
    v.kneeL += swing * 22
    v.kneeR -= swing * 22
  }
  if (l.type === 'cast') {
    if (l.autoBlink !== false) {
      const shift = [...l.asset].reduce((n, c) => n + c.charCodeAt(0), 0) % 53
      v.blink ||= (Math.floor(f) + shift + 32) % 107 < 3
    }
    if (l.pose === 'point' && l.motion !== 'wave') v.shoulderR -= 84
    if (l.pose === 'both' || l.pose === 'shrug') {
      const angle = l.pose === 'both' ? 136 : 40
      v.shoulderL += angle
      v.shoulderR -= angle
      if (l.pose === 'shrug') {
        v.elbowL += 74
        v.elbowR -= 74
      }
    }
    switch (l.motion) {
      case 'walk':
        v.hipL += step * 19
        v.hipR -= step * 19
        v.kneeL += Math.max(0, Math.cos(cycle * 1.6)) * 25
        v.kneeR += Math.max(0, -Math.cos(cycle * 1.6)) * 25
        v.shoulderL -= step * 21
        v.shoulderR += step * 21
        v.y -= Math.abs(step) * 6
        v.head += step * 3
        break
      case 'wave':
        v.shoulderR -= 108
        v.elbowR += -58 + 32 * step
        v.handR += 12 * Math.sin(cycle * 1.6 + 0.6)
        v.head += step * 3
        break
      case 'nod':
        v.head += step * 10
        v.lift += 4 * step
        break
      case 'idle':
        v.lift += 3 * Math.sin(cycle * 0.47)
        v.head += 2.5 * Math.sin(cycle * 0.42)
        v.elbowR -= 3 * Math.sin(cycle * 0.47)
        break
      case 'reach':
      case 'reachLeft': {
        const sign = l.motion === 'reach' ? 1 : -1
        v.sway += sign * 13 * reach
        v.lean += sign * 4 * reach
        v.head += sign * 5 * reach
        v[sign === 1 ? 'shoulderR' : 'shoulderL'] -= sign * 65 * reach
        v[sign === 1 ? 'elbowR' : 'elbowL'] -= sign * (85 * reach + 58 * Math.sin(Math.PI * reach))
        break
      }
      case 'recoil': {
        const shock = Math.sin(Math.PI * Math.min(1, t * 2)) ** 2
        v.sway -= 14 * shock
        v.lift -= 11 * shock
        v.head -= 13 * shock
        v.elbowL += 60 * shock
        v.elbowR -= 60 * shock
        break
      }
    }
  }
  return v
}

// Retarget only acting channels. Blocking, appearance, scale and attachment
// tracks belong to the receiving shot and remain untouched.
export function transferActing(source: Shot, from: Layer, shot: Shot, to: Layer) {
  const actingFields: (keyof Values)[] = [
    'mood',
    'mouth',
    'gaze',
    'gazeY',
    'blink',
    'pose',
    'head',
    'lean',
    'sway',
    'lift',
    'shoulderL',
    'shoulderR',
    'elbowL',
    'elbowR',
    'handL',
    'handR',
    'hipL',
    'hipR',
    'kneeL',
    'kneeR',
    'ankleL',
    'ankleR',
  ]
  for (const k of to.keys ?? []) for (const field of actingFields) delete k.v[field]
  to.keys = to.keys?.filter((k) => Object.keys(k.v).length > 0) ?? []
  const base = values(from, 0)
  for (const field of actingFields) Object.assign(to, { [field]: base[field] })
  to.motion = from.motion
  to.autoBlink = from.autoBlink
  to.armFront = from.armFront
  for (const key of from.keys ?? []) {
    const local = Math.round((key.at * (shot.frames - 1)) / Math.max(1, source.frames - 1))
    const at = timeAt(shot, local)
    const v = Object.fromEntries(
      actingFields.filter((field) => field in key.v).map((field) => [field, key.v[field]]),
    )
    if (Object.keys(v).length) {
      const existing = keyAt(to, at)
      const k = addKey(to, at, v)
      if (!existing) k.ease = key.ease
    }
  }
}
