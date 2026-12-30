import { describe, expect, it } from 'vitest'
import {
  FPS,
  acting,
  duration,
  flight,
  frameCount,
  framing,
  grab,
  landed,
  shots,
  swallow,
} from '../src/engine/director'

describe('Die letzte Pommes', () => {
  it('cuts at frame boundaries with a valid camera throughout', () => {
    expect(shots[0].start).toBe(0)
    shots.forEach(({ start }, index) => {
      expect(Number.isInteger(start * FPS)).toBe(true)
      expect(framing(start).index).toBe(index)
      expect(start).toBeLessThan(shots[index + 1]?.start ?? duration)
    })
    for (let i = 0; i < frameCount; i++) expect(framing(i / FPS).z).toBeGreaterThan(0)
  })
  it('aligns the moving beak with the stationary fry and swallows it once', () => {
    const b = flight(grab)
    expect(b.x + 68).toBeCloseTo(270)
    expect(b.y - 11).toBeCloseTo(528)
    expect(b.tilt).toBeCloseTo(0)
    expect(flight(grab - 1 / FPS).carried).toBe(false)
    expect(b.carried).toBe(true)
    expect(flight(swallow - 1 / FPS).fryVisible).toBe(true)
    expect(flight(swallow).fryVisible).toBe(false)
  })
  it('follows Grant’s head after landing, even when seeking backwards', () => {
    for (const t of [duration, 13.7, landed, 12, 14]) {
      const bird = flight(t),
        head = acting(t, false)
      expect(bird.x).toBeCloseTo(head.x)
      expect(bird.y + 151).toBeCloseTo(head.y)
    }
  })
})
