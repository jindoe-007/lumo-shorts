import { assets, label, type Episode } from './project'
import { api, el, esc, input, notify } from './ui'

export function reviewPanel(p: Episode, index: number, pause: () => void, change: (edit: () => void) => void) {
  const shot = p.scenes[index]
  const sets = assets.filter(a => a.type === 'sets').sort((a,b) => label(a).localeCompare(label(b)))
  const cast = shot.layers.filter(l => l.type === 'cast').map(l => l.name)
  const panel = el('quick')
  panel.innerHTML = `
    <div class="qtitle"><small>Szene ${String(index+1).padStart(2,'0')} / ${p.scenes.length}</small>
      <h2>${esc(shot.name)}</h2><p>${esc(cast.join(' · '))}</p></div>
    <section><label>Untertitel<textarea id="subtitle" maxlength="150" rows="2"></textarea></label>
    ${shot.sound ? '<p>Ton bleibt unverändert.</p>' : ''}
    <label>Kulisse<select id="location">${sets.map(a => '<option value="'+esc(a.id)+'">'+esc(label(a))+'</option>').join('')}</select></label>
    <label>Bewegung<select id="pacing"><option value="">Original</option><option value="cutout">Cutout</option><option value="smooth">Flüssig</option></select></label>
    <button id="everywhere">Auf alle Szenen anwenden</button></section>
    <section><label>Regieauftrag<textarea id="direction" rows="2" maxlength="1200" placeholder="Was soll sich ändern?"></textarea></label>
    <p>Erstellt eine lokale Kopie für den Agentenchat.</p>
    <button id="brief">Auftrag kopieren</button><textarea id="manualBrief" aria-label="Auftrag zum Kopieren" readonly hidden></textarea></section>`
  input('location').value = shot.set
  input('pacing').value = shot.pacing ?? ''
  input('subtitle').value = shot.caption
  input('direction').value = shot.direction ?? ''
  panel.addEventListener("focusin", pause)
  input('location').onchange = e => {
    const set = (e.target as HTMLSelectElement).value
    change(() => {
      shot.set = set
      if (set !== 'harbour') {
        shot.zoom = Math.max(1, shot.zoom)
        shot.endZoom = Math.max(1, shot.endZoom)
      }
    })
  }
  input('pacing').onchange = () => {
    const mode = input('pacing').value
    change(() => {
      if (mode === 'cutout' || mode === 'smooth') shot.pacing = mode
      else delete shot.pacing
    })
  }
  el('everywhere').onclick = () => change(() => {
    for (const s of p.scenes) {
      if (shot.pacing) s.pacing = shot.pacing
      else delete s.pacing
    }
    notify('Bewegung für alle Szenen übernommen')
  })
  el('brief').onclick = async () => {
    const request = shot.direction?.trim()
    if (!request) return notify('Trage zuerst einen Regieauftrag ein.')
    const button = el('brief') as HTMLButtonElement
    const manual = el('manualBrief') as HTMLTextAreaElement
    button.disabled = true
    manual.hidden = true
    try {
      const { path } = await api('brief?id=' + p.id, p)
      const brief = `Lumo V2 · ${p.title}\nProjektkopie ${path} · Szene ${index+1} (${shot.id})\nErstelle eine editierbare Variante als neues V2-Projekt. Ändere nur diese Szene.\n${request}`
      if (!button.isConnected) return
      try {
        await navigator.clipboard.writeText(brief)
        notify('Auftrag mit Projektpfad kopiert')
      } catch {
        manual.hidden = false
        manual.value = brief
        manual.select()
        notify('Auftrag markiert. Bitte manuell kopieren.')
      }
    } catch (error) {
      notify(String(error))
    } finally {
      button.disabled = false
    }
  }
}
