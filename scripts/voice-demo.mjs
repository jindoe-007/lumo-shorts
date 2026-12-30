import { speech, moods } from './voices.mjs'
import { writeFileSync, mkdirSync } from 'node:fs'
mkdirSync('public/voices', { recursive: true })
for (const speaker of ['grant', 'june'])
  for (const mood of Object.keys(moods)) {
    const data = await speech(process.cwd(), {
      speaker,
      mood,
      text: "I can't believe you just did that.",
    })
    writeFileSync('public/voices/' + speaker + '-' + mood + '.wav', data)
    console.log(speaker, mood, data.length)
  }
