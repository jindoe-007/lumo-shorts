import { Container, Sprite, Texture } from 'pixi.js'
import { makeScene } from './scene'
import { FPS, grab } from './director'
import { extras } from './pommes'
import { artwork } from './snack'
import { buildRig } from './rig'
import { animate } from './animation'
import {
  clamp,
  find,
  locate,
  sample,
  url,
  type Layer,
  type Shot,
  type Episode,
  type Entry,
} from './project'

const files = new Map<string, Promise<string>>()
async function source(e: Entry) {
  const path = url(e)
  if (!files.has(path))
    files.set(
      path,
      fetch(path).then((r) => {
        if (!r.ok) throw Error('Fehlende Datei ' + e.name)
        return r.text()
      }),
    )
  const doc = new DOMParser().parseFromString(await files.get(path)!, 'image/svg+xml')
  if (doc.documentElement.tagName !== 'svg') throw Error('Ungültige Grafik ' + e.name)
  return doc.documentElement as unknown as SVGSVGElement
}
export async function palette(l: Layer) {
  if (extras.some((e) => e.id === l.asset)) return [] as string[]
  const svg = await source(find(l.type, l.asset)!)
  const colors = new Map<string, number>()
  svg.querySelectorAll('[fill]').forEach((n) => {
    const color = n.getAttribute('fill')!
    if (/^#[0-9a-f]{6}$/i.test(color)) colors.set(color, (colors.get(color) ?? 0) + 1)
  })
  return [...colors.keys()].sort((a, b) => colors.get(b)! - colors.get(a)!)
}
function recolor(svg: SVGSVGElement, l: Layer) {
  for (const n of svg.querySelectorAll('[fill]')) {
    const color = l.colors[n.getAttribute('fill')!]
    if (color && typeof color === 'string') n.setAttribute('fill', color)
  }
}
async function bake(e: Entry, l?: Layer, front = false) {
  const svg = await source(e)
  if (l) recolor(svg, l)
  const top = svg.querySelector('[data-front]')
  if (front && top) {
    // Keep definitions shared by the foreground and background.
    const defs = [...svg.querySelectorAll('defs')].map((d) => d.cloneNode(true))
    svg.replaceChildren(...defs, top)
  } else top?.remove()
  const box = svg.viewBox.baseVal
  const pad = l?.type === 'cast' ? Math.ceil(box.height * 0.38) : 0
  const width = box.width + 2 * pad,
    height = box.height + 2 * pad
  const x = box.x - pad,
    y = box.y - pad
  const scale = e.type === 'sets' ? 1 : Math.min(8, 880 / box.height)
  const sw = Math.ceil(width * scale),
    sh = Math.ceil(height * scale)
  svg.setAttribute('viewBox', [x, y, width, height].join(' '))
  svg.setAttribute('width', String(sw))
  svg.setAttribute('height', String(sh))
  const img = new Image()
  const uri = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' }),
  )
  try {
    img.src = uri
    await img.decode()
  } finally {
    URL.revokeObjectURL(uri)
  }
  const c = document.createElement('canvas')
  c.width = sw
  c.height = sh
  const ctx = c.getContext('2d')!
  if (l) {
    ctx.shadowOffsetY = 4
    ctx.shadowBlur = 4
    ctx.shadowColor = '#160b2038'
  }
  ctx.drawImage(img, 0, 0)
  return {
    tex: Texture.from(c),
    width,
    height,
    base: height - 2 * pad,
    x,
    y,
    ratio: (width - 2 * pad) / (height - 2 * pad),
  }
}
type Graphic = Awaited<ReturnType<typeof bake>>
function subtitle(text: string) {
  const c = document.createElement('canvas')
  c.width = 1080
  c.height = 600
  const ctx = c.getContext('2d')!
  ctx.font = 'bold 54px Arial, sans-serif'
  ctx.textAlign = 'center'
  const lines: string[] = []
  let line = ''
  for (const char of text) {
    if (ctx.measureText(line + char).width > 932 || char === '\n') {
      const space = char === '\n' ? -1 : line.lastIndexOf(' ')
      lines.push(space > 0 ? line.slice(0, space) : line)
      line = space > 0 ? line.slice(space + 1) : ''
    }
    if (char !== '\n') line += char
  }
  lines.push(line)
  lines.forEach((s, i) => {
    const w = ctx.measureText(s).width + 44,
      y = 600 - (lines.length - i) * 78
    ctx.fillStyle = '#11111ce8'
    ctx.beginPath()
    ctx.roundRect(540 - w / 2, y, w, 75, 14)
    ctx.fill()
    ctx.fillStyle = 'white'
    ctx.fillText(s, 540, y + 56)
  })
  return Texture.from(c)
}
export function camera(s: Shot, t: number) {
  const z = s.zoom + (s.endZoom - s.zoom) * t
  const cx = s.cx + ((s.endX ?? s.cx) - s.cx) * t,
    cy = s.cy + ((s.endY ?? s.cy) - s.cy) * t
  const limit = (v: number, n: number) => (s.set === 'harbour' ? v : clamp(v, n * (1 - z), 0))
  const scale = s.set === 'harbour' ? z : Math.max(z, 1)
  return { z: scale, x: limit(270 - cx * scale, 540), y: limit(480 - cy * scale, 960), cx, cy }
}
export type Hit = { id: string; x: number; y: number; w: number; h: number; z: number }
export async function engine(canvas: HTMLCanvasElement) {
  const { world, bay, port, grain, app } = await makeScene(canvas)
  const cache = new Map<string, Promise<Graphic>>()
  const rigs = new Map<string, Promise<Awaited<ReturnType<typeof buildRig>>>>()
  const drawings = new Map<string, ReturnType<typeof artwork>>()
  const stage = new Container()
  const pool: Sprite[] = []
  const contact = document.createElement('canvas')
  contact.width = 320
  contact.height = 48
  const brush = contact.getContext('2d')!
  brush.fillStyle = '#1f10273a'
  brush.beginPath()
  brush.ellipse(160, 24, 158, 22, 0, 0, Math.PI * 2)
  brush.fill()
  const shadow = Texture.from(contact)
  const cap = app.stage.addChild(new Sprite())
  let caption = '',
    version = 0
  const hits: Hit[] = []
  async function draw(p: Episode, frame: number) {
    const token = ++version
    const { s, local } = locate(p, frame)
    const cutout = s.pacing === 'cutout'
    const { f, t, u, pilotFrame } = sample(s, cutout ? local - local % 3 : local)
    const time = s.span ? pilotFrame : f
    const set = find('sets', s.set)!
    const counts = new Map<string, number>(),
      active = new Set<string>()
    function unique(id: string) {
      const n = counts.get(id) ?? 0
      counts.set(id, n + 1)
      const key = id + ':' + n
      active.add(key)
      return key
    }
    function graphic(e: Entry, l?: Layer, front = false) {
      const key = JSON.stringify([e.id, e.type, front, l?.colors])
      active.add(key)
      if (!cache.has(key)) cache.set(key, bake(e, l, front))
      return cache.get(key)!
    }
    const harbour = set.id === 'harbour'
    const background = harbour ? undefined : graphic(set)
    const foreground = set.front && s.foreground ? graphic(set, undefined, true) : undefined
    const prepared = s.layers.map(async (l) => {
      const v = animate(s.pacing ? {
        ...l,
        cadence: cutout ? 10 : 30,
        motion: cutout && l.motion === 'idle' ? 'still' : l.motion,
        keys: l.keys?.map(key => ({...key, ease: cutout ? 'hold' : 'smooth'}))
      } : l, f, t, u)
      const e = find(l.type, l.asset)!
      if (l.type === 'cast') {
        const key = unique(JSON.stringify([l.asset, v.view, l.colors, !!l.compact]))
        if (!rigs.has(key))
          rigs.set(
            key,
            source(e).then((svg) => {
              recolor(svg, l)
              return buildRig(svg, { ...l, view: v.view })
            }),
          )
        return { l, v, rig: await rigs.get(key)! }
      }
      if (extras.includes(e)) {
        const key = unique(e.id)
        if (!drawings.has(key)) drawings.set(key, artwork(e.id))
        return { l, v, art: drawings.get(key)! }
      }
      return { l, v, graphic: await graphic(e, l) }
    })
    const [items, bg, fg] = await Promise.all([Promise.all(prepared), background, foreground])
    if (token !== version) return false
    const cam = camera(s, cutout ? 0 : u)
    world.visible = !harbour
    bay.visible = harbour
    if (harbour) {
      grain.visible = s.grain !== false
      port.update(time / FPS, { x: cam.cx, y: cam.cy, z: cam.z }, s)
    } else {
      world.position.set(cam.x, cam.y)
      world.scale.set(cam.z)
    }
    const parent = harbour ? port.stage : world
    if (stage.parent !== parent) parent.addChild(stage)
    stage.removeChildren()
    let slot = 0
    function sprite(tex: Texture) {
      const spr = (pool[slot] ??= new Sprite())
      slot++
      spr.texture = tex
      spr.alpha = 1
      spr.visible = true
      spr.anchor.set(0)
      spr.position.set(0)
      spr.rotation = 0
      spr.scale.set(1)
      return spr
    }
    function backdrop(g: Graphic) {
      const spr = stage.addChild(sprite(g.tex))
      spr.width = 540
      spr.height = 960
    }
    if (bg) backdrop(bg)
    hits.length = 0
    // Resolve attachments in stage space, independently of layer order or camera.
    const roots = new Map<string, Container>()
    const visiting = new Set<string>()
    function place(item: (typeof items)[number]): Container {
      const { l, v, art, rig, graphic } = item
      const root = rig?.root ?? art?.root ?? sprite(graphic!.tex)
      visiting.add(l.id)
      let x = v.x,
        y = v.y
      const target = items.find((a) => a.l.id === v.follow)
      if (target && !visiting.has(target.l.id)) {
        const obj = roots.get(target.l.id) ?? place(target)
        const pos =
          target.rig && ['head', 'hand-l', 'hand-r'].includes(v.anchor)
            ? target.rig.anchor(v.anchor)
            : obj.toGlobal(v.anchor === 'beak' ? { x: 68, y: -11 } : { x: 0, y: 0 })
        const offset = stage.toLocal(pos)
        x += offset.x
        y += offset.y
      }
      visiting.delete(l.id)
      if (art) art.update(v, time / FPS - grab)
      if (rig) rig.update(v)
      if (graphic) (root as Sprite).anchor.set(0.5)
      const scale = Math.max(v.size, 0) / (rig?.height ?? art?.height ?? graphic!.tex.height)
      root.position.set(x, y)
      root.scale.set(v.flip ? -scale : scale, (scale * Math.max(0, v.stretch)) / 100)
      root.angle = v.rotation
      root.alpha = clamp(v.opacity / 100, 0, 1)
      roots.set(l.id, root)
      stage.addChild(root)
      return root
    }
    for (const item of items) if (!roots.has(item.l.id)) place(item)
    // Place only free props behind attached items when a foreground is enabled.
    const ordered = fg ? [...items.filter((i) => i.rig), ...items.filter((i) => !i.rig)] : items
    let frontDrawn = false
    for (const item of ordered) {
      const { l, v, art, rig, graphic } = item
      const obj = roots.get(l.id)!
      if (!rig && fg && !frontDrawn) {
        backdrop(fg)
        frontDrawn = true
      }
      const foot =
        obj.y + (rig ? (l.motion === 'jump' ? Math.sin(t * Math.PI) * 100 : 0) : v.size * 0.42)
      if (!art && Math.abs(foot - set.floor) < 62 && v.opacity > 0) {
        const shade = stage.addChild(sprite(shadow))
        shade.anchor.set(0.5)
        shade.position.set(obj.x, foot - 2)
        const width = v.size * (l.compact ? 0.4 : rig ? 0.33 : 1.28)
        shade.scale.set(width / contact.width, (width * 0.125) / contact.height)
        shade.alpha = obj.alpha
      }
      stage.addChild(obj)
      if (v.opacity < 1 || v.size < 1 || v.stretch < 1) continue
      const scale = v.size / (art?.height ?? 1)
      const width = rig ? v.size * 0.46 : art ? art.width * scale : v.size * graphic!.ratio
      const offset = rig ? -v.size / 2 : (art?.offset ?? 0) * scale
      hits.push({
        id: l.id,
        x: obj.x * cam.z + cam.x,
        y: (obj.y + offset) * cam.z + cam.y,
        w: width * cam.z,
        h: v.size * cam.z,
        z: cam.z,
      })
    }
    if (fg && !frontDrawn) backdrop(fg)
    const resetArms: (() => void)[] = []
    for (const { l, rig } of items)
      if (rig) {
        for (const side of ['l', 'r'])
          if (l.armFront === side || l.armFront === 'both') resetArms.push(rig.foreground(stage, side))
      }
    for (const { v, l } of items) if (v.follow && l.asset === 'fry') stage.addChild(roots.get(l.id)!)
    if (caption !== s.caption) {
      if (caption) cap.texture.destroy(true)
      caption = s.caption
      if (caption) cap.texture = subtitle(caption)
    }
    cap.visible = !!caption
    cap.position.set(0, 574)
    cap.scale.set(0.5)
    try {
      app.render()
    } finally {
      for (const restore of resetArms.reverse()) restore()
    }
    for (const [key, g] of cache)
      if (cache.size > 15 && !active.has(key)) {
        cache.delete(key)
        g.then((v) => v.tex.destroy(true))
      }
    for (const [key, rig] of rigs)
      if (rigs.size > 6 && !active.has(key)) {
        rigs.delete(key)
        rig.then((v) => v.dispose())
      }
    return true
  }
  return { draw, hits }
}
