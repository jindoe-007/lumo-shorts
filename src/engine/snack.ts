import { Container } from 'pixi.js'
import { art, glow, group, ink, oval, path } from './art'
import type { Values } from './animation'

export function artwork(id: string) {
  const stage = new Container()
  const staticArt = (height: number, width: number, offset = 0) => ({
    root: stage,
    height,
    width,
    offset,
    update(_v: Values, _seconds: number) {},
  })
  if (id === 'post') {
    const post = group(stage, 270, 643)
    art(post, -104, -80, 208, 284, (c) => {
      oval(c, 0, 175, 101, 17, '#27173280')
      path(c, 'M-63 7V169Q-7 196 63 169V7Z', '#73505a', null)
      for (let i = -54; i < 63; i += 17) path(c, `M${i} 16L${i - 4} 174`, null, '#36243a', 3)
      path(c, 'M-77 -1V22Q-60 57 77 24V-1Z', '#253049', null)
      oval(c, 0, 0, 78, 19, '#efa871', null)
      oval(c, 0, 0, 65, 13, '#ad5d50')
      oval(c, 0, 3, 44, 9, '#4323388a')
      for (let i = 0; i < 3; i++) {
        const d = `M-66 ${64 + i * 13}q65 25 132 -5`
        path(c, d, null, '#432d38', 15)
        path(c, d, null, '#c77855', 12)
        for (let x = -62; x < 64; x += 11)
          path(c, `M${x} ${69 + i * 13 - x * x * 0.003}l6 8`, null, '#ffe297', 2)
      }
      path(c, 'M-43 -62Q0 -79 43 -62L28 -2Q0 6 -28 -2Z', '#962544', null)
    })
    post.position.set(0)
    return staticArt(187, 124, 80)
  }
  if (id === 'fry') {
    art(
      stage,
      -12,
      -6,
      25,
      85,
      (c) => {
        glow(c, 0, 21, 11, '#ffb22b99')
        path(c, 'M-8 0L2 -3L9 1L7 71H-7Z', '#f4a209', null)
        path(c, 'M-6 2L2 4V65H-5Z', '#fff288', null)
        path(c, 'M-5 0L2 -2L7 1L2 3Z', '#fffcd0', null)
        for (const y of [8, 17, 28, 40]) oval(c, 4, y, 1, 1.5, '#c56615')
      },
      4,
    )
    return staticArt(80, 22, 34)
  }
  if (id === 'carton') {
    art(stage, -49, -9, 98, 86, (c) => {
      path(c, 'M-43 0Q0 17 43 0L29 62Q0 69 -29 62Z', '#fff0bb', null)
      for (let i = -2; i <= 2; i++) {
        const x = i * 15
        path(c, `M${x - 4} ${8 - i * i * 1.35}h8L${i * 10 + 4} 62h-8Z`, '#e9363e', null)
      }
      oval(c, 0, 35, 20, 20, '#fff2c2', '#c22c3e', 2)
      path(c, 'M0 48Q-24 34 -12 27Q-5 23 0 31Q6 21 13 28Q20 36 0 48', '#e63342', null)
      path(c, 'M-42 0Q0 18 42 0', null, '#6d3440', 2)
    })
    return staticArt(80, 96, 0)
  }
  if (id === 'spark') {
    art(stage, -22, -22, 44, 44, (c) => {
      glow(c, 0, 0, 21, '#ffd651bb')
      path(c, 'M0 -19Q1 -2 15 0Q1 2 0 19Q-1 2 -15 0Q-1 -2 0 -19', '#ffffdc', null)
    })
    return staticArt(38, 38)
  }
  if (id === 'shade') {
    art(stage, -131, -32, 262, 64, (c) => oval(c, 0, 0, 124, 27, '#2818397a'))
    return staticArt(54, 248)
  }
  if (id === 'heart') {
    art(stage, -20, -24, 40, 44, (c) => {
      path(c, 'M0 16C-40 -9 -6 -27 0 -12C8 -27 37 -9 0 16Z', '#ff5253', null)
      path(c, 'M-12 -6Q-10 -12 -7 -12', null, '#fff6b8', 3)
    })
    return staticArt(40, 40)
  }
  const bird = stage
  const farWing = art(bird, -82, -126, 105, 145, (c) => {
    path(c, 'M-1 8Q-15 -56 -75 -116Q-8 -111 12 -23L18 8Z', '#85899f', null)
  })
  const feet = group(bird)
  for (const x of [-19, 12]) {
    const foot = art(feet, -8, 17, 33, 45, (c) => {
      path(c, 'M-3 20L-3 46L-6 52H22L4 43V20Z', '#ff9921', null)
    })
    foot.x = x
  }
  art(bird, -96, -52, 175, 97, (c) => {
    path(c, 'M-43 2L-90 -12L-70 11L-81 19L-37 23Z', '#ced1db', null)
    path(c, 'M-39 -4Q-4 -1 8 -20C10 -55 62 -51 57 -13Q57 3 39 20Q11 55 -41 22L-63 3Z', '#fffcec', null)
    path(c, 'M50 -16Q73 -20 77 -5L52 -7Z', '#ffb627', null)
    path(c, 'M50 -9L72 -7L54 -3Z', '#ef6728', null)
    path(c, 'M25 -41L14 -51L33 -43L35 -51L42 -42', '#ffffe9', null)
    oval(c, 36, -21, 11, 12, 'white', ink, 1)
    oval(c, 39, -20, 3, 3, ink)
  })
  const lid = art(bird, 22, -37, 28, 32, (c) => {
    c.shadowColor = 'transparent'
    oval(c, 36, -21, 13, 14, '#fffcec')
    path(c, 'M26 -22Q37 -13 45 -22', null, ink, 2)
  })
  const wing = art(bird, -114, -139, 142, 171, (c) => {
    path(
      c,
      'M5 10Q-36 22 -61 -36L-107 -109Q-89 -107 -68 -90L-86 -126Q-45 -112 -10 -60Q9 -28 5 10Z',
      '#b1bbcf',
      null,
    )
    path(
      c,
      'M-106 -108Q-85 -105 -67 -87L-85 -124Q-58 -114 -41 -93L-67 -94L-57 -72L-82 -73Z',
      '#444763',
      null,
    )
    path(c, 'M-64 -69L-40 -39M-48 -78L-26 -45', null, '#636783', 3)
  })
  const folded = art(bird, -70, -8, 87, 41, (c) => {
    path(c, 'M10 1Q-21 -10 -65 9Q-19 41 6 21Q14 15 10 1Z', '#b1b8cf', null)
    path(c, 'M-62 10L-38 4L-43 10L-29 12L-43 20Z', '#454461', null)
  })
  const rush = Array.from({ length: 6 }, (_, i) => {
    const l = art(bird, -75, -2, 76, 4, (c) => path(c, 'M-71 0H0', null, '#fffae8', 2))
    l.position.set(-80 - (i % 3) * 24, -42 + i * 16)
    return l
  })
  return {
    ...staticArt(180, 182, -32),
    update(v: Values, t: number) {
      const flap = Math.cos(t * 15),
        fold = v.fold / 100
      const stretch = 0.16 + 0.84 * Math.abs(flap)
      wing.scale.y = farWing.scale.y = stretch / 3
      wing.rotation = flap * 0.88 - 0.66
      farWing.rotation = flap * 0.6 + 0.32
      wing.alpha = farWing.alpha = 1 - fold
      folded.alpha = fold
      feet.scale.y = v.feet / 100
      feet.rotation = 0.6 * (1 - fold)
      lid.visible = v.blink
      for (const line of rush) line.alpha = v.speedLines / 100
    },
  }
}
