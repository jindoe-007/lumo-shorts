export const FPS = 30
export const duration = 16
export const frameCount = duration * FPS
export const clamp = (x: number) => Math.min(1, Math.max(0, x))
export const mix = (a: number, b: number, p: number) => a + (b - a) * p
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2)
export const ramp = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)))
export const pulse = (t: number, a: number, b: number, c: number) => ramp(t, a, b) - ramp(t, b, c)
export const grab = 9.1
export const landed = 11.25
export const swallow = 12.85
type Lens = [number, number, number] // camera center in stage units, magnification
type Shot = { start: number; name: string; action: string; from: Lens; to: Lens }
export const shots: Shot[] = [
  {
    start: 0,
    name: 'Feierabend',
    action: 'Zwei Freunde am Hafen. Eine letzte Pommes.',
    from: [243, 445, 0.93],
    to: [270, 501, 1.14],
  },
  {
    start: 2.7,
    name: 'Die letzte Pommes',
    action: 'Zwei Hände greifen gleichzeitig zu.',
    from: [270, 578, 2.1],
    to: [270, 555, 2.55],
  },
  {
    start: 4.3,
    name: 'Grant',
    action: 'Grant wirft June einen prüfenden Blick zu.',
    from: [144, 498, 2.28],
    to: [155, 496, 2.61],
  },
  {
    start: 5.5,
    name: 'June',
    action: 'June grinst zurück.',
    from: [394, 498, 2.28],
    to: [382, 496, 2.61],
  },
  {
    start: 6.7,
    name: 'Das Duell',
    action: 'Beide setzen an. Ein Schatten zieht vorbei.',
    from: [270, 520, 1.06],
    to: [270, 526, 1.23],
  },
  {
    start: 8.5,
    name: 'Sturzflug',
    action: 'Ein dritter Gast schnappt sich die Pommes.',
    from: [270, 482, 1.75],
    to: [286, 465, 1.89],
  },
  {
    start: 9.6,
    name: 'Landeanflug',
    action: 'Die Möwe dreht ab und landet auf Grants Kopf.',
    from: [293, 396, 0.95],
    to: [230, 390, 1.04],
  },
  {
    start: 11.4,
    name: 'Guten Appetit',
    action: 'Die Möwe schluckt die Beute in einem Stück.',
    from: [153, 379, 2.03],
    to: [154, 366, 2.37],
  },
  {
    start: 13.6,
    name: 'Geteiltes Leid',
    action: 'Ein Blick in die leere Tüte. Ein Blick ins Publikum.',
    from: [270, 466, 1.13],
    to: [270, 457, 1],
  },
]
export function framing(t: number) {
  const index = Math.max(
    0,
    shots.findLastIndex((s) => t >= s.start),
  )
  const { start, from, to } = shots[index]
  const end = shots[index + 1]?.start ?? duration
  const p = ramp(t, start, end)
  const [x, y, z] = from.map((a, i) => mix(a, to[i], p))
  return { x, y, z, index }
}

export function acting(t: number, right: boolean) {
  // Held cels at ten poses per second. Camera and flying props stay at 30 fps.
  t = Math.floor(t * 10 + 1e-6) / 10
  const reach = right ? t - 0.06 : t
  const duel = ramp(t, 3.98, 4.35) - ramp(t, 8.48, 8.68)
  const jolt = pulse(t, 9.08, 9.39, 10.36)
  const bounce = pulse(t, landed - 0.05, landed + 0.1, landed + 0.42)
  const lean = 6 * duel + 7 * pulse(t, 7.36, 8.29, 8.7) - 10 * jolt + 5 * pulse(t, 13.58, 14.18, 14.8)
  const x = right ? 415 - lean : 125 + lean
  const y = 502 + 3 * duel - 10 * jolt + (!right ? bounce * 12 : 0)
  const arm = pulse(reach, 2.77, 3.58, 4.19) + pulse(reach, 7.61, 8.38, 9.06)
  const up = ramp(t, 9.21, 9.67) - ramp(t, 13.75, 14.02)
  const blink = [right ? 1.7 : 1, 3.8, right ? 5.9 : 4.7, 7.4, 9.2, 11.3, 13.8, 14.5].reduce(
    (b, at) => Math.max(b, pulse(t, at - 0.075, at, at + 0.09)),
    0,
  )
  return { x, y, arm, lean, blink, tilt: 0.055 * duel - 0.065 * up + 0.15 * jolt }
}

// A continuous curved flight. At contact the tip of the beak is exactly (270, 528).
export function flight(t: number) {
  const u = clamp((t - 8.06) / (grab - 8.06))
  const v = clamp((t - grab) / (landed - grab))
  const perch = acting(t, false)
  const x = t < grab ? mix(-132, 202, u) : mix(202, perch.x, v) + 226 * Math.sin(Math.PI * v) * (1 - v)
  const y =
    t < grab
      ? 539 - 463 * (1 - u) ** 1.65
      : mix(539, perch.y - 151, v) - 179 * Math.sin(Math.PI * v) - 9 * pulse(t, 12.61, 12.8, 13.03)
  const fold = ramp(t, 11.17, 11.62)
  const gulp = ramp(t, 12.52, swallow)
  return {
    x,
    y,
    fold,
    gulp,
    flap: Math.cos((t - grab) * 15),
    tilt: 0.72 * (1 - u) - 0.52 * Math.sin(2 * Math.PI * v) - 0.42 * pulse(t, 12.45, 12.73, 13.08),
    carried: t >= grab,
    fryVisible: t < swallow,
  }
}
