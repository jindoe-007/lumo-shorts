import { transferActing, animate, addKey, values, setValue } from '../src/engine/animation'
import { extras } from '../src/engine/pommes'
import { describe, it, expect } from 'vitest'
import {
  assets,
  fromScript,
  locate,
  sample,
  retime,
  validate,
  pilot,
  split,
  starts,
  duplicate,
  total,
  review,
} from '../src/engine/project'
const files = import.meta.glob('/public/library/*/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
}) as Record<string, string>

describe('editor', () => {
  it('migrates assets as self-contained graphics', () => {
    for (const a of assets.filter((a) => !extras.includes(a))) {
      const data = files['/public/library/' + a.type + '/' + a.id + '.svg']
      expect(data.startsWith('<svg')).toBe(true)
      expect(data).not.toMatch(/href="(?:https?:|file:|\/Users\/)/)
    }
    expect(['cast', 'sets', 'props'].map((t) => assets.filter((a) => a.type === t).length)).toEqual([
      10, 33, 52,
    ])
  })
  it('keeps pilot frames in order', () => {
    const p = pilot()
    expect(total(p)).toBe(480)
    const left = p.scenes[0]
    const b = split(left, 32)
    p.scenes.splice(1, 0, b)
    expect(total(p)).toBe(480)
    expect(b.start).toBe(32)
    expect(b.span).toBe(49)
    expect(locate(p, 32).index).toBe(1)
    for (let f = 0; f < 480; f++) {
      const { s, local } = locate(p, f)
      expect(s.start + local).toBe(f)
    }
    validate(p)
  })
  it('keeps pilot frames and eased camera motion when cutting a retimed shot', () => {
    const p = pilot(),
      s = p.scenes[0]
    retime(s, 133)
    const original = Array.from({ length: 133 }, (_, i) => sample(s, i))
    const b = split(s, 63)
    p.scenes.splice(1, 0, b)
    original.forEach((v, i) => {
      const result = i < 63 ? sample(s, i) : sample(b, i - 63)
      expect(result.pilotFrame).toBe(v.pilotFrame)
      for (const field of ['f', 't', 'u'] as const) expect(result[field]).toBeCloseTo(v[field], 11)
    })
    retime(b, 80)
    expect(sample(b, 0).u).toBe(original[63].u)
    expect(sample(b, 79).u).toBe(1)
    validate(p)
  })
  it('imports a local shot list and handles copies', () => {
    const p = fromScript(
      'Test',
      'Ankunft | Moin | park | Grant,June,coffeeMug | 1.5\nAbgang | | bedroom | June | 3',
    )
    expect(p.scenes[0].layers).toHaveLength(3)
    expect(starts(p)).toEqual([0, 45])
    expect(total(p)).toBe(135)
    p.scenes.push(duplicate(p.scenes[0]))
    validate(p)
    expect(p.scenes[2].layers[0].id).not.toBe(p.scenes[0].layers[0].id)
    p.scenes[0].layers[0].x = -200
    expect(review(p).length).toBeGreaterThan(0)
    p.scenes[0].set = '../../'
    expect(() => validate(p)).toThrow()
  })
})

describe('editable shot choreography', () => {
  it('exposes characters, scenery and objects without a baked clip', () => {
    const p = validate(pilot())
    expect(p.scenes).toHaveLength(9)
    for (const s of p.scenes) {
      expect(s.set).toBe('harbour')
      expect(s.layers.filter((l) => l.type === 'cast').map((l) => l.asset)).toEqual([
        'spaGrant',
        'spaJune',
      ])
      for (const l of s.layers) {
        for (const key of l.keys ?? [])
          if (key.v.follow) expect(s.layers.some((a) => a.id === key.v.follow)).toBe(true)
      }
    }
    const grip = p.scenes[1].layers[0]
    expect(values(grip, 24).shoulderR).toBeLessThan(-60)
    expect(values(grip, 21).elbowR).not.toEqual(values(grip, 22).elbowR)
    expect(values(p.scenes[0].layers[0], 30).blink).toBe(true)
    const next = p.scenes[5]
    const fry = next.layers.find((l) => l.asset === 'fry')!
    expect(values(fry, 17).x).toBe(270)
    expect(values(fry, 18).follow).toBe(next.layers.find((l) => l.asset === 'gull')!.id)
    expect(values(fry, 18).x).toBe(0)
    const landing = p.scenes[6]
    expect(values(landing.layers.find((l) => l.asset === 'gull')!, 51).follow).toBe(landing.layers[0].id)
  })
  it('relinks cross-layer attachments on copy, cut and retime', () => {
    const s = duplicate(pilot().scenes[5])
    retime(s, 65)
    const tail = split(s, 36)
    const fry = tail.layers.find((l) => l.asset === 'fry')!
    const gull = tail.layers.find((l) => l.asset === 'gull')!
    expect(values(fry, sample(tail, 0).f).follow).toBe(gull.id)
    expect(values(fry, sample(tail, 0).f).anchor).toBe('beak')
    expect(s.layers.some((l) => l.id === gull.id)).toBe(false)
    retime(tail, 90)
    expect(sample(tail, 89).f).toBeCloseTo(32)
  })
  it('interpolates numeric controls, steps faces and can hold a pose', () => {
    const p = fromScript('Test', 'Test | | harbour | Grant | 2')
    const l = p.scenes[0].layers[0]
    const a = addKey(l, 0, { shoulderR: 0, mood: 'neutral' })
    addKey(l, 30, { shoulderR: -90, mood: 'happy' })
    expect(values(l, 15).shoulderR).toBe(-45)
    expect(values(l, 15).mood).toBe('neutral')
    expect(values(l, 30).mood).toBe('happy')
    a.ease = 'hold'
    expect(values(l, 29).shoulderR).toBe(0)
    setValue(l, 0, 'shoulderR', 10, false)
    expect(values(l, 30).shoulderR).toBe(-80)
    l.motion = 'reach'
    expect(animate(l, 15, 0.4, 0.4).elbowR).toBeLessThan(-75)
    validate(p)
    l.keys![1].at = -1
    expect(() => validate(p)).toThrow()
  })
  it('upgrades a saved V2 pilot, retaining its extra objects', () => {
    const p = fromScript('Alt', 'Test | | park | coffeeMug | 2')
    Object.assign(p.scenes[0], { set: 'pilot', span: 60 })
    validate(p)
    expect(p.scenes[0].layers.at(-1)?.asset).toBe('coffeeMug')
    expect(p.scenes[0].set).toBe('harbour')
  })
})

it('applies the pilot gesture to a different character without moving it', () => {
  const source = pilot().scenes[1]
  const p = fromScript('Test', 'Greifen | | park | Stenz | 3')
  const shot = p.scenes[0],
    actor = shot.layers[0]
  addKey(actor, 42, { x: 307, mood: 'annoyed' })
  transferActing(source, source.layers[0], shot, actor)
  expect(actor.asset).toBe('stenz')
  expect(values(actor, 42).x).toBe(307)
  expect(values(actor, 45).shoulderR).toBeLessThan(-60)
  validate(p)
})
