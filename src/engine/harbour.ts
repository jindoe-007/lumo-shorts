import { Container } from 'pixi.js'
import { art, glow, group, oval, path, random, type Ctx } from './art'
import type { Shot } from './project'

function sky(c: Ctx) {
  c.fillStyle = '#72699e'
  c.fillRect(-220, -180, 980, 640)
  // Overlapping card stock, deliberately uneven along the horizon.
  path(c, 'M-220 57L-42 38L258 91L457 50L770 61V420H-220Z', '#aa759b', null)
  path(c, 'M-220 139L115 121L394 143L770 106V420H-220Z', '#dc8490', null)
  path(c, 'M-220 172L100 195L365 177L770 207V420H-220Z', '#f3a277', null)
  path(c, 'M-220 304L42 233L380 251L770 228V420H-220Z', '#ffca87', null)
  const rand = random(66)
  for (let i = 0; i < 54; i++) {
    const x = rand() * 800 - 120,
      y = rand() * 200 - 100
    oval(c, x, y, 1, 1, '#fffae9a1')
  }
  c.shadowColor = '#43244542'
  c.shadowOffsetY = 5
  c.shadowOffsetX = 2
  c.shadowBlur = 3
  oval(c, 307, 279, 67, 67, '#fff6bc')
  for (const [x, y, s] of [
    [-90, 145, 1.3],
    [352, 204, 1],
    [147, 214, 0.48],
    [4, 238, 0.5],
    [384, 122, 1.3],
    [305, 297, 0.52],
  ]) {
    c.save()
    c.translate(x, y)
    c.scale(s, s)
    path(
      c,
      'M-24 0Q-5 -4 23 -6 Q41 -25 65 -21 Q108 -68 162 -20 Q190 -22 214 -6 L269 0Z',
      '#ffd49f',
      null,
    )
    path(c, 'M32 6L181 6M-32 10L45 10', null, '#ffcd9b', 2)
    c.restore()
  }
}
function crane(c: Ctx, x: number, y: number, scale: number, col: string) {
  c.save()
  c.translate(x, y)
  c.scale(scale, Math.abs(scale))
  path(c, 'M-32 0L-11 -64L-18 -74L-17 -86H15L12 -63L32 0H19L3 -43H-4L-21 0Z', col, null)
  path(
    c,
    'M-27 -77L91 -159L98 -157L-9 -66ZM-28 -77L-4 -113L6 -72M-5 -113L94 -157M90 -155V-83M-19 -25H20',
    null,
    col,
    2,
  )
  path(c, 'M-35 -82H-16V-64H-35ZM86 -86H94V-79H86Z', col, null)
  path(c, 'M-12 -82H-3V-76H-12Z', '#ffd580', null)
  c.restore()
}
function port(c: Ctx) {
  const rand = random(501)
  c.shadowColor = '#351f3638'
  c.shadowOffsetY = 3
  c.shadowBlur = 2
  for (let j = 0; j < 2; j++) {
    const col = ['#c27680', '#885575'][j]
    for (let x = -150; x < 730; x += 18) {
      const h = 12 + rand() * (j ? 27 : 47)
      c.fillStyle = col
      c.fillRect(x, 360 - h, 20, h + 5)
      if (rand() < 0.18) c.fillRect(x + 5, 344 - h, 5, 20)
      for (let y = 367 - h; y < 360; y += 8) {
        c.fillStyle = rand() < 0.52 ? '#ffcd81' : '#6a4b7655'
        c.fillRect(x + 3, y, 3, 4)
        c.fillRect(x + 10, y, 3, 4)
      }
    }
  }
  crane(c, 467, 353, -0.87, '#79496a')
  crane(c, 566, 360, -1.23, '#4e3b62')
  crane(c, -24, 360, 0.74, '#5b4069')
  // Wavy glass concert hall on its brick warehouse base.
  path(c, 'M48 309L48 234Q85 278 122 236Q161 273 204 206L204 309Z', '#855979', null)
  for (let i = 0; i < 18; i++) {
    const x = 52 + i * 8.6
    const edge =
      i < 8
        ? 239 + 18 * Math.sin((i / 8) * Math.PI)
        : 237 + 16 * Math.sin(((i - 8) / 9) * Math.PI) - 24 * ((i - 8) / 9) ** 3
    path(c, `M${x} ${edge}V309`, null, '#604577', 1.8)
    for (let j = edge + 7; j < 307; j += 10) {
      c.fillStyle = rand() < 0.58 ? '#ffd18d' : '#4d3e6e'
      c.fillRect(x + 1.6, j, 4, 4)
    }
  }
  path(c, 'M45 311H207V355H45ZM207 311L225 304V355H207Z', '#55385b', null)
  for (let x = 51; x < 200; x += 7)
    for (let y = 315; y < 353; y += 9) {
      c.fillStyle = rand() < 0.43 ? '#ffb169' : '#342e52'
      c.fillRect(x, y, 3, 5)
    }
  path(c, 'M-150 364H730', null, '#412f51', 15)
}
function sea(c: Ctx) {
  const rand = random(475)
  c.fillStyle = '#917699'
  c.fillRect(-150, 362, 880, 353)
  path(c, 'M-150 404L12 399L215 420L452 402L730 421V715H-150Z', '#706896', null)
  path(c, 'M-150 512L27 497L454 519L730 504V715H-150Z', '#52678a', null)
  path(c, 'M-150 589L108 562L385 577L730 574V715H-150Z', '#3b5376', null)
  for (let i = 0; i < 172; i++) {
    const y = 365 + rand() * 297,
      x = rand() * 850 - 150
    const light = Math.abs(x - 302) < rand() * 74
    c.fillStyle = light ? '#ffc078' : rand() > 0.42 ? '#f4b39a69' : '#25336252'
    c.fillRect(x, y, rand() * 47 + 7, 2 + rand() * 2)
  }
}
function dock(c: Ctx) {
  const rand = random(245)
  c.fillStyle = '#624752'
  c.fillRect(-160, 688, 860, 392)
  let y = 688
  for (let i = 0; y < 1069; i++) {
    const h = 26 + i * 4
    const color = ['#bd826d', '#ce9273', '#ab7569', '#b9816a'][i % 4]
    path(c, `M-160 ${y} L710 ${y + 1} V${y + h - 2} L-160 ${y + h - 3}Z`, color, null)
    const x = rand() * 510
    path(c, `M${x} ${y}l-9 ${h}`, null, '#624752', 2)
    for (const xx of [x - 13, x + 8]) oval(c, xx, y + 6, 2, 1.5, '#634148')
    for (let k = 0; k < 8; k++) {
      c.fillStyle = '#711c2629'
      c.fillRect(rand() * 750 - 120, y + 4 + rand() * (h - 9), 22 + rand() * 115, 1.8)
    }
    y += h
  }
  for (const x of [-10, 550]) {
    path(c, `M${x - 16} 696v-154h32v154Z`, '#523047')
    oval(c, x, 542, 19, 6, '#faab66', '#382338')
    oval(c, x, 549, 19, 5, '#c77753')
  }
  path(c, 'M-98 563Q265 679 625 565', null, '#6b4444', 10)
  path(c, 'M-98 559Q265 675 625 561', null, '#dfa06d', 7)
}
function garland(c: Ctx) {
  path(c, 'M-150 -17Q280 188 706 -38', null, '#312440', 4)
  for (let i = 0; i <= 10; i++) {
    const u = i / 10,
      x = -150 + 860 * u,
      y = -17 * (1 - u) ** 2 + 376 * u * (1 - u) - 38 * u * u
    c.fillStyle = '#32233b'
    c.fillRect(x - 4, y, 8, 13)
    glow(c, x, y + 19, 36, '#ffb22caf')
    oval(c, x, y + 18, 7, 10, '#ffe68a', '#8e493c', 1)
    oval(c, x - 1, y + 18, 4, 7, '#ffffdc')
  }
}
export function harbour(root: Container) {
  const layers: [Container, number][] = []
  function layer(depth: number) {
    const l = group(root)
    layers.push([l, depth])
    return l
  }
  art(layer(0.1), -220, -180, 980, 640, sky, 1.6)
  const shore = layer(0.36)
  art(shore, -150, 170, 880, 210, port, 2)
  art(shore, -150, 362, 880, 353, sea, 1.6)
  const rand = random(853)
  const lights = Array.from({ length: 21 }, (_, i) => {
    const l = art(shore, -12, -2, 24, 4, (c) => oval(c, 0, 0, 11, 1.1, '#fffad1'), 2)
    return { l, x: 307 + (rand() - 0.5) * 190, y: 369 + rand() * 246, i }
  })
  const boat = art(shore, -47, -74, 94, 83, (c) => {
    path(c, 'M-41 -17H44L30 0H-26Z', '#392f52')
    path(c, 'M-36 -10H38', null, '#ff8163', 4)
    path(c, 'M-22 -17V-40H14L21 -17Z', '#ffdfae')
    path(c, 'M-26 -41H18M-14 -47V-66L9 -59L-14 -55', null, '#40334d', 4)
    for (let x = -17; x < 12; x += 11) {
      c.fillStyle = '#514366'
      c.fillRect(x, -36, 8, 10)
    }
    glow(c, -14, -65, 11, '#ffd678bb')
    oval(c, -14, -65, 2, 2, '#ffffbf')
  })
  const birds = Array.from({ length: 5 }, () =>
    art(shore, -17, -9, 34, 18, (c) => {
      path(c, 'M-16 -5Q-4 -8 0 1Q7 -8 16 -5Q6 -4 0 6Q-8 -4 -16 -5', '#673451', null)
    }),
  )
  const stage = layer(1)
  art(stage, -160, 524, 870, 554, dock, 2)
  const front = layer(1.36)
  art(front, -160, -54, 886, 218, garland, 2)
  return {
    stage,
    update(t: number, { x, y, z }: { x: number; y: number; z: number }, s: Shot) {
      boat.visible = s.boat !== false
      front.visible = s.foreground
      birds.forEach((g) => (g.visible = s.birds !== false))
      for (const [l, depth] of layers) {
        const k = 1 + (z - 1) * (0.68 + 0.32 * depth)
        l.scale.set(k)
        l.position.set(270 - (270 + (x - 270) * depth) * k, 480 - (480 + (y - 480) * depth) * k)
      }
      for (const { l, x, y, i } of lights) {
        l.position.set(x + 10 * Math.sin(i + t * 1.1), y + 2 * Math.cos(i + t * 2))
        l.alpha = 0.36 + 0.35 * Math.sin(i * 9 + t * 3.6)
        l.scale.x = 0.33 + 0.2 * Math.cos(t * 3 + i)
      }
      boat.position.set(403 - t * 49, 382 + 3 * Math.sin(t * 2))
      boat.rotation = 0.04 * Math.cos(t * 2)
      birds.forEach((g, i) => {
        g.position.set(40 + t * 38 - i * 26, 158 + 14 * Math.sin(i + t) + i * 4)
        g.scale.set(0.28 - i * 0.025, 0.29 * Math.cos(i + t * 5))
      })
    },
  }
}
