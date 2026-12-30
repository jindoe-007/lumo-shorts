import { reviewPanel } from './reviewPanel'
import { voiceLab } from './voiceLab'
import { keyEditor } from './keyframes'
import { transferActing, properties, timeAt, setValue, values, type Values } from './animation'
import { extras } from './pommes'
import { engine, palette } from './engine'
import {
  assets,
  clamp,
  duplicate,
  find,
  label,
  layer,
  locate,
  moods,
  motions,
  mouths,
  pilot,
  poses,
  retime,
  scene,
  split,
  starts,
  total,
  url,
  validate,
  views,
  type Episode,
  type Layer,
  type Shot,
} from './project'
import { FPS } from './director'
import { dialogs } from './windows'

import { el, input, esc, notify, api } from './ui'
const pad = (n: number) => String(n).padStart(2, '0')
const time = (f: number) =>
  [Math.floor(f / FPS / 60), Math.floor(f / FPS) % 60, f % FPS].map(pad).join(':')
const btn = (id: string, value: boolean) => {
  ;(el(id) as HTMLButtonElement).disabled = value
}
const draft = 'lumo-shorts-v2-draft'
type Snapshot = { data: string; frame: number; selected: string }
export async function studio(renderer: Awaited<ReturnType<typeof engine>>, initial: Episode) {
  let p = initial,
    frame = 0,
    selected = '',
    playing = false,
    loop = false,
    rate = 1,
    origin = 0,
    base = 0,
    raf = 0,
    revision = 0
  const keys = keyEditor()
  const opened = new Set<string>()
  let castAll = false
  const gestures = [
    ['Zugreifen · Grant', 1, 0],
    ['Zugreifen · June', 1, 1],
    ['Prüfender Blick', 2, 0],
    ['Grinsen', 3, 1],
    ['Duell', 4, 0],
    ['Erschrecken', 5, 0],
    ['Nach oben schauen', 6, 1],
    ['Schlussblick', 8, 0],
  ] as const
  const params = new URLSearchParams(location.search)
  let reviewing = !params.has('detail') && !params.has('pilot')
  function layout() {
    document.body.classList.toggle('review', reviewing)
    const mode = reviewing ? 'Details' : 'Studio'
    el('modeLabel').textContent = mode
    el('mode').title = mode
    el('mode').setAttribute('aria-label', mode)
    if (reviewing) {
      el('board').append(el('clips'))
      document.querySelector('.controls')!.prepend(el('rail'))
    } else {
      document.querySelector('.timeline')!.append(el('rail'))
      el('needle').before(el('clips'))
    }
  }
  layout()
  el('mode').onclick = () => {
    pause()
    selected = ''
    reviewing = !reviewing
    layout()
    refresh(false)
  }
  el('earlier').onclick = () => el('left').click()
  el('later').onclick = () => el('right').click()
  el('variant').onclick = () => el('copy').click()
  const isolated = params.has('pilot')
  if (!isolated)
    try {
      if (params.has('pommes')) p = { ...pilot(), id: crypto.randomUUID() }
      else if (params.has('project'))
        p = validate(await api('open?id=' + encodeURIComponent(params.get('project')!)))
      else if (localStorage.getItem(draft)) p = validate(JSON.parse(localStorage.getItem(draft)!))
    } catch {
      notify('Projekt nicht lesbar. Pilot geöffnet.')
    }
  const undo: Snapshot[] = [],
    redo: Snapshot[] = []
  const current = () => locate(p, frame)
  const picked = () => current().s.layers.find((l) => l.id === selected)
  const canvas = el('film') as HTMLCanvasElement
  const range = input('scrub')
  let type = 'cast'
  let active = -1
  const snapshot = () => ({ data: JSON.stringify(p), frame, selected })
  function checkpoint() {
    pause()
    undo.push(snapshot())
    if (undo.length > 60) undo.shift()
    redo.length = 0
  }
  function persist() {
    revision++
    try {
      if (!isolated) {
        localStorage.setItem(draft, JSON.stringify(p))
        if (location.search.includes('project=') || location.search.includes('pommes'))
          history.replaceState(null, '', location.pathname)
      }
      el('status').textContent = 'Entwurf lokal'
    } catch {
      notify('Entwurf zu groß. Bitte in Projekte speichern.')
    }
    btn('undo', !undo.length)
    btn('redo', !redo.length)
  }
  function restore(from: Snapshot[], to: Snapshot[]) {
    const state = from.pop()
    if (!state) return
    pause()
    to.push(snapshot())
    p = JSON.parse(state.data)
    frame = state.frame
    selected = state.selected
    refresh()
  }
  function open(next: Episode) {
    validate(next)
    checkpoint()
    p = next
    selected = ''
    frame = 0
    refresh()
  }
  async function save() {
    try {
      validate(p)
      const rev = revision
      await api('save?id=' + p.id, p)
      if (rev === revision) el('status').textContent = 'Gespeichert'
      notify('Projekt gespeichert')
    } catch (e) {
      notify(String(e))
    }
  }
  const storeKey = 'lumo-shelf-v2'
  type Template = { label: string; clip: Shot; object?: Layer }
  const templates: Template[] = JSON.parse(localStorage.getItem(storeKey) || '[]')
  function templateWindow() {
    pause()
    const modal = el('modal') as HTMLDialogElement
    modal.innerHTML =
      '<div class="bar"><h2>Meine Vorlagen</h2><button id="dismiss">×</button></div><p class="hint">Speichere die Auswahl in diesem Browser. Szenen werden hinter dem aktiven Clip eingefügt, Figuren und Objekte direkt auf der Bühne.</p><input id="templateName" maxlength="70" aria-label="Vorlagenname"><button id="remember" class="accent"></button><hr><div id="saved"></div>'
    const obj = picked(),
      s = current().s
    el('dismiss').onclick = () => modal.close()
    input('templateName').value = obj?.name || s.name
    const kind = obj ? (obj.type === 'cast' ? 'Figur' : 'Objekt') : 'Szene'
    el('remember').textContent = kind + ' als Vorlage speichern'
    function update() {
      try {
        localStorage.setItem(storeKey, JSON.stringify(templates))
      } catch {
        notify('Speicher voll')
        return
      }
      el('saved').innerHTML = templates
        .map(
          (v, i) =>
            '<div class="row"><button class="entry" data-use="' +
            i +
            '">' +
            esc(v.label) +
            '</button><button class="mini" data-unpin="' +
            i +
            '">Entfernen</button></div>',
        )
        .join('')
      el('saved')
        .querySelectorAll<HTMLButtonElement>('[data-unpin]')
        .forEach(
          (n) =>
            (n.onclick = () => {
              templates.splice(Number(n.dataset.unpin), 1)
              update()
            }),
        )
      el('saved')
        .querySelectorAll<HTMLButtonElement>('[data-use]')
        .forEach(
          (n) =>
            (n.onclick = () => {
              const v = templates[Number(n.dataset.use)]
              modal.close()
              if (!v.object) {
                insert(duplicate(v.clip))
                return
              }
              if (s.layers.length >= 36) return notify('Maximal 36 Ebenen pro Szene.')
              const item = duplicate(v.object)
              checkpoint()
              s.layers.push(item)
              selected = item.id
              refresh()
            }),
        )
    }
    el('remember').onclick = () => {
      const name = input('templateName').value.trim() || kind
      templates.unshift({
        label: kind + ' · ' + name,
        clip: obj ? scene() : structuredClone(s),
        object: obj ? structuredClone(obj) : undefined,
      })
      update()
    }
    update()
    modal.showModal()
  }
  el('templates').onclick = templateWindow
  const windows = dialogs(
    () => p,
    open,
    () => pause(),
  )
  el('voices').onclick = () => {
    pause()
    voiceLab(current().s.caption, picked()?.asset)
  }
  el('projects').onclick = windows.projects
  el('produce').onclick = windows.produce
  el('save').onclick = save
  el('undo').onclick = () => restore(undo, redo)
  el('redo').onclick = () => restore(redo, undo)
  input('title').onchange = () => {
    checkpoint()
    p.title = input('title').value.trim() || 'Neue Folge'
    canvas.setAttribute('aria-label', p.title)
    input('title').value = p.title
    document.title = p.title + ' · Lumo'
    persist()
  }
  function grid() {
    const q = input('search').value.toLowerCase().trim()
    const first = [
      'spaGrant',
      'spaJune',
      'stenz',
      'spaMika',
      'kit',
      'linQiao',
      'lumoAlex',
      'lumoMaya',
      'lumoNico',
      'lumoSara',
      'harbour',
      'livingroom',
      'newsStudio',
      'park',
      'kitchenTable',
      'doenerladen',
      'paperTerminal',
    ]
    const rank = (id: string) => (first.includes(id) ? first.indexOf(id) : 100)
    const list = assets
      .filter((e) => e.type === type && (label(e) + ' ' + e.id).toLowerCase().includes(q))
      .sort((a, b) => rank(a.id) - rank(b.id))
    el('assetCount').textContent = String(list.length)
    el('grid').innerHTML =
      list
        .map(
          (e) =>
            '<button class="' +
            type +
            '" data-asset="' +
            e.id +
            '" title="' +
            esc(label(e)) +
            ' · ' +
            esc(e.id) +
            '"><img loading="lazy" alt="" src="' +
            url(e) +
            '"><span>' +
            esc(label(e)) +
            '</span></button>',
        )
        .join('') || '<small>Keine Treffer</small>'
    el('grid').scrollTop = 0
    document
      .querySelectorAll<HTMLElement>('[data-type]')
      .forEach((b) => b.classList.toggle('active', b.dataset.type === type))
    markSet()
  }
  function markSet() {
    if (type === 'sets')
      el('grid')
        .querySelectorAll<HTMLElement>('button')
        .forEach((b) => b.classList.toggle('picked', b.dataset.asset === current().s.set))
  }
  document.querySelectorAll<HTMLElement>('[data-type]').forEach(
    (b) =>
      (b.onclick = () => {
        type = b.dataset.type!
        input('search').value = ''
        grid()
      }),
  )
  input('search').oninput = grid
  el('grid').onclick = (e) => {
    const id = (e.target as Element).closest('button')?.dataset.asset
    const asset = find(type, id ?? '')
    if (!asset) return
    const s = current().s
    if (type !== 'sets' && s.layers.length >= 36) return notify('Maximal 36 Ebenen pro Szene.')
    checkpoint()
    if (type === 'sets') {
      s.set = asset.id
      if (s.set !== 'harbour') {
        s.zoom = Math.max(1, s.zoom)
        s.endZoom = Math.max(1, s.endZoom)
      }
      selected = ''
    } else {
      const obj = layer(asset, s)
      if (
        obj.type === 'cast' &&
        s.layers.length === 1 &&
        s.layers[0].x === 270 &&
        s.layers[0].type === 'cast'
      )
        s.layers[0].x = 136
      keys.reset()
      selected = obj.id
      s.layers.push(obj)
    }
    refresh()
    el('fields').scrollTop = 0
  }
  const thumbCache = new Map<string, string>()
  const thumbCanvas = document.createElement('canvas')
  const thumbs = engine(thumbCanvas)
  let round = 0
  async function thumbnails() {
    const run = ++round
    const painter = await thumbs
    for (const [i, s] of p.scenes.entries()) {
      if (run !== round) return
      const c = el('clips').querySelectorAll('canvas')[i]
      if (!c) continue
      const hash = JSON.stringify(s)
      const ctx = c.getContext('2d')!
      if (thumbCache.has(hash)) {
        const img = new Image()
        img.src = thumbCache.get(hash)!
        await img.decode()
        ctx.drawImage(img, 0, 0)
      } else {
        await painter.draw({ ...p, scenes: [s] }, Math.floor(s.frames / 2))
        if (run !== round) return
        ctx.drawImage(thumbCanvas, 0, 0, c.width, c.height)
        thumbCache.set(hash, c.toDataURL())
        if (thumbCache.size > 350) thumbCache.delete(thumbCache.keys().next().value!)
      }
    }
  }
  function strip() {
    const n = total(p)
    el('runtime').textContent = p.scenes.length + '  ·  ' + (n / FPS).toFixed(1).replace('.', ',') + ' s'
    const scale = Math.max(reviewing ? 0 : 2.35, (el('rail').clientWidth - 6) / n)
    el('strip').style.width = n * scale + 6 + 'px'
    range.max = String(n - 1)
    el('length').textContent = time(n) + ' · ' + p.scenes.length + ' Szenen'
    el('clips').innerHTML = p.scenes
      .map(
        (s, i) =>
          '<button class="clip" data-i="' +
          i +
          '" style="width:' +
          s.frames * scale +
          'px" title="' +
          esc(s.name) +
          ' · ' +
          time(s.frames) +
          '"><canvas width="68" height="120"></canvas><span>' +
          esc(s.name) +
          (reviewing ? '<i>' + esc(s.caption || s.note || 'Ohne Text') + '</i>' : '') +
          '<small>' +
          pad(i + 1) +
          ' · ' +
          (s.frames / FPS).toFixed(2).replace('.', ',') +
          ' s' + (s.direction ? ' · Auftrag' : '') + '</small></span><em title="Dauer ziehen"></em></button>',
      )
      .join('')
    if (active >= 0) {
      const clips = el('clips').querySelectorAll<HTMLButtonElement>('.clip')
      clips.forEach((b, i) => {
        b.draggable = true
        b.classList.toggle('active', i === active)
      })
      clips[active]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
    thumbnails().catch((e) => notify(String(e)))
  }
  function move(i: number, j: number) {
    if (i === j || j < 0 || j >= p.scenes.length) return
    checkpoint()
    p.scenes.splice(j, 0, ...p.scenes.splice(i, 1))
    frame = starts(p)[j]
    selected = ''
    refresh()
  }
  let dragging = -1
  el('clips').addEventListener('dragstart', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (b) {
      dragging = Number(b.dataset.i)
      e.dataTransfer!.setData('text/plain', String(dragging))
    }
  })
  el('clips').ondragover = (e) => e.preventDefault()
  el('clips').ondrop = (e) => {
    e.preventDefault()
    const b = (e.target as HTMLElement).closest('button')
    if (b && dragging >= 0) move(dragging, Number(b.dataset.i))
    dragging = -1
  }
  el('clips').ondragend = () => (dragging = -1)
  el('clips').onclick = (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (b) {
      selected = ''
      active = -1
      jump(starts(p)[Number(b.dataset.i)])
    }
  }
  el('clips').onpointerdown = (e) => {
    const handle = e.target as HTMLElement
    if (handle.tagName !== 'EM') return
    e.preventDefault()
    e.stopPropagation()
    const b = handle.closest('button')!,
      i = Number(b.dataset.i),
      s = p.scenes[i]
    const width = b.getBoundingClientRect().width,
      original = s.frames
    checkpoint()
    handle.setPointerCapture(e.pointerId)
    b.draggable = false
    handle.onpointermove = (ev) => {
      s.frames = clamp(original + Math.round(((ev.clientX - e.clientX) * original) / width), 1, 1800)
      b.style.width = (width * s.frames) / original + 'px'
      b.querySelector('small')!.textContent = (s.frames / FPS).toFixed(2).replace('.', ',') + ' s'
    }
    handle.onpointercancel = handle.onpointerup = () => {
      const duration = s.frames
      s.frames = original
      retime(s, duration)
      frame = starts(p)[i]
      refresh()
    }
  }
  el('left').onclick = () => move(current().index, current().index - 1)
  el('right').onclick = () => move(current().index, current().index + 1)
  function insert(s: Shot) {
    if (p.scenes.length >= 150) return notify('Maximal 150 Szenen.')
    const i = current().index + 1
    checkpoint()
    p.scenes.splice(i, 0, s)
    frame = starts(p)[i]
    selected = ''
    refresh()
  }
  el('add').onclick = () => insert(scene(current().s.set))
  el('copy').onclick = () => insert(duplicate(current().s))
  el('split').onclick = () => {
    const { s, index, local } = current()
    if (local === 0 || p.scenes.length >= 150) return
    checkpoint()
    p.scenes.splice(index + 1, 0, split(s, local))
    selected = ''
    refresh()
  }
  el('remove').onclick = () => {
    if (p.scenes.length === 1) return
    const i = current().index
    checkpoint()
    p.scenes.splice(i, 1)
    frame = starts(p)[Math.min(i, p.scenes.length - 1)]
    selected = ''
    refresh()
  }
  function outline() {
    const h = renderer.hits.find((h) => h.id === selected)
    const o = el('outline')
    o.hidden = !h || playing
    if (h)
      o.style.cssText =
        'left:' +
        (h.x - h.w / 2) / 5.4 +
        '%;top:' +
        (h.y - h.h / 2) / 9.6 +
        '%;width:' +
        h.w / 5.4 +
        '%;height:' +
        h.h / 9.6 +
        '%'
  }
  function draw() {
    return renderer
      .draw(p, frame)
      .then((ok) => {
        if (ok) outline()
      })
      .catch((e) => notify('Vorschau: ' + e))
  }
  const track = new Audio()
  track.preservesPitch = false
  let trackId = ''
  function syncTrack() {
    const { s, local } = current()
    if (!playing || !s.sound) {
      track.pause()
      trackId = ''
      return
    }
    const position = timeAt(s, local) / FPS
    const changed = trackId !== s.id
    if (changed) {
      trackId = s.id
      track.src = './oz/' + s.sound + '.wav'
    }
    const speed = Math.max(.25, Math.min(4, rate * (s.range?.[2] ?? 1)))
    if (track.playbackRate !== speed) track.playbackRate = speed
    const restart = track.ended && position < track.duration - .1
    if (changed || restart || Math.abs(track.currentTime - position) > .15)
      track.currentTime = position
    if (changed || restart) track.play().catch(err => {
      if (err.name !== 'AbortError') console.warn('Tonspur', err)
    })
  }
  function show(next: number) {
    frame = clamp(Math.round(next), 0, total(p) - 1)
    if (playing) syncTrack()
    const { index, local } = current()
    range.value = String(frame)
    range.style.setProperty('--played', (100 * frame / Math.max(1, total(p) - 1)) + '%')
    el('clock').textContent = time(frame)
    el('needle').style.left =
      3 + (frame / Math.max(1, total(p) - 1)) * (el('strip').clientWidth - 6) + 'px'
    btn('split', local === 0)
    if (active !== index) {
      active = index
      if (!picked()) selected = ''
      const cells = el('clips').querySelectorAll<HTMLElement>('.clip')
      cells.forEach((b, i) => {
        b.classList.toggle('active', i === active)
        b.draggable = true
      })
      cells[index]?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      el('count').textContent = pad(index + 1) + ' / ' + pad(cells.length)
      btn('earlier', index === 0)
      btn('later', index === cells.length - 1)
      btn('left', index === 0)
      btn('right', index === cells.length - 1)
      btn('remove', cells.length === 1)
      markSet()
      inspect()
    } else if (!playing && picked() && !input('keyScrub')?.matches(':active')) inspect()
    return draw()
  }
  function refresh(save = true) {
    canvas.setAttribute('aria-label', p.title)
    input('title').value = p.title
    document.title = p.title + ' · Lumo'
    if (save) persist()
    active = -1
    strip()
    return show(frame)
  }
  function pause() {
    const stopped = playing
    playing = false
    syncTrack()
    if (stopped && picked()) inspect()
    cancelAnimationFrame(raf)
    el('play').setAttribute('aria-label', 'Abspielen')
    el('symbol').setAttribute('d', 'M6 4v16l13-8z')
    outline()
  }
  function jump(f: number) {
    pause()
    show(f)
  }
  async function tick(now: number) {
    if (!playing) return
    const n = total(p),
      next = base + Math.floor((Math.max(0, now - origin) * FPS * rate) / 1000)
    if (next >= n && !loop) {
      jump(n - 1)
      return
    }
    if (next % n !== frame) await show(next % n)
    if (playing) raf = requestAnimationFrame(tick)
  }
  function play() {
    if (playing) {
      pause()
      return
    }
    if (frame === total(p) - 1) show(0)
    playing = true
    syncTrack()
    outline()
    base = frame
    origin = performance.now()
    el('symbol').setAttribute('d', 'M6 5h4v14H6zM15 5h4v14h-4z')
    el('play').setAttribute('aria-label', 'Pause')
    raf = requestAnimationFrame(tick)
  }
  el('play').onclick = play
  el('before').onclick = () => jump(frame - 1)
  el('after').onclick = () => jump(frame + 1)
  range.oninput = () => jump(Number(range.value))
  el('loop').onclick = () => {
    loop = !loop
    el('loop').setAttribute('aria-pressed', String(loop))
  }
  input('rate').onchange = () => {
    rate = Number(input('rate').value)
    base = frame
    origin = performance.now()
  }
  el('full').onclick = async () => {
    if (document.fullscreenElement) await document.exitFullscreen()
    else if (document.fullscreenEnabled) await el('monitor').requestFullscreen()
    else el('monitor').classList.toggle('focus')
  }
  canvas.onpointerdown = (e) => {
    if (reviewing) return play()
    const bounds = canvas.getBoundingClientRect(),
      rx = 540 / bounds.width,
      ry = 960 / bounds.height
    const x = (e.clientX - bounds.left) * rx,
      y = (e.clientY - bounds.top) * ry
    const h = [...renderer.hits]
      .reverse()
      .find((a) => Math.abs(a.x - x) < a.w / 2 && Math.abs(a.y - y) < a.h / 2)
    if (!h) {
      if (selected) {
        selected = ''
        inspect()
        outline()
      } else play()
      return
    }
    pause()
    if (selected !== h.id) {
      keys.reset()
      el('fields').scrollTop = 0
    }
    selected = h.id
    inspect()
    outline()
    const obj = picked()!,
      at = keys.editTime(current().s, obj, current().local),
      start = values(obj, at),
      sx = start.x,
      sy = start.y
    let moved = false
    canvas.setPointerCapture(e.pointerId)
    canvas.onpointermove = (ev) => {
      if (!moved) {
        checkpoint()
        moved = true
      }
      setValue(
        obj,
        at,
        'x',
        clamp(Math.round(sx + ((ev.clientX - e.clientX) * rx) / h.z), -540, 1080),
        keys.recording(obj),
      )
      setValue(
        obj,
        at,
        'y',
        clamp(Math.round(sy + ((ev.clientY - e.clientY) * ry) / h.z), -960, 1920),
        keys.recording(obj),
      )
      draw()
    }
    canvas.onpointercancel = canvas.onpointerup = () => {
      canvas.onpointermove = null
      if (moved) refresh()
    }
  }
  window.addEventListener('keydown', (e) => {
    if ((el('modal') as HTMLDialogElement).open) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault()
      ;(document.activeElement as HTMLElement)?.blur()
      save()
      return
    }
    if ((e.target as HTMLElement)?.matches('input:not([type=range]),select,textarea')) return
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault()
      el(e.shiftKey ? 'redo' : 'undo').click()
      return
    }
    if (e.code === 'Escape') {
      el('monitor').classList.remove('focus')
      selected = ''
      inspect()
      outline()
    }
    if (e.code === 'Space') {
      e.preventDefault()
      if (!e.repeat) play()
    }
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      jump(frame + (e.key === 'ArrowRight' ? 1 : -1))
    }
  })
  // Commit one undo step per typing session without replacing the focused field.
  let editing: EventTarget | null = null
  el('quick').oninput = (e) => {
    const field = e.target as HTMLTextAreaElement
    if (!['subtitle','direction'].includes(field.id)) return
    if (editing !== field) checkpoint()
    editing = field
    const s = current().s
    if (field.id === 'subtitle') s.caption = field.value
    else if (field.value.trim()) s.direction = field.value
    else delete s.direction
    persist()
    draw()
    const item = el('clips').querySelector('.active i')
    if (item) item.textContent = s.caption || s.note || 'Ohne Text'
  }
  el('quick').addEventListener('focusout', () => {
    if (!editing) return
    editing = null
    const badge = el('clips').querySelector('.active small')
    if (badge) badge.textContent = badge.textContent!.replace(/ · Auftrag$/, '') + (current().s.direction ? ' · Auftrag' : '')
    thumbnails().catch(e => notify(String(e)))
  })
  function inspect() {
    if (reviewing) {
      reviewPanel(p, current().index, pause, (edit) => {
        checkpoint()
        edit()
        refresh()
      })
      return
    }
    const { s } = current(),
      obj = picked()
    const box = el('fields'),
      scroll = box.scrollTop
    const { local } = current()
    const at = obj ? keys.editTime(s, obj, local) : timeAt(s, local)
    el('clips').querySelector('.keymarks')?.remove()
    const panel = obj ? keys.render(s, obj, local) : undefined
    const target = (panel?.target ?? {
      boat: true,
      birds: true,
      grain: true,
      ...s,
      endX: s.endX ?? s.cx,
      endY: s.endY ?? s.cy,
    }) as unknown as Record<string, string | number | boolean>
    const section = (id: string, label: string, content: string) =>
      '<details data-section="' +
      id +
      '" ' +
      (opened.has(id) ? 'open' : '') +
      '><summary>' +
      label +
      '</summary>' +
      content +
      '</details>'
    const field = (key: string, name: string, max = 100) =>
      '<label>' +
      name +
      '<input maxlength="' +
      max +
      '" data-field="' +
      key +
      '" value="' +
      esc(String(target[key])) +
      '"></label>'
    const num = (key: string, name: string, min: number, max: number, step = 1) =>
      '<label>' +
      name +
      '<input data-field="' +
      key +
      '" type="number" step="' +
      step +
      '" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      Math.round(Number(target[key]) * 1000) / 1000 +
      '"></label>'
    const select = (key: string, name: string, options: Record<string, string>) =>
      '<label>' +
      name +
      '<select data-field="' +
      key +
      '">' +
      Object.entries(options)
        .map(
          ([v, n]) =>
            '<option value="' +
            v +
            '" ' +
            (String(target[key]) === v ? 'selected' : '') +
            '>' +
            esc(n) +
            '</option>',
        )
        .join('') +
      '</select></label>'
    const row = (...values: string[]) => '<div class="row">' + values.join('') + '</div>'
    const check = (key: string, name: string) =>
      '<label><input style="display:inline" type="checkbox" data-field="' +
      key +
      '" ' +
      (target[key] ? 'checked' : '') +
      '> ' +
      name +
      '</label>'
    const layerList =
      '<button id="sceneSettings" class="layer ' +
      (!obj ? 'chosen' : '') +
      '">▣ <span>' +
      esc(s.name) +
      '</span><small>Szene</small></button>' +
      s.layers
        .slice()
        .reverse()
        .map(
          (l) =>
            '<button class="layer ' +
            (obj === l ? 'chosen' : '') +
            '" data-layer="' +
            l.id +
            '"><img src="' +
            url(find(l.type, l.asset)!) +
            '"><span>' +
            esc(l.name) +
            '</span><small>' +
            (l.type === 'cast' ? 'Figur' : 'Objekt') +
            '</small></button>',
        )
        .join('')
    let content = ''
    if (!obj) {
      content =
        field('name', 'Szenenname') +
        row(
          '<label>Dauer in Sekunden<input type="number" min=".033" max="60" step="0.1" id="seconds" value="' +
            Number((s.frames / FPS).toFixed(3)) +
            '"></label>',
          num('frames', 'Einzelbilder', 1, 1800),
        ) +
        '<label>Regienotiz<textarea data-field="note" maxlength="4000">' +
        esc(s.note) +
        '</textarea></label>' +
        '<label>Text im Bild<textarea maxlength="150" data-field="caption" placeholder="Optional">' +
        esc(s.caption) +
        '</textarea></label>' +
        '<h3>Kamera</h3>' +
        row(
          num('zoom', 'Zoom Start', s.set === 'harbour' ? 0.85 : 1, 4, 0.01),
          num('endZoom', 'Zoom Ende', s.set === 'harbour' ? 0.85 : 1, 4, 0.01),
        ) +
        row(num('cx', 'Start X', 0, 540), num('cy', 'Start Y', 0, 960)) +
        row(num('endX', 'Ziel X', 0, 540), num('endY', 'Ziel Y', 0, 960)) +
        row(
          '<button id="wide">Totale</button>',
          '<button id="push">Fahrt</button>',
          '<button id="closeup">Nah</button>',
        ) +
        '<h3>Kulisse</h3><p class="hint">' +
        esc(find('sets', s.set)!.name) +
        '</p>' +
        (s.set === 'harbour'
          ? row(check('foreground', 'Lichterkette'), check('grain', 'Filmkorn')) +
            row(check('boat', 'Boot'), check('birds', 'Vögel'))
          : find('sets', s.set)?.front
            ? check('foreground', 'Vordergrund anzeigen')
            : '')
    } else {
      const actor = obj.type === 'cast'
      content = panel!.html
      if (actor) {
        content +=
          '<label>Geste aus „Die letzte Pommes“<select id="gesture"><option value="">Mimik und Gelenke übernehmen …</option>' +
          gestures.map(([name], i) => '<option value="' + i + '">' + name + '</option>').join('') +
          '</select></label>' +
          row(select('mood', 'Mimik', moods), select('mouth', 'Mund', mouths)) +
          row(select('view', 'Ansicht', views), select('pose', 'Pose', poses)) +
          row(num('gaze', 'Blick X', -12, 12), num('gazeY', 'Blick Y', -12, 12)) +
          row(check('autoBlink', 'Autom. Blinzeln'), check('blink', 'Augen zu')) +
          section(
            'joints',
            'Gelenke & Körper',
            row(num('head', 'Kopf °', -180, 180), num('lean', 'Oberkörper °', -180, 180)) +
              row(num('sway', 'Kopf X', -100, 100), num('lift', 'Heben / Senken', -100, 100)) +
              [
                ['shoulder', 'Schulter'],
                ['elbow', 'Ellenbogen'],
                ['hand', 'Hand'],
                ['hip', 'Hüfte'],
                ['knee', 'Knie'],
                ['ankle', 'Fuß'],
              ]
                .map(([key, title]) =>
                  row(
                    num(key + 'L', title + ' L °', -180, 180),
                    num(key + 'R', title + ' R °', -180, 180),
                  ),
                )
                .join('') +
              select('armFront', 'Arm vor Objekten', {
                none: 'Normal',
                l: 'Links',
                r: 'Rechts',
                both: 'Beide',
              }),
          ) +
          section(
            'look',
            'Figur & Stil',
            '<label><input id="castAll" type="checkbox" ' +
              (castAll ? 'checked' : '') +
              '> In der ganzen Folge tauschen</label>' +
              select(
                'asset',
                'Figur austauschen',
                Object.fromEntries(assets.filter((e) => e.type === 'cast').map((a) => [a.id, label(a)])),
              ) +
              check('compact', 'Pommes-Proportionen') +
              select('cadence', 'Bewegungsvorlagen', {
                '30': 'Flüssig · 30 fps',
                '10': 'Cutout · 10 fps',
              }),
          )
      } else {
        const parents = s.layers.filter(
          (l) => l.id !== obj.id && (l.type === 'cast' || l.asset === 'gull'),
        )
        if (parents.length)
          content +=
            select('follow', 'Mitbewegen mit', {
              '': 'Frei',
              ...Object.fromEntries(parents.map((o) => [o.id, o.name])),
            }) +
            (target.follow
              ? select(
                  'anchor',
                  'Anker',
                  s.layers.find((o) => o.id === target.follow)?.type === 'cast'
                    ? {
                        'hand-r': 'Rechte Hand',
                        'hand-l': 'Linke Hand',
                        head: 'Auf dem Kopf',
                        center: 'Standpunkt',
                      }
                    : { beak: 'Schnabel', center: 'Mitte' },
                )
              : '')
        if (obj.asset === 'gull')
          content +=
            row(num('fold', 'Flügel anlegen %', 0, 100), num('feet', 'Füße %', 0, 100)) +
            row(num('speedLines', 'Fluglinien %', 0, 100), check('blink', 'Augen zu'))
      }
      content +=
        row(
          select(
            'motion',
            'Bewegung',
            actor
              ? motions
              : { still: 'Still', jump: 'Hüpfen', shake: 'Zittern', turn: 'Drehen', pop: 'Auftauchen' },
          ),
          num('size', 'Höhe', 0, 1100),
        ) +
        row(
          num('x', target.follow ? 'Versatz X' : 'Position X', -540, 1080),
          num('y', target.follow ? 'Versatz Y' : 'Position Y', -960, 1920),
        ) +
        row(num('dx', 'Weg X', -1080, 1080), num('dy', 'Weg Y', -1920, 1920)) +
        row(num('rotation', 'Drehung °', -360, 360), check('flip', 'Spiegeln')) +
        row(num('opacity', 'Deckkraft %', 0, 100), num('stretch', 'Streckung %', 0, 300)) +
        field('name', 'Name der Ebene') +
        (extras.some((e) => e.id === obj.asset)
          ? ''
          : '<h3>Farben</h3><div class="swatches"></div>' +
            row(
              '<button id="resetColors">Original</button>',
              '<button id="applyStyle">Für alle Szenen</button>',
            )) +
        '<h3>Ebene</h3>' +
        row(
          '<button id="down">Zurück</button>',
          '<button id="up">Vor</button>',
          '<button id="deleteLayer">Entfernen</button>',
        )
    }
    box.innerHTML = '<div class="stack">' + layerList + '</div><hr>' + content
    const stack = box.querySelector<HTMLElement>('.stack')!
    const chosen = stack.querySelector<HTMLElement>('.chosen')
    if (chosen) stack.scrollTop = obj ? chosen.offsetTop - 55 : stack.scrollHeight
    box.querySelectorAll<HTMLDetailsElement>('details').forEach(
      (node) =>
        (node.ontoggle = () => {
          if (node.isConnected) {
            if (node.open) opened.add(node.dataset.section!)
            else opened.delete(node.dataset.section!)
          }
        }),
    )
    panel?.bind(adjust, (n) => jump(starts(p)[current().index] + n), inspect)
    box.scrollTop = scroll
    el('sceneSettings').onclick = () => {
      selected = ''
      inspect()
      outline()
      box.scrollTop = 0
    }
    box.querySelectorAll<HTMLElement>('[data-layer]').forEach(
      (b) =>
        (b.onclick = () => {
          pause()
          keys.reset()
          box.scrollTop = 0
          selected = b.dataset.layer!
          inspect()
          outline()
        }),
    )
    function adjust(fn: () => void) {
      checkpoint()
      fn()
      refresh()
    }
    box.querySelectorAll<HTMLInputElement>('[data-field]').forEach((n) => {
      n.onfocus = () => pause()
      n.onchange = () => {
        const key = n.dataset.field!
        let value: string | boolean | number = n.type === 'checkbox' ? n.checked : n.value
        if (n.type === 'number') {
          value = clamp(Number(n.value), Number(n.min), Number(n.max))
          if (n.step === '1') value = Math.round(value)
        }
        if (key === 'name' && !String(value).trim()) value = 'Ohne Titel'
        adjust(() => {
          if (key === 'frames') setDuration(Number(value))
          else if (!obj) Object.assign(s, { [key]: value })
          else if (key === 'follow') {
            const mode = keys.recording(obj)
            const place = (field: keyof Values, v: string | number) => setValue(obj, at, field, v, mode)
            place('follow', value as string)
            place('anchor', s.layers.find((o) => o.id === value)?.asset === 'gull' ? 'beak' : 'hand-r')
            place('x', value ? 0 : 270)
            place('y', value ? 0 : 480)
          } else if (properties.includes(key as keyof Values))
            setValue(obj, at, key as keyof Values, value, keys.recording(obj))
          else if (key === 'asset') {
            const previous = obj.asset
            for (const shot of p.scenes)
              for (const actor of shot.layers) {
                if (actor === obj || (castAll && actor.type === 'cast' && actor.asset === previous)) {
                  actor.asset = String(value)
                  actor.name = label(find('cast', String(value))!)
                  actor.colors = {}
                }
              }
            castAll = false
          } else Object.assign(obj, { [key]: key === 'cadence' ? Number(value) : value })
        })
      }
    })
    function setDuration(n: number) {
      const index = current().index
      retime(s, n)
      frame = Math.min(frame, starts(p)[index] + s.frames - 1)
    }
    if (!obj) {
      input('seconds').onchange = () =>
        adjust(() => setDuration(Math.round(Number(input('seconds').value) * FPS)))
      for (const [id, z, end] of [
        ['wide', 1, 1],
        ['push', 1, 1.55],
        ['closeup', 2.1, 2.1],
      ] as const)
        el(id).onclick = () =>
          adjust(() => {
            const actor = s.layers.find((l) => l.type === 'cast')
            Object.assign(s, {
              endX: undefined,
              endY: undefined,
              zoom: z,
              endZoom: end,
              cx: id === 'closeup' && actor ? clamp(actor.x, 0, 540) : 270,
              cy: actor ? clamp(Math.round(actor.y - actor.size * 0.73), 0, 960) : 480,
            })
          })
    } else {
      if (obj.type === 'cast') {
        input('castAll').onchange = () => (castAll = input('castAll').checked)
        input('gesture').onchange = () => {
          if (input('gesture').value === '') return
          const [name, shot, i] = gestures[Number(input('gesture').value)]
          const source = pilot().scenes[shot]
          keys.reset()
          adjust(() => transferActing(source, source.layers[i], s, obj))
          notify(name + ' übernommen · Rückgängig mit ⌘Z')
        }
      }
      const i = s.layers.indexOf(obj)
      btn('down', i === 0)
      btn('up', i === s.layers.length - 1)
      el('deleteLayer').onclick = () =>
        adjust(() => {
          s.layers.splice(i, 1)
          for (const l of s.layers) {
            if (l.follow === obj.id) l.follow = ''
            for (const k of l.keys ?? []) if (k.v.follow === obj.id) k.v.follow = ''
          }
          selected = ''
        })
      for (const [id, d] of [
        ['up', 1],
        ['down', -1],
      ] as const)
        el(id).onclick = () =>
          adjust(() => {
            s.layers.splice(i + d, 0, ...s.layers.splice(i, 1))
          })
      const swatches = box.querySelector('.swatches')
      if (!swatches) return
      palette(obj)
        .then((colors) => {
          for (const c of colors) {
            const n = document.createElement('input')
            n.type = 'color'
            n.title = c
            n.value = obj.colors[c] || c
            n.onchange = () => adjust(() => (obj.colors[c] = n.value))
            swatches.append(n)
          }
        })
        .catch((e) => notify(String(e)))
      el('resetColors').onclick = () => adjust(() => (obj.colors = {}))
      el('applyStyle').onclick = () =>
        adjust(() => {
          for (const scene of p.scenes)
            for (const l of scene.layers) if (l.asset === obj.asset) l.colors = { ...obj.colors }
          notify('Farben für ' + obj.name + ' in der Folge übernommen')
        })
    }
  }
  grid()
  btn('undo', true)
  btn('redo', true)
  new ResizeObserver(() => {
    strip()
    show(frame)
  }).observe(el('rail'))
  await refresh(false)
  if (params.has('voices')) el('voices').click()
}
