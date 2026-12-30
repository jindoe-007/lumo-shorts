import { speech } from './voices.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('output', { recursive: true })
const lines = [
  ['grant', 'neutral', 'June, did you eat the last fry?'],
  ['june', 'whisper', "Don't move. He's watching us."],
  ['grant', 'scared', 'Who is watching us?'],
  ['june', 'neutral', 'The seagull. On your head.'],
  ['grant', 'angry', 'Hey! Give me back my fry!'],
  ['june', 'happy', "Oh, look! He's bringing friends!"],
]
for (const [i, [speaker, mood, text]] of lines.entries()) {
  const data = await speech(process.cwd(), { speaker, mood, text })
  writeFileSync('output/line-' + i + '.wav', data)
  console.log(i, data.length)
}
import { execFileSync } from 'node:child_process'
const inputs = lines.flatMap((_, i) => ['-i', 'output/line-' + i + '.wav'])
const filters = lines
  .map(
    (_, i) =>
      '[' +
      i +
      ':a]silenceremove=start_periods=1:start_duration=0.01:start_threshold=-52dB:start_silence=0.09,apad=pad_dur=0.10[a' +
      i +
      ']',
  )
  .join(';')
execFileSync('ffmpeg', [
  '-v',
  'error',
  '-y',
  ...inputs,
  '-filter_complex',
  filters + ';' + lines.map((_, i) => '[a' + i + ']').join('') + 'concat=n=6:v=0:a=1[out]',
  '-map',
  '[out]',
  '-b:a',
  '192k',
  'public/voices/dialog.mp3',
])
