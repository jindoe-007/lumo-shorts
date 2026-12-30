import { Application } from 'pixi.js'
import { art, group, random } from './art'
import { harbour } from './harbour'
export async function makeScene(canvas: HTMLCanvasElement) {
  const app = new Application()
  await app.init({
    canvas,
    width: 540,
    height: 960,
    resolution: 2,
    autoStart: false,
    preserveDrawingBuffer: true,
    preference: ['webgl', 'canvas'],
    background: '#412f51',
  })
  const world = group(app.stage)
  const bay = group(app.stage)
  const port = harbour(bay)
  const grain = art(
    bay,
    0,
    0,
    540,
    960,
    (c) => {
      const v = c.createRadialGradient(270, 461, 202, 270, 471, 563)
      v.addColorStop(0, '#2c103500')
      v.addColorStop(1, '#240e313b')
      c.fillStyle = v
      c.fillRect(0, 0, 540, 960)
      const rand = random(627)
      for (let i = 0; i < 120000; i++) {
        c.fillStyle = i % 2 ? '#ffffff10' : '#23082b0d'
        c.fillRect(rand() * 540, rand() * 960, 1, 1)
      }
    },
    2,
  )
  return { app, world, bay, port, grain }
}
