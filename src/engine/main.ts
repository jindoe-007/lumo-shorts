import './style.css'
import { engine } from './engine'
import { loadCustomCast, pilot, validate, starts, total, type Episode } from './project'
import { FPS } from './director'
import { studio } from './studio'
declare global {
  interface Window {
    initialEpisode?: Episode
    lumoError?: string
    lumo?: {
      seek: (frame: number) => Promise<unknown>
      FPS: number
      frameCount: number
      starts: number[]
    }
  }
}
async function start() {
  await loadCustomCast()
  const canvas = document.querySelector<HTMLCanvasElement>('#film')!
  const renderer = await engine(canvas)
  const project = window.initialEpisode ? validate(window.initialEpisode) : pilot()
  const seek = (frame: number) => renderer.draw(project, frame)
  if (new URLSearchParams(location.search).has('render')) await seek(0)
  else await studio(renderer, project)
  window.lumo = { seek, FPS, frameCount: total(project), starts: starts(project) }
}
start().catch((e) => {
  window.lumoError = String(e)
  document.body.textContent = String(e)
  console.error(e)
})
