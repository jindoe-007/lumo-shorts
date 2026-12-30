import { Container, Matrix, Rectangle, Sprite, Texture } from 'pixi.js'
import type { Values } from './animation'
import type { Layer } from './project'

const split = '[data-joint],[data-expr],[data-pupil],[data-blink-overlay],[data-mouth-state]'
const ns = 'http://www.w3.org/2000/svg'
// Turn the V1 drawing into a hierarchy of independently movable cutouts. Adjacent
// static paths share one tile; splitting at every joint preserves the SVG draw order.
export async function buildRig(svg: SVGSVGElement, l: Layer) {
  const view = svg.querySelector<SVGGElement>('[data-view="' + l.view + '"]')!
  const original = svg.viewBox.baseVal
  const height = l.compact ? 404 : original.height
  const root = new Container()
  const links = new Map<string, Container>()
  const faces: ((v: Values) => void)[] = []
  const sheet = document.createElementNS(ns, 'svg')
  const definitions = document.createElementNS(ns, 'defs')
  for (const d of svg.querySelectorAll('defs'))
    definitions.append(...Array.from(d.cloneNode(true).childNodes))
  sheet.append(definitions)
  const tiles: { group: SVGGElement; parent: Container }[] = []
  function node(el: SVGGraphicsElement, parent: Container) {
    const part = parent.addChild(new Container())
    const m = el.transform.baseVal.consolidate()?.matrix
    if (m) part.setFromMatrix(new Matrix(m.a, m.b, m.c, m.d, m.e, m.f))
    const joint = el.getAttribute('data-joint')
    if (joint) links.set(joint, part)
    if (el.hasAttribute('data-pupil')) {
      if (l.compact) el.querySelector('circle')?.setAttribute('r', '3.25')
      const { x, y } = part
      faces.push((v) => part.position.set(x + v.gaze, y + v.gazeY))
    }
    if (el.hasAttribute('data-blink-overlay')) faces.push((v) => (part.visible = v.blink))
    for (const [attr, key] of [
      ['data-expr', 'mood'],
      ['data-mouth-state', 'mouth'],
    ] as const) {
      const names = el.getAttribute(attr)?.split(' ')
      if (!names) continue
      const available = [...el.parentElement!.children].flatMap(
        (c) => c.getAttribute(attr)?.split(' ') ?? [],
      )
      const fallback = el.getAttribute('opacity') === '1'
      faces.push((v) => (part.visible = available.includes(v[key]) ? names.includes(v[key]) : fallback))
    }
    let tile: SVGGElement | undefined
    function paint(item: Element) {
      if (!tile) {
        tile = document.createElementNS(ns, 'g')
        sheet.append(tile)
        tiles.push({ group: tile, parent: part.addChild(new Container()) })
      }
      tile.append(item.cloneNode(true))
    }
    if (el.tagName !== 'g') {
      const item = el.cloneNode(true) as Element
      item.removeAttribute('transform')
      paint(item)
      return
    }
    for (const child of el.children) {
      if (child.tagName === 'defs') continue
      if (child.matches(split) || child.querySelector(split)) {
        tile = undefined
        node(child as SVGGraphicsElement, part)
      } else paint(child)
    }
  }
  node(view, root)
  sheet.style.cssText = 'position:fixed;top:-10000px;pointer-events:none;opacity:0'
  document.body.append(sheet)
  const cells = tiles
    .map(({ group, parent }) => ({ group, parent, b: group.getBBox() }))
    .filter((t) => t.b.width && t.b.height)
  sheet.remove()
  sheet.removeAttribute('style')
  // Pack the pieces in a single high-resolution texture per costume and view.
  let x = 0,
    y = 0,
    row = 0,
    width = 0
  const area = cells.reduce((sum, { b }) => sum + (b.width + 15) * (b.height + 15), 0)
  const limit = Math.ceil(Math.sqrt(area) * 1.12)
  const density = Math.min(l.compact ? 4 : 3, Math.max(1, Math.floor(3100 / limit)))
  const rects = cells
    .sort((a, b) => b.b.height - a.b.height)
    .map(({ group, b }) => {
      const w = Math.ceil(b.width + 14),
        h = Math.ceil(b.height + 14)
      if (x + w > limit) {
        x = 0
        y += row
        row = 0
      }
      const left = b.x - 7,
        top = b.y - 7
      group.setAttribute('transform', 'translate(' + (x - left) + ' ' + (y - top) + ')')
      const frame = new Rectangle(x * density, y * density, w * density, h * density)
      x += w
      row = Math.max(row, h)
      width = Math.max(width, x)
      return { frame, left, top }
    })
  sheet.setAttribute('width', String(width * density))
  sheet.setAttribute('height', String((y + row) * density))
  sheet.setAttribute('viewBox', '0 0 ' + width + ' ' + (y + row))
  const img = new Image()
  const uri = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(sheet)], { type: 'image/svg+xml' }),
  )
  try {
    img.src = uri
    await img.decode()
  } finally {
    URL.revokeObjectURL(uri)
  }
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  c.getContext('2d')!.drawImage(img, 0, 0)
  const atlas = Texture.from(c)
  cells.forEach(({ parent }, i) => {
    const { frame, left, top } = rects[i]
    const piece = parent.addChild(new Sprite(new Texture({ source: atlas.source, frame })))
    piece.position.set(left, top)
    piece.scale.set(1 / density)
  })
  const joint = (name: string) => {
    const value = links.get(name)
    if (!value) throw Error(l.asset + ' · Gelenk fehlt · ' + name)
    return value
  }
  const body = joint('body'),
    head = joint('head'),
    torso = joint('torso')
  const compact = l.compact
  const hip = -body.parent!.y
  const neck = head.parent!.y
  const pivot = compact ? 78 : 60
  head.pivot.y = -pivot
  if (compact) {
    body.parent!.y = -83
    for (const side of ['l', 'r']) {
      const leg = joint('hip-' + side).parent!
      leg.scale.set(1.13, 0.46)
      leg.x *= 1.13
      joint('ankle-' + side).scale.y = 1.86
    }
    head.scale.set(1.21)
  }
  const rotations = {
    'arm-l': 'shoulderL',
    'arm-r': 'shoulderR',
    'elbow-l': 'elbowL',
    'elbow-r': 'elbowR',
    'hand-l': 'handL',
    'hand-r': 'handR',
    'hip-l': 'hipL',
    'hip-r': 'hipR',
    'knee-l': 'kneeL',
    'knee-r': 'kneeR',
    'ankle-l': 'ankleL',
    'ankle-r': 'ankleR',
  } as const
  function update(v: Values) {
    faces.forEach((fn) => fn(v))
    for (const [id, key] of Object.entries(rotations)) joint(id).angle = v[key]
    torso.angle = v.lean
    torso.y = v.lift * 0.53
    head.angle = v.head
    head.x = v.sway
    head.y = (compact ? -207 - neck : -pivot) + v.lift * 0.47
    if (links.has('hair-tail')) links.get('hair-tail')!.angle = v.head * 0.6
  }
  function anchor(name: string) {
    const j = joint(name)
    return j.toGlobal({ x: 0, y: name === 'head' ? -(compact ? 203 : Math.min(hip, 180)) : 0 })
  }
  function foreground(stage: Container, side: string) {
    const arm = joint('arm-' + side).parent!
    const parent = arm.parent!,
      idx = parent.getChildIndex(arm)
    const matrix = arm.getGlobalTransform()
    matrix.prepend(stage.getGlobalTransform().invert())
    const layer = stage.addChild(new Container())
    layer.setFromMatrix(matrix)
    layer.alpha = root.alpha
    const x = arm.x,
      y = arm.y
    layer.addChild(arm)
    arm.position.set(0)
    return () => {
      parent.addChildAt(arm, idx)
      arm.position.set(x, y)
      layer.destroy()
    }
  }
  return {
    textureSize: Math.max(c.width, c.height),
    root,
    height,
    update,
    anchor,
    foreground,
    dispose() {
      root.destroy({ children: true })
      atlas.destroy(true)
    },
  }
}
