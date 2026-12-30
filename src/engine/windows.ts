import { api, el, esc, input, notify } from './ui'
import { fromScript, pilot, review, total, uid, validate, type Episode } from './project'
import { FPS } from './director'
function download(name: string, data: unknown) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
  a.download = name + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
export function dialogs(current: () => Episode, open: (p: Episode) => void, pause: () => void) {
  const modal = el('modal') as HTMLDialogElement
  function dialog(title: string, html: string) {
    pause()
    modal.innerHTML =
      '<div class="bar"><h2>' +
      title +
      '</h2><button id="dismiss" aria-label="Schließen">×</button></div>' +
      html
    el('dismiss').onclick = () => modal.close()
    if (!modal.open) modal.showModal()
  }
  function load(p: Episode) {
    open(p)
    modal.close()
  }
  function error(e: unknown) {
    el('msg').textContent = String(e)
  }
  function create() {
    dialog(
      'Neue Folge',
      '<label>Titel<input id="newTitle" maxlength="100" placeholder="Titel der Folge"></label><label>Szenen aus Text<textarea rows="7" id="script" placeholder="Eine Zeile pro Szene"></textarea></label><p class="hint">Optional mit Trennstrichen ergänzen. Reihenfolge je Zeile<br>Handlung | Bildtext | Kulissen-ID | Figuren oder Objekte | Sekunden</p><p class="hint">Ohne Text entsteht eine leere Szene. Der lokale Import liest die Felder wörtlich. Für freie Ideen schreibe ich im Chat das Drehbuch.</p><div class="row"><button id="example">Beispiel einsetzen</button><button class="accent" id="create">Folge anlegen</button></div><p id="msg"></p>',
    )
    el('example').onclick = () => {
      input('newTitle').value = 'Die Kaffeepause'
      input('script').value = [
        'Die Ansage | Wir sparen ab heute Zeit. | newsStudio | June | 2.5',
        'Das Team wartet | Wer hat den Kaffee? | livingroom | Grant, June | 3',
        'Die Antwort | Die Pause macht jetzt die Maschine. | kitchenTable | Grant, coffeeMug | 3',
      ].join('\n')
    }
    el('create').onclick = () => {
      try {
        load(fromScript(input('newTitle').value, input('script').value))
      } catch (e) {
        error(e)
      }
    }
  }
  async function projects() {
    dialog(
      'Projekte',
      '<div class="row"><button id="new" class="accent">＋ Neue Folge</button><button id="clone">Kopie anlegen</button></div><div class="row"><button id="backup">JSON sichern</button><button id="import">JSON öffnen</button></div><input hidden type="file" id="file" accept=".json"><hr><h3>Gespeicherte Folgen</h3><div id="shelf"></div><hr><button id="original">Die letzte Pommes · Editierbare Kopie</button><p class="hint" style="margin-top:12px">Speichern schreibt die Folge in den lokalen Projektordner. Beim Wechsel wird der aktuelle Entwurf ersetzt. Mit Rückgängig kommst du zurück.</p><p id="msg"></p>',
    )
    el('new').onclick = create
    el('clone').onclick = () =>
      load({
        ...structuredClone(current()),
        id: uid(),
        title: current().title.slice(0, 90) + ' · Kopie',
      })
    el('original').onclick = () => load({ ...pilot(), id: uid() })
    el('backup').onclick = () => download(current().title, current())
    el('import').onclick = () => input('file').click()
    input('file').onchange = async () => {
      const file = input('file').files?.[0]
      if (!file) return
      try {
        load({ ...validate(JSON.parse(await file.text())), id: uid() })
      } catch (e) {
        error(e)
      }
    }
    const shelf = el('shelf')
    try {
      const list = await api('projects')
      if (!list.length) shelf.innerHTML = '<p class="hint">Noch keine gespeicherten Folgen</p>'
      for (const { id, title, count } of list) {
        const row = document.createElement('div')
        row.className = 'row'
        row.innerHTML =
          '<button class="entry">' +
          esc(title) +
          ' · ' +
          count +
          '</button><button class="mini">Archivieren</button>'
        row.querySelector('button')!.onclick = async () => {
          try {
            load(await api('open?id=' + encodeURIComponent(id)))
          } catch (e) {
            error(e)
          }
        }
        row.querySelector<HTMLButtonElement>('.mini')!.onclick = async () => {
          try {
            await api('archive?id=' + encodeURIComponent(id), {})
            row.remove()
          } catch (e) {
            error(e)
          }
        }
        shelf.append(row)
      }
    } catch (e) {
      if (shelf.isConnected) error(e)
    }
  }
  const exports = new Map<string, string>()
  let running = false
  function update() {
    const button = el('render') as HTMLButtonElement | null
    if (!button) return
    button.disabled = running
    const job = exports.get(current().id)
    el('job').innerHTML = running
      ? '<progress max="100"></progress>'
      : job
        ? '<p style="margin-top:20px"><a class="button" download href="/studio-api/movie?id=' +
          job +
          '">Letzten Export laden</a></p>'
        : ''
  }
  function produce() {
    const p = current()
    const issues = review(p)
    dialog(
      'Produktion',
      '<p><b>' +
        esc(p.title) +
        '</b><br>' +
        p.scenes.length +
        ' Szenen · ' +
        (total(p) / FPS).toFixed(2) +
        ' s · 1080 × 1920 · 30 fps · ' + (p.scenes.some(s => s.sound) ? 'mit Ton' : 'stumm') + '</p><h3>Bildprüfung</h3>' +
        (issues.length
          ? '<ul>' + issues.map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul>'
          : '<p>Keine Hinweise zu Bildrand, Lesedauer oder leeren Szenen.</p>') +
        '<p class="hint">Der Export verwendet den aktuellen Schnitt. Du kannst währenddessen weiterarbeiten.</p><button id="render" class="accent">MP4 rendern</button><div id="job"></div><p id="msg"></p>',
    )
    const button = el('render') as HTMLButtonElement
    update()
    button.onclick = async () => {
      try {
        validate(p)
        button.disabled = true
        running = true
        const job = (await api('render?id=' + p.id, p)).job
        update()
        while (true) {
          const status = await api('status?id=' + job)
          if (status.state === 'failed') throw Error(status.error)
          if (status.state === 'done') break
          const bar = modal.querySelector('progress')
          if (bar) bar.value = status.progress
          await new Promise((resolve) => setTimeout(resolve, 700))
        }
        running = false
        exports.set(p.id, job)
        update()
        notify('MP4 ist bereit. Unter Exportieren herunterladen.')
      } catch (e) {
        running = false
        if (el('job')) {
          el('job').replaceChildren()
          update()
          error(e)
        } else notify(String(e))
      }
    }
  }
  return { projects, produce }
}
