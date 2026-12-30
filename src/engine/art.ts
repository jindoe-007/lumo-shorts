import { Container, Sprite, Texture } from 'pixi.js'
export type Paint = string | CanvasGradient
export type Ctx = CanvasRenderingContext2D
export const ink = '#292035'
export const tau = Math.PI * 2
export const group = (parent: Container, x = 0, y = 0) => {
  const obj = parent.addChild(new Container())
  obj.position.set(x, y)
  return obj
}
export function art(
  parent: Container,
  x: number,
  y: number,
  w: number,
  h: number,
  paint: (c: Ctx) => void,
  density = 3,
) {
  const canvas = document.createElement('canvas')
  canvas.width = Math.ceil(w * density)
  canvas.height = Math.ceil(h * density)
  const ctx = canvas.getContext('2d')!
  ctx.scale(density, density)
  ctx.translate(-x, -y)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.shadowColor = 'rgba(30,18,37,.21)'
  ctx.shadowOffsetY = 2 * density
  ctx.shadowBlur = 1.3 * density
  paint(ctx)
  const sprite = parent.addChild(new Sprite(Texture.from(canvas)))
  sprite.anchor.set(-x / w, -y / h)
  sprite.scale.set(1 / density)
  return sprite
}
export function path(c: Ctx, d: string, fill: Paint | null, stroke: Paint | null = ink, width = 3) {
  const p = new Path2D(d)
  if (fill) {
    c.fillStyle = fill
    c.fill(p)
  }
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke(p)
  }
}
export function oval(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: Paint,
  stroke: Paint | null = null,
  width = 3,
) {
  c.beginPath()
  c.ellipse(x, y, rx, ry, 0, 0, tau)
  c.fillStyle = fill
  c.fill()
  if (stroke) {
    c.strokeStyle = stroke
    c.lineWidth = width
    c.stroke()
  }
}
export function glow(c: Ctx, x: number, y: number, r: number, color: string) {
  const gradient = c.createRadialGradient(x, y, 0, x, y, r)
  gradient.addColorStop(0, color)
  gradient.addColorStop(1, color.slice(0, 7) + '00')
  oval(c, x, y, r, r, gradient)
}
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
