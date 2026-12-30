import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { rmSync, appendFileSync, existsSync, readFileSync, mkdirSync, writeFileSync, renameSync } from 'node:fs'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('../', import.meta.url)))
const job = process.argv.find((a) => a.startsWith('--job='))?.slice(6)
if (job && !/^[a-f0-9-]{36}$/.test(job)) throw Error('Invalid job')
const fileArg = process.argv.find((a) => a.startsWith('--project='))?.slice(10)
const audioFile = 'output/voice-' + process.pid + '.pcm'
let createdAudio = false
const input = job ? 'output/' + job + '.json' : fileArg
const check = process.argv.includes('--verify')
const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  logLevel: 'error',
})
let browser, encoder
try {
  await server.listen()
  const origin = 'http://127.0.0.1:' + server.httpServer.address().port
  const executablePath =
    process.env.STUDIO_CHROMIUM ||
    [
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
    ].find(existsSync)
  browser = await chromium.launch({ executablePath })
  const page = await browser.newPage({ viewport: { width: 1360, height: 840 } })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.error(e)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.error(m.text())
    }
  })
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin === origin || url.protocol === 'data:' || url.protocol === 'blob:')
      return route.continue()
    errors.push('Unexpected request: ' + url.origin)
    return route.abort()
  })
  const episode = input && JSON.parse(readFileSync(input, "utf8"))
  if (input)
    await page.addInitScript(
      (p) => {
        window.initialEpisode = p
      },
      episode,
    )
  await page.goto(origin + '/editor.html?render')
  await page.waitForFunction(() => window.lumo || window.lumoError)
  if (await page.evaluate(() => window.lumoError))
    throw Error(await page.evaluate(() => window.lumoError))
  const { FPS, frameCount, starts } = await page.evaluate(() => window.lumo)
  const capture = async (frame, small = false) =>
    Buffer.from(
      await page.evaluate(
        async ({ frame, small }) => {
          await window.lumo.seek(frame)
          const source = document.querySelector('#film')
          if (!small) return source.toDataURL('image/jpeg', 0.965).split(',')[1]
          const copy = document.createElement('canvas')
          copy.width = 270
          copy.height = 480
          copy.getContext('2d').drawImage(source, 0, 0, 270, 480)
          return copy.toDataURL('image/png').split(',')[1]
        },
        { frame, small },
      ),
      'base64',
    )
  mkdirSync('public', { recursive: true })
  mkdirSync('output', { recursive: true })
  if (check) {
    const frames = [
      0, 63, 90, 96, 102, 110, 146, 181, 244, 252, 258, 268, 273, 280, 306, 338, 365, 393, 423, 479,
    ]
    const snapshots = new Map()
    for (const frame of frames) {
      const buf = await capture(frame, true)
      assert.ok(buf.length > 15000, 'Unexpected blank frame ' + frame)
      snapshots.set(frame, buf)
      writeFileSync('output/frame-' + frame + '.png', buf)
    }
    for (const frame of [...frames].reverse())
      assert.ok((await capture(frame, true)).equals(snapshots.get(frame)), 'Unstable frame ' + frame)
    console.log('Verified', frames.length, 'frames in both directions,', starts.length, 'shots')
    await page.goto(origin + '/editor.html?pilot')
    await page.waitForFunction(() => window.lumo || window.lumoError)
    if (await page.evaluate(() => window.lumoError))
      throw Error(await page.evaluate(() => window.lumoError))
    await page.screenshot({ path: 'output/studio.png' })
    const value = () => page.inputValue('#scrub')
    await page.locator('#clips .clip').nth(5).click()
    assert.equal(Number(await value()), starts[5])
    await page.keyboard.press('ArrowRight')
    assert.equal(Number(await value()), starts[5] + 1)
    await page.click('#before')
    assert.equal(Number(await value()), starts[5])
    await page.click('#play')
    await page.waitForFunction((f) => Number(document.querySelector('#scrub').value) > f, starts[5])
    await page.click('#play')
    await page.click('#loop')
    assert.equal(await page.getAttribute('#loop', 'aria-pressed'), 'true')
    await page.locator('#clips .clip').first().click()
    await page.setViewportSize({ width: 390, height: 844 })
    await page.screenshot({ path: 'output/mobile.png' })
    await page.locator('#clips .clip').last().click()
    assert.equal(Number(await value()), starts.at(-1))
    console.log('Verified transport, playback, shot navigation and mobile controls')
  } else {
    const file = job
        ? 'output/' + job + '.mp4'
        : fileArg
          ? 'output/project-' + Date.now() + '.mp4'
          : 'public/die-letzte-pommes.mp4',
      tmp = 'output/work-' + process.pid + '.mp4'
    const hasSound = episode && episode.scenes.some(s => s.sound)
    if (hasSound) {
      writeFileSync(audioFile, '', { flag: 'wx' })
      createdAudio = true
      const samples = 44100 / FPS
      for (const shot of episode.scenes) {
        const pcm = Buffer.alloc(shot.frames * samples * 2)
        if (shot.sound) {
          assert.match(shot.sound, /^step[0-8]$/)
          // Bundled clips are canonical 44-byte WAV headers followed by mono PCM.
          const src = readFileSync('public/oz/' + shot.sound + '.wav').subarray(44)
          const [offset, , rate = 1] = shot.range ?? [0]
          for (let i = 0; i < pcm.length / 2; i++) {
            const at = 2 * Math.floor(offset * samples + i * rate)
            if (at >= 0 && at + 2 <= src.length) pcm.writeInt16LE(src.readInt16LE(at), 2 * i)
          }
        }
        appendFileSync(audioFile, pcm)
      }
    }
    encoder = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-framerate',
        String(FPS),
        '-vcodec',
        'mjpeg',
        '-i',
        'pipe:0',
        ...(hasSound ? ['-f','s16le','-ar','44100','-ac','1','-i',audioFile,'-map','0:v:0','-map','1:a:0','-c:a','aac','-b:a','160k'] : ['-an']),
        '-vcodec',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '18',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        tmp,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const done = once(encoder, 'close')
    encoder.stdin.on('error', (err) => errors.push(err.message))
    for (let i = 0; i < frameCount; i++) {
      if (errors.length || encoder.exitCode !== null) throw Error(errors.join(', ') || 'FFmpeg stopped')
      const data = await capture(i)
      if (!encoder.stdin.write(data)) await Promise.race([once(encoder.stdin, 'drain'), done])
      if (i % 15 === 0) console.log(i, '/', frameCount)
    }
    encoder.stdin.end()
    assert.equal((await done)[0], 0)
    const { streams } = JSON.parse(
      execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', tmp]),
    )
    assert.equal(streams.length, hasSound ? 2 : 1)
    if (hasSound) assert.equal(streams[1].codec_name, 'aac')
    const [s] = streams
    assert.deepEqual(
      [s.codec_name, s.width, s.height, Number(s.nb_frames), s.avg_frame_rate],
      ['h264', 1080, 1920, frameCount, FPS + '/1'],
    )
    assert.deepEqual(errors, [])
    renameSync(tmp, file)
    console.log(file, s.duration, hasSound ? 's, AAC' : 's, no audio')
  }
  assert.deepEqual(errors, [])
} finally {
  if (createdAudio) rmSync(audioFile, { force: true })
  if (encoder?.exitCode === null) encoder.kill()
  await browser?.close()
  await server.close()
}
