import {
  canEncodeVideo,
  canEncodeAudio,
  Mp4OutputFormat,
  WebMOutputFormat,
  BufferTarget,
  CanvasSource,
  AudioBufferSource,
  Output,
} from 'mediabunny'
import { freshScore, voice, mixTake } from '../../../soundtrack/src/scoring.js'
import { makeShot, projectFile, stockStory } from '../../../soundtrack/src/timeline.js'
import { waveFile } from '../../../soundtrack/src/house.js'
import { drawFlight } from '../engines/night.js'
import { label, rect, dot, roundedClip, line, paper, clamp } from '../ui.js'
import {
  commandText,
  starCount,
  rows,
  stepSeconds as beat,
  leadSeconds as lead,
  starNotes,
} from '../engines/airmail.js'

const turn = () => new Promise((done) => setTimeout(done, 0))
const sec = 8
export const xy = (x, y) => [102 + x * 99, 128 + y * 70]
export const point = (x, y) => [Math.round((x - 102) / 99), Math.round((y - 128) / 70)]
const gold = '#FFE991',
  green = '#81FFDE'
export function art(
  canvas,
  map,
  frames,
  progress,
  clock,
  { ride = false, design = false, repaint, cinema = null, finish = false, hover = null } = {},
) {
  const a = clamp(progress, 0, frames.length - 1),
    i = Math.ceil(a),
    f = i === 0 ? 1 : a - i + 1
  const state = frames[i],
    prev = frames[Math.max(0, i - 1)]
  const m = { ...map, id: map.wind ? 'B04' : 'B01', room: true, film: cinema }
  const is3 = drawFlight(canvas, m, state, prev, f, frames, clock, design, ride || !!cinema, repaint)
  if (cinema) return is3
  const c = canvas.getContext('2d')
  c.save()
  c.setTransform(canvas.width / 1100, 0, 0, canvas.height / 646, 0, 0)
  const at = f < 0.84 ? prev : state
  if (!ride) {
    for (let j = 0; j < 5; j++) {
      const y = xy(0, j)[1]
      if (design) {
        rect(c, 155, y - 34, 887, 68, 8, '#070b1836')
        for (let k = 1; k <= 9; k++) {
          let x = xy(k, j)[0]
          c.strokeStyle = hover?.[0] === k && hover[1] === j ? '#ffd795' : '#f8efff47'
          c.lineWidth = 2
          c.beginPath()
          c.roundRect(x - 47, y - 33, 94, 66, 8)
          c.stroke()
        }
      }
      rect(c, 7, y - 20, 56, 40, 16, '#081331d9')
      label(c, rows[j], 35, y, 22, '#e1f6ff', 'center', 660)
    }
  }
  rect(c, 27, 24, 259, 52, 24, '#030e29d4')
  label(c, '★', 57, 50, 29, gold, 'center')
  label(c, at.stars + ' / ' + starCount(map), 88, 51, 24, '#fff5c7')
  label(c, '護盾 ' + at.shield, 182, 51, 21, green)
  if (map.wind) {
    rect(c, 310, 24, 217, 52, 24, '#030e29d4')
    label(c, '↑    第 3、6、9 格', 418, 51, 21, '#a9fcec', 'center')
  }
  if (!ride) {
    label(c, '終點', 994, 51, 22, green, 'center')
  }
  if (design) {
    rect(c, 294, 545, 518, 56, 27, '#070e28cf')
    label(c, '點按或掃過格子來佈置航道。', 550, 574, 25, 'white', 'center')
    c.restore()
    return is3
  }
  const cells = frames.slice(1),
    y = 594
  rect(c, 25, 543, 1050, 80, 20, '#07102cbb')
  label(c, '音高', 83, y - 10, 21, '#AABADA', 'center')
  for (let j = 1; j <= 9; j++) {
    let x = xy(j, 0)[0],
      played = j <= at.x
    const value = cells[j - 1]
    if (j === at.x) rect(c, x - 39, 558, 78, 50, 15, '#8deed22e')
    if (value && played && value.note != null) label(c, rows[value.land], x, y - 11, 27, gold, 'center', 770)
    else if (value && played) label(c, '–', x, y - 11, 25, green, 'center')
    else dot(c, x, y - 10, 4, '#74849c')
  }
  if (finish && state.end === '到達') {
    c.save()
    c.globalCompositeOperation = 'screen'
    for (let j = 0; j < 115; j++) {
      const t = Math.sin(j * 1.35 + clock) * 0.4 + 0.57,
        x = ((j * 293.17) % 1090) + 4,
        v = ((522 + j * 61.3 + 32 * clock) % 540) + 10
      c.fillStyle = ['#ffcf66', '#fff0be', '#8cebee', '#d9c6ff'][j % 4]
      c.globalAlpha = t
      c.translate(x, v)
      c.rotate(j + clock)
      c.fillRect(-2, -4, 5, 10)
      c.rotate(-j - clock)
      c.translate(-x, -v)
    }
    c.restore()
  }
  c.restore()
  return is3
}

export function soundPlan(frames) {
  const score = freshScore()
  const a = score.takes[0],
    b = score.takes[1]
  a.gain = 0
  b.gain = 45
  for (const { at, k } of starNotes(frames)) {
    a.hits.push({ k, g: 82, at })
    b.hits.push({ k: k - 6, g: 80, at })
  }
  return score
}
const rate = 48000
export function soundtrack(frames) {
  const l = new Float32Array(rate * sec),
    r = new Float32Array(l.length)
  mixTake(l, r, rate, soundPlan(frames).takes[0])
  return { l, r, rate }
}
export function wave(track) {
  return new Blob([waveFile(track)], { type: 'audio/wav' })
}
let ac, active
const pool = new Map()
export function awake() {
  try {
    ac ??= new (window.AudioContext || window.webkitAudioContext)()
    if (ac.state === 'suspended') ac.resume().catch(() => {})
  } catch {}
  return ac
}
export function off() {
  if (active) {
    try {
      active.stop()
    } catch {}
    active = null
  }
}
function soundBuffer(raw) {
  const b = ac.createBuffer(2, raw.l.length, raw.rate)
  b.copyToChannel(raw.l, 0)
  b.copyToChannel(raw.r, 1)
  return b
}
export function ring(k, volume = 0.73) {
  if (!awake()) return
  if (!pool.has(k)) pool.set(k, soundBuffer(voice(k, rate)))
  const src = ac.createBufferSource(),
    gain = ac.createGain()
  src.buffer = pool.get(k)
  gain.gain.value = volume
  src.connect(gain).connect(ac.destination)
  src.onended = () => {
    src.disconnect()
    gain.disconnect()
  }
  src.start()
}
export function playTrack(raw, from = 0) {
  off()
  if (!awake()) return
  const src = ac.createBufferSource()
  src.buffer = soundBuffer(raw)
  src.connect(ac.destination)
  src.onended = () => src.disconnect()
  active = src
  src.start(0, from)
}
export function filmFrame(canvas, map, frames, t) {
  const x = clamp((t - lead) / beat, 0, 9)
  return art(canvas, map, frames, x, t, {
    cinema: { t, eye: t < 1.62 ? 0 : t < 3.89 ? 1 : t < 6.09 ? 2 : 3 },
  })
}
export async function encode(canvas, map, frames, track, progress, alive) {
  const w = 1920,
    h = 1080,
    fps = 24,
    target = new BufferTarget()
  let video = '',
    audio = ''
  for (const [vc, ac] of [
    ['avc', 'aac'],
    ['vp9', 'opus'],
  ]) {
    try {
      if (
        (await canEncodeVideo(vc, { width: w, height: h, bitrate: 65e5, frameRate: fps })) &&
        (await canEncodeAudio(ac, { sampleRate: rate, numberOfChannels: 2, bitrate: 16e4 }))
      ) {
        video = vc
        audio = ac
        break
      }
    } catch {}
  }
  if (!video) throw Error('這個瀏覽器不支援本機影片編碼。仍可下載聲軌，或把分鏡工程帶到 012。')
  const mp4 = video === 'avc',
    out = new Output({
      format: mp4 ? new Mp4OutputFormat({ fastStart: 'in-memory' }) : new WebMOutputFormat(),
      target,
    })
  const ctx = paper(w, h)
  const videoSource = new CanvasSource(ctx.canvas, { codec: video, bitrate: 65e5, keyFrameInterval: 2 }),
    sound = new AudioBufferSource({ codec: audio, bitrate: 16e4 })
  out.addVideoTrack(videoSource, { frameRate: fps })
  out.addAudioTrack(sound)
  if (!awake()) throw Error('裝置無法建立音訊，請試用分鏡工程。')
  const check = () => {
    if (!alive()) throw new DOMException('已取消', 'AbortError')
  }
  try {
    check()
    await out.start()
    await sound.add(soundBuffer(track))
    sound.close()
    for (let i = 0; i < fps * sec; i++) {
      check()
      filmFrame(canvas, map, frames, i / fps)
      const d = canvas.height - (canvas.width * 9) / 16
      ctx.drawImage(canvas, 0, d / 2, canvas.width, canvas.height - d, 0, 0, w, h)
      await videoSource.add(i / fps, 1 / fps, { keyFrame: i % (fps * 2) === 0 })
      if (i % 2 === 0) {
        progress(Math.round((100 * (i + 1)) / (sec * fps)))
        await turn()
      }
    }
    check()
    videoSource.close()
    await out.finalize()
    if (!target.buffer || target.buffer.byteLength < 8192) throw Error('請用另一部裝置匯出，或下載分鏡工程。')
    const ext = mp4 ? 'mp4' : 'webm'
    return { blob: new Blob([target.buffer], { type: 'video/' + ext }), ext }
  } catch (error) {
    if (out.state === 'started') await out.cancel().catch(() => {})
    throw error
  }
}
export function mvProject(files, frames) {
  const p = stockStory(0, 'swing-a')
  p.title = '夜航紙鳥'
  p.score = soundPlan(frames)
  p.shots = files.map((_, i) => makeShot('u' + (i + 1), sec / files.length))
  p.note = '甲版只用鐘琴演奏星星。乙版保持同一段旋律，改用木琴並加入配樂。試將其中一個聲音移至換鏡之前。'
  return projectFile(
    p,
    Object.fromEntries(
      files.map((blob, i) => [
        'u' + (i + 1),
        { blob, name: 'Flight-' + (i + 1) + '.' + blob.type.split('/').at(-1) },
      ]),
    ),
  )
}
export async function stills(canvas, map, frames) {
  const files = []
  for (let i = 0; i < 8; i++) {
    filmFrame(canvas, map, frames, i + 0.65)
    const f = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.91))
    if (!f) throw Error('未能產生分鏡。')
    files.push(f)
  }
  return mvProject(files, frames)
}
