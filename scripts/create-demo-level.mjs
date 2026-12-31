import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Mp3Encoder } from '@breezystack/lamejs'
import { convertOsuManiaChart } from '../src/charts.js'
import { buildSonolusLevel } from '../src/level.js'

const bpm = 120
const beatMs = 30000
const notes = []
const xs = [64, 192, 320, 448]
for (let beat = 0; beat < 48; beat++) {
  const lane = (beat * 3 + Math.floor(beat / 4)) % 4
  notes.push([xs[lane], beat * 500])
  if (beat % 4 === 1 || beat % 4 === 3) notes.push([xs[(lane + 2) % 4], beat * 500 + 250])
}
const osu = [
  'osu file format v14', '',
  '[General]', 'AudioFilename: bgm.mp3', 'AudioLeadIn: 0', 'PreviewTime: 5000', 'Mode: 3', '',
  '[Metadata]', 'Title:Anime Opening #1 - First Light', 'TitleUnicode:Anime Opening #1 - First Light',
  'Artist:YEMER RHYTHM', 'ArtistUnicode:YEMER RHYTHM', 'Creator:YEMER', 'Version:Easy 4K', '',
  '[Difficulty]', 'HPDrainRate:5', 'CircleSize:4', 'OverallDifficulty:4', 'ApproachRate:5',
  'SliderMultiplier:1.4', 'SliderTickRate:1', '',
  '[TimingPoints]', '0,500,4,2,0,100,1,0', '',
  '[HitObjects]',
  ...notes.map(([x, time]) => [x, 192, time, 1, 0, '0:0:0:0:'].join(',')),
].join('\n') + '\n'

const converted = convertOsuManiaChart(osu, 0)
const level = buildSonolusLevel({
  name: 'anime-opening-01',
  title: 'Anime Opening #1 — First Light',
  artists: 'YEMER RHYTHM',
  author: 'YEMER',
  rating: 1,
  levelData: converted.levelData,
})

// Original synthesized instrumental: bright arpeggio, warm chord pad and bass.
const rate = 44100
const pcm = new Int16Array(rate * 24)
const melody = [261.63,293.66,329.63,392,440,493.88,523.25,587.33]
const phrase = [0,2,4,2,3,4,6,4,2,4,7,6,4,2,3,2,0,2,4,7,6,4,3,2,4,6,7,6,4,3,2,4,5,4,2,4,6,7,6,4,3,2,0,2,4,3,2,0]
const chords = [[130.81,164.81,196],[110,130.81,164.81],[87.31,130.81,174.61],[98,146.83,196]]
for (let i = 0; i < pcm.length; i++) {
  const t = i / rate
  const beat = t * 2
  const b = Math.min(47, Math.floor(beat))
  const f = beat - Math.floor(beat)
  const env = Math.min(1, f * 12, (1 - f) * 8)
  const root = chords[Math.floor(b / 4) % 4]
  const lead = Math.sin(2 * Math.PI * melody[phrase[b]] * t) * env
    + 0.2 * Math.sin(2 * Math.PI * melody[phrase[b]] * 2 * t) * env
  const pad = root.reduce((s, hz) => s + Math.sin(2 * Math.PI * hz * t) * 0.08, 0)
  const bass = Math.sin(2 * Math.PI * root[0] / 2 * t) * 0.28
  pcm[i] = Math.max(-32768, Math.min(32767, Math.round((lead * 0.48 + pad + bass) * 17000)))
}
const encoder = new Mp3Encoder(1, rate, 160)
const chunks = []
for (let i = 0; i < pcm.length; i += 1152) {
  const block = encoder.encodeBuffer(pcm.subarray(i, Math.min(i + 1152, pcm.length)))
  if (block.length) chunks.push(Buffer.from(block))
}
const tail = encoder.flush()
if (tail.length) chunks.push(Buffer.from(tail))
if (tail.length) chunks.push(Buffer.from(tail))
const audio = Buffer.concat(chunks)
if (audio.length < 100 || audio[0] !== 0xff) throw new Error('MP3 original inválido')

// A simple valid PNG cover with a purple/blue gradient.
const { deflateSync } = await import('node:zlib')
const width = 256, height = 256
const raw = Buffer.alloc((width * 4 + 1) * height)
for (let y = 0; y < height; y++) {
  const row = y * (width * 4 + 1)
  raw[row] = 0
  for (let x = 0; x < width; x++) {
    const i = row + 1 + x * 4
    const glow = Math.max(0, 1 - Math.hypot(x - 128, y - 128) / 190)
    raw[i] = 20 + Math.round(55 * glow)
    raw[i+1] = 8 + Math.round(24 * glow)
    raw[i+2] = 45 + Math.round(180 * glow)
    raw[i+3] = 255
  }
}
function crc32(buf) {
  let c = 0xffffffff
  for (const b of buf) { c ^= b; for (let k=0;k<8;k++) c=(c>>>1)^(c&1?0xedb88320:0) }
  return (c ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const n=Buffer.from(type), out=Buffer.alloc(data.length+12)
  out.writeUInt32BE(data.length,0); n.copy(out,4); data.copy(out,8)
  out.writeUInt32BE(crc32(out.subarray(4,8+data.length)),8+data.length)
  return out
}
const ihdr=Buffer.alloc(13); ihdr.writeUInt32BE(width,0); ihdr.writeUInt32BE(height,4); ihdr[8]=8; ihdr[9]=6
const cover=Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ihdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])

const dir=join('source','levels',level.name)
await mkdir(dir,{recursive:true})
const item={
  ...level.item,
  useSkin:{useDefault:false,value:'yemer-original'},
  useBackground:{useDefault:false,value:'yemer-neon'},
  useEffect:{useDefault:false,value:'yemer-neon'},
  useParticle:{useDefault:false,value:'yemer-neon'},
}
await Promise.all([
  writeFile(join(dir,'item.json'),JSON.stringify(item,null,2)+'\n'),
  writeFile(join(dir,'data.json'),JSON.stringify(level.data)+'\n'),
  writeFile(join(dir,'cover.png'),cover),
  writeFile(join(dir,'bgm.mp3'),audio),
])
console.log(JSON.stringify({status:'created',name:level.name,lanes:converted.lanes,notes:converted.noteCount,durationSeconds:24,bpm:120,audioBytes:audio.length,coverBytes:cover.length},null,2))
