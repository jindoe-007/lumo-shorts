/// <reference types="vite/client" />
import { Container } from 'pixi.js'
import { art, group, oval } from './art'
import { acting, mix } from './director'
import grant from './rigs/spaGrant.svg?raw'
import june from './rigs/spaJune.svg?raw'

// Front views exported by scripts/import-rigs.mjs. Keep the SVG joints intact
// and bake only the individual paper pieces used by this episode.
type Box = [number, number, number, number]
async function piece(parent: Container, node: Element, box: Box) {
  const [x, y, w, h] = box
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w * 5 +
    '" height="' +
    h * 5 +
    '" viewBox="' +
    box.join(' ') +
    '">' +
    node.outerHTML +
    '</svg>'
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  await img.decode()
  return art(
    parent,
    x,
    y,
    w,
    h,
    (c) => {
      c.shadowColor = 'rgba(25,19,29,.23)'
      c.shadowOffsetY = 12
      c.shadowOffsetX = 4
      c.shadowBlur = 6
      c.drawImage(img, x, y, w, h)
    },
    5,
  )
}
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
type Face = keyof typeof faces
function expression(head: Element, name: Face, right: boolean) {
  const copy = head.cloneNode(true) as Element
  const [expr, mouth, dx, dy] = faces[name]
  for (const [attr, value] of [
    ['data-expr', expr],
    ['data-mouth-state', mouth],
  ]) {
    for (const node of copy.querySelectorAll('[' + attr + ']')) {
      if (node.getAttribute(attr)?.split(' ').includes(value)) node.setAttribute('opacity', '1')
      else node.remove()
    }
  }
  for (const node of copy.querySelectorAll('[data-blink-overlay]'))
    node.setAttribute('opacity', name === 'blink' ? '1' : '0')
  for (const node of copy.querySelectorAll('[data-pupil]')) {
    node.querySelector('circle')?.setAttribute('r', '3.25')
    node.setAttribute('transform', 'translate(' + (name === 'above' && right ? 8 : dx) + ' ' + dy + ')')
  }
  return copy
}
function mood(t: number, right: boolean, blink: number): Face {
  if (blink > 0.32) return 'blink'
  if (t < 3.72) return 'hungry'
  if (t < 4.64) return 'rival'
  if (t < 6.78) return right && t > 5.85 ? 'smug' : 'challenge'
  if (t < 7.24) return 'rival'
  if (t < 8.76) return 'focus'
  if (t < 9.43) return 'shock'
  if (t < 11.31) return 'sky'
  if (t < 13.84) return 'above'
  return t < 14.56 ? 'empty' : 'deadpan'
}

export async function person(parent: Container, hands: Container, right: boolean) {
  const rig = new DOMParser().parseFromString(right ? june : grant, 'image/svg+xml')
  function detach(name: string) {
    const node = rig.querySelector('[data-joint="' + name + '"]')
    if (!node) throw Error('V1 rig is missing ' + name)
    node.remove()
    return node
  }
  const head = detach('head')
  const elbow = detach('elbow-r')
  const arm = detach('arm-r')
  const torso = detach('torso')
  const legs = detach('body')
  const base = group(parent, right ? 415 : 125, 0)
  base.scale.x = right ? -1 : 1
  art(base, -90, 770, 180, 40, (c) => oval(c, 0, 792, 81, 12, '#34243157'))
  const hips = group(base, 0, 709)
  // Shorter cutout legs; retain the V1 shoes at their natural height.
  for (const ankle of legs.querySelectorAll('[data-joint^="ankle"]'))
    ankle.setAttribute('transform', 'scale(1 1.86)')
  const legLayer = group(hips)
  legLayer.scale.set(1.13, 0.46)
  const upperBody = group(hips)
  const nearArm = group(hands, base.x, hips.y)
  nearArm.scale.x = base.scale.x
  const shoulder = group(nearArm, 56, -114)
  const forearm = group(shoulder, 9, 53)
  const headLayer = group(base)
  const textures = new Map<Face, Awaited<ReturnType<typeof piece>>>()
  // Separate parent layers keep draw order independent of image decode time.
  const shirtLayer = group(upperBody)
  const sleeve = group(shoulder)
  shoulder.setChildIndex(sleeve, 0)
  await Promise.all([
    piece(legLayer, legs, [-84, -24, 168, 230]),
    piece(shirtLayer, torso, [-96, -144, 178, 180]),
    piece(sleeve, arm, [-20, -20, 52, 98]),
    piece(forearm, elbow, [-22, -16, 48, 90]),
    ...Object.keys(faces).map(async (key) => {
      const name = key as Face
      const sprite = await piece(headLayer, expression(head, name, right), [-96, -174, 192, 190])
      sprite.visible = false
      textures.set(name, sprite)
    }),
  ])
  headLayer.scale.set(1.21)
  headLayer.pivot.set(0, -78)
  return (time: number) => {
    const a = acting(time, right)
    headLayer.position.set(a.lean, a.y)
    headLayer.rotation = a.tilt
    upperBody.rotation = a.lean / 310
    upperBody.y = (a.y - 502) * 0.53
    nearArm.y = hips.y + upperBody.y
    nearArm.rotation = base.scale.x * upperBody.rotation
    const face = mood(time, right, a.blink)
    textures.forEach((tex, name) => {
      tex.visible = name === face
    })
    shoulder.rotation = mix(0.02, -1.14, a.arm)
    // Fold the elbow before extending the mitten, so hands clear the carton
    // and stay on opposite sides even as the torso leans forward.
    forearm.rotation = mix(-0.12, -1.59 - a.lean * 0.011, a.arm) - 1.04 * Math.sin(Math.PI * a.arm)
  }
}
