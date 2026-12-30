export const el = (id: string) => document.getElementById(id)!
export const input = (id: string) => el(id) as HTMLInputElement
export const esc = (str: string) =>
  str.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
let timer = 0
export function notify(text: string) {
  const box = el('toast')
  box.hidden = false
  box.textContent = text
  clearTimeout(timer)
  timer = window.setTimeout(() => (box.hidden = true), 3200)
}
export async function api(path: string, body?: unknown) {
  const res = await fetch(
    '/studio-api/' + path,
    body
      ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }
      : {},
  )
  const data = await res.json()
  if (!res.ok) throw Error(data.error || 'Server nicht verfügbar.')
  return data
}
