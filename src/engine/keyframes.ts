import { addKey, keyAt, localAt, snapshotPose, timeAt, values, type Values } from './animation'
import { clamp, type Layer, type Shot } from './project'
import { el, input } from './ui'
type Change = (fn: () => void) => void

export function keyEditor() {
  let mode: 'auto' | 'all' | 'key' = 'auto'
  let clipboard: Partial<Values> | undefined
  function recording(l: Layer) {
    return mode === 'key' || (mode === 'auto' && !!l.keys?.length)
  }
  function editTime(s: Shot, l: Layer, local: number) {
    const f = timeAt(s, local)
    if (!s.range) return f
    const near = l.keys
      ?.filter((k) => localAt(s, k.at) === local)
      .sort((a, b) => Math.abs(a.at - f) - Math.abs(b.at - f))
    return near?.[0]?.at ?? f
  }
  function render(s: Shot, l: Layer, local: number) {
    const f = editTime(s, l, local)
    const current = keyAt(l, f)
    const keys = (l.keys ?? [])
      .map((k) => ({ ...k, local: localAt(s, k.at) }))
      .filter((k) => k.local >= 0 && k.local < s.frames)
    const pct = (n: number) => (100 * n) / Math.max(1, s.frames - 1) + '%'
    const prev = keys.filter((k) => k.local < local).at(-1)
    const next = keys.find((k) => k.local > local)
    const disabled = (ok: unknown) => (ok ? '' : ' disabled')
    const markers = keys.map((k) => '<i style="left:' + pct(k.local) + '"></i>').join('')
    const strip = el('clips').querySelector('.active')
    if (strip) {
      strip.querySelector('.keymarks')?.remove()
      strip.insertAdjacentHTML('beforeend', '<div class="keymarks">' + markers + '</div>')
    }
    const html =
      '<section class="keys"><div class="keytitle"><b>Keyframes · ' +
      keys.length +
      '</b><span>Bild ' +
      (local + 1) +
      ' / ' +
      s.frames +
      '</span></div>' +
      '<div class="keyline">' +
      markers +
      '<input type="range" id="keyScrub" min="0" max="' +
      (s.frames - 1) +
      '" step="1" value="' +
      local +
      '" aria-label="Bild der Szene"></div>' +
      '<div class="row"><button id="prevKey" title="Vorheriger Keyframe"' +
      disabled(prev) +
      ' >‹</button><button id="putKey" class="keyAccent">' +
      (current ? '◆ Pose sichern' : '◇ Keyframe +') +
      '</button><button id="nextKey" title="Nächster Keyframe"' +
      disabled(next) +
      '>›</button></div>' +
      '<div class="row"><button id="record" aria-pressed="' +
      recording(l) +
      '">' +
      (recording(l) ? '● Einzelbild' : 'Ganze Szene') +
      '</button><button id="copyPose">Kopieren</button><button id="pastePose"' +
      disabled(clipboard) +
      '>Einfügen</button></div>' +
      (current
        ? '<div class="row"><label>Bild<input id="keyTime" type="number" min="1" max="' +
          s.frames +
          '" value="' +
          (local + 1) +
          '"></label><label>Verlauf<select id="ease"><option value="smooth">Sanft</option><option value="linear">Linear</option><option value="hold">Halten</option></select></label><button id="dropKey" aria-label="Keyframe löschen" title="Keyframe löschen">×</button></div>'
        : '') +
      '<p class="hint">' +
      (recording(l)
        ? 'Ziehen und Posen ändern setzt hier einen Keyframe.'
        : 'Änderungen an der Pose gelten für die ganze Szene.') +
      '</p></section>'
    function bind(adjust: Change, jump: (n: number) => void, repaint: () => void) {
      el('record').onclick = () => {
        mode = recording(l) ? 'all' : 'key'
        repaint()
      }
      const range = input('keyScrub')
      // Keep the native thumb attached throughout a drag.
      range.oninput = () => jump(Number(range.value))
      range.onchange = () => repaint()
      el('prevKey').onclick = () => {
        if (prev) jump(prev.local)
      }
      el('nextKey').onclick = () => {
        if (next) jump(next.local)
      }
      function put(v: Partial<Values>) {
        mode = 'key'
        adjust(() => {
          addKey(l, f, v)
        })
      }
      el('putKey').onclick = () => put(snapshotPose(l, f))
      el('copyPose').onclick = () => {
        const { follow, anchor, ...pose } = snapshotPose(l, f)
        clipboard = pose
        repaint()
      }
      el('pastePose').onclick = () => {
        if (clipboard) put(clipboard)
      }
      if (current) {
        input('ease').value = current.ease
        input('ease').onchange = () =>
          adjust(() => (current.ease = input('ease').value as typeof current.ease))
        input('keyTime').onchange = () => {
          const n = clamp(Math.round(Number(input('keyTime').value)) - 1, 0, s.frames - 1)
          const dest = timeAt(s, n)
          const other = keyAt(l, dest)
          if (other && other !== current) {
            input('keyTime').value = String(local + 1)
            return
          }
          adjust(() => {
            current.at = dest
            l.keys!.sort((a, b) => a.at - b.at)
          })
          jump(n)
        }
        el('dropKey').onclick = () => adjust(() => (l.keys = l.keys!.filter((k) => k !== current)))
      }
    }
    return {
      html,
      bind,
      target: { autoBlink: true, cadence: 30, armFront: 'none', ...l, ...values(l, f) },
    }
  }
  return {
    render,
    recording,
    editTime,
    reset() {
      mode = 'auto'
    },
  }
}
