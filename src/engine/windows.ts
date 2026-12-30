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
      '</h2><button id="dismiss" aria-label="Close">×</button></div>' +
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
      'New Episode',
      '<label>Title<input id="newTitle" maxlength="100" placeholder="Episode title"></label><label>Scenes from text<textarea rows="7" id="script" placeholder="One line per scene"></textarea></label><p class="hint">Optional pipe-separated fields per line:<br>Action | Caption | Set ID | Characters or Props | Seconds</p><p class="hint">Leave blank for a single empty scene. The local importer parses fields literally.</p><div class="row"><button id="example">Insert Example</button><button class="accent" id="create">Create Episode</button></div><p id="msg"></p>',
    )
    el('example').onclick = () => {
      input('newTitle').value = 'The Coffee Break'
      input('script').value = [
        'The Announcement | We save time starting today. | newsStudio | June | 2.5',
        'The Team Waits | Who made the coffee? | livingroom | Grant, June | 3',
        'The Punchline | The machine takes the break now. | kitchenTable | Grant, coffeeMug | 3',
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
      'Projects',
      '<div class="row"><button id="new" class="accent">+ New Episode</button><button id="clone">Duplicate</button></div><div class="row"><button id="backup">Save JSON</button><button id="import">Open JSON</button></div><input hidden type="file" id="file" accept=".json"><hr><h3>Saved Episodes</h3><div id="shelf"></div><hr><button id="original">The Last Fry · Editable Copy</button><p class="hint" style="margin-top:12px">Saving writes the episode to the local projects folder. Switching replaces your current draft — use Undo to return.</p><p id="msg"></p>',
    )
    el('new').onclick = create
    el('clone').onclick = () =>
      load({
        ...structuredClone(current()),
        id: uid(),
        title: current().title.slice(0, 90) + ' · Copy',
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
      if (!list.length) shelf.innerHTML = '<p class="hint">No saved episodes yet</p>'
      for (const { id, title, count } of list) {
        const row = document.createElement('div')
        row.className = 'row'
        row.innerHTML =
          '<button class="entry">' +
          esc(title) +
          ' · ' +
          count +
          '</button><button class="mini">Archive</button>'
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
          '">Download Last Export</a></p>'
        : ''
  }
  function produce() {
    const p = current()
    const issues = review(p)
    dialog(
      'Export',
      '<p><b>' +
        esc(p.title) +
        '</b><br>' +
        p.scenes.length +
        ' scenes · ' +
        (total(p) / FPS).toFixed(2) +
        ' s · 1080 × 1920 · 30 fps · ' + (p.scenes.some(s => s.sound) ? 'with audio' : 'silent') + '</p><h3>Visual Check</h3>' +
        (issues.length
          ? '<ul>' + issues.map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul>'
          : '<p>No framing, reading-time, or empty-scene warnings.</p>') +
        '<p class="hint">Exports the current cut locally. You can keep editing while rendering.</p><button id="render" class="accent">Render MP4</button><div id="job"></div><p id="msg"></p>',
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
        notify('MP4 is ready. Download it under Export.')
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
