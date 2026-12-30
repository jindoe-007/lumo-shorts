import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
const voices = { grant: ['AmericanMale', 32519], june: ['AmericanFemale', 32581] }
export const moods = {
  neutral: {},
  happy: { 'emotions.happy': 4 },
  angry: { 'emotions.angry': 4 },
  scared: { 'emotions.scared': 8 },
  whisper: { 'delivery.whisper': 2.6 },
}
export async function speech(root, { speaker, mood, text }) {
  if (
    !Object.hasOwn(voices, speaker) ||
    !Object.hasOwn(moods, mood) ||
    typeof text !== 'string' ||
    !text.trim() ||
    text.length > 280
  )
    throw Error('Stimme, Stimmung oder Text ungültig.')
  const [name, seed] = voices[speaker]
  const embedding = readFileSync(
    resolve(root, '.voice/zonos/assets/default_voices/' + name + '.embedding.npy'),
    'base64',
  )
  const controls = speaker === 'grant' && mood === 'happy' ? { 'emotions.happy': 2.3 } : moods[mood]
  const response = await fetch('http://127.0.0.1:1919/v2/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      speaker_embedding_base64: embedding,
      speaker_mode: 'embedding',
      seed:
        mood === 'whisper' || (speaker === 'grant' && ['happy', 'scared'].includes(mood)) ? 1978 : seed,
      controls,
      text: text.trim(),
      stream: false,
      format: 'wav',
      language: 'en_us',
      decoder: 'full_mr',
    }),
    signal: AbortSignal.timeout(120000),
  })
  if (!response.ok) throw Error((await response.text()).slice(0, 320))
  const data = Buffer.from(await response.arrayBuffer())
  if (data.toString('ascii', 0, 4) !== 'RIFF' || data.length < 2000) throw Error('Keine gültige Tonspur')
  return data
}
