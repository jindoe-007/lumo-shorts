import { el, input } from './ui'
const moods = {
  neutral: 'Neutral',
  happy: 'Fröhlich',
  angry: 'Wütend',
  scared: 'Erschrocken',
  whisper: 'Flüstern',
}
const demo = "I can't believe you just did that."
export function voiceLab(caption: string, asset?: string) {
  const modal = el('modal') as HTMLDialogElement
  const options = Object.entries(moods)
    .map(([id, label]) => '<option value="' + id + '">' + label + '</option>')
    .join('')
  modal.innerHTML = `<div class="bar"><h2>Stimmen · English (US)</h2><button id="dismiss" aria-label="Schließen">×</button></div>
 <div class="voiceLab">
 <p class="hint">ZONOS3-Mini · Lokal auf diesem Mac · 44,1 kHz</p>
 <button id="listenScene">▶ Grant & June · The Last Fry</button>
 <h3>„${demo}“</h3>
 ${['grant', 'june']
   .map(
     (id) =>
       '<div class="auditions"><b>' +
       (id === 'grant' ? 'Grant' : 'June') +
       '</b>' +
       Object.entries(moods)
         .map(
           ([m, label]) =>
             '<button data-voice="' + id + '" data-mood="' + m + '">' + label + '</button>',
         )
         .join('') +
       '</div>',
   )
   .join('')}
 <hr><div class="row"><label>Figur<select id="speaker"><option value="grant">Grant</option><option value="june">June</option></select></label><label>Stimmung<select id="emotion">${options}</select></label></div>
 <label>Eigener englischer Text<textarea rows="3" maxlength="280" id="speechText"></textarea></label>
 <div class="row"><button id="synthesize" class="accent">Lokal sprechen</button><button id="useCaption">Szenentext einsetzen</button></div>
 <p id="voiceInfo" role="status"></p><audio id="player" controls></audio><a id="take" class="button" download>Ton herunterladen</a></div>`
  const player = el('player') as HTMLAudioElement
  const link = el('take') as HTMLAnchorElement
  const info = el('voiceInfo')
  const speaker = input('speaker'),
    mood = input('emotion'),
    line = input('speechText')
  speaker.value = asset === 'spaJune' ? 'june' : 'grant'
  line.value = demo
  const controller = new AbortController()
  let blob = ''
  function load(src: string, title: string) {
    if (blob) URL.revokeObjectURL(blob)
    blob = src.startsWith('blob:') ? src : ''
    player.src = src
    link.href = src
    link.download = title + (src.endsWith('mp3') ? '.mp3' : '.wav')
    info.textContent = title
  }
  function play() {
    player.play().catch(() => {
      if (player.error) info.textContent = 'Audio nicht verfügbar.'
    })
  }
  load('./voices/dialog.mp3', 'The Last Fry')
  el('listenScene').onclick = () => {
    load('./voices/dialog.mp3', 'The Last Fry')
    play()
  }
  modal.querySelectorAll<HTMLButtonElement>('[data-voice]').forEach(
    (b) =>
      (b.onclick = () => {
        speaker.value = b.dataset.voice!
        mood.value = b.dataset.mood!
        const id = speaker.value + '-' + mood.value
        load('./voices/' + id + '.wav', id)
        play()
      }),
  )
  const use = input('useCaption')
  use.disabled = !caption
  use.onclick = () => (line.value = caption)
  const button = input('synthesize')
  button.onclick = async () => {
    if (!line.value.trim()) return line.focus()
    button.disabled = true
    player.pause()
    info.textContent = 'Stimme wird erzeugt …'
    const id = speaker.value + '-' + mood.value
    try {
      const r = await fetch('/studio-api/speech?id=' + id, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ speaker: speaker.value, mood: mood.value, text: line.value }),
        signal: controller.signal,
      })
      if (!r.ok) throw Error((await r.json()).error)
      const wav = await r.blob()
      if (!controller.signal.aborted) {
        load(URL.createObjectURL(wav), id + '-take')
        play()
      }
    } catch {
      info.textContent =
        'Keine Aufnahme. Sprachserver mit „npm run voice“ starten oder den Satz neu formulieren.'
    } finally {
      button.disabled = false
    }
  }
  modal.onclose = () => {
    player.pause()
    controller.abort()
    if (blob) URL.revokeObjectURL(blob)
    modal.onclose = null
  }
  el('dismiss').onclick = () => modal.close()
  modal.showModal()
}
