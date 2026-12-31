import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { Mp3Encoder } from '@breezystack/lamejs'

const SAMPLE_RATE = 44100
const CLIPS = [
    { name: '#STAGE', file: 'stage.mp3', duration: 0.34, notes: [330, 440, 554], type: 'rise' },
    { name: '#PERFECT', file: 'perfect.mp3', duration: 0.19, notes: [880, 1320], type: 'bright' },
    { name: '#GREAT', file: 'great.mp3', duration: 0.17, notes: [660, 990], type: 'bright' },
    { name: '#GOOD', file: 'good.mp3', duration: 0.14, notes: [523], type: 'soft' },
    { name: '#HOLD', file: 'hold.mp3', duration: 0.72, notes: [440], type: 'loop' },
]

function crc32(buffer) {
    let crc = 0xffffffff
    for (const byte of buffer) {
        crc ^= byte
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
}

function encodeMp3(clip) {
    const count = Math.floor(SAMPLE_RATE * clip.duration)
    const pcm = new Int16Array(count)
    for (let i = 0; i < count; i++) {
        const t = i / SAMPLE_RATE
        const progress = i / count
        let envelope
        if (clip.type === 'loop') {
            // A steady, low-amplitude sustain with a short fade at each edge for clean looping.
            const edge = Math.min(1, progress * 18, (1 - progress) * 18)
            envelope = 0.34 * edge
        } else {
            envelope = Math.min(1, t / 0.012) * Math.exp(-t * (clip.type === 'bright' ? 12 : 8))
        }
        let sample = 0
        for (let n = 0; n < clip.notes.length; n++) {
            const frequency = clip.notes[n] * (clip.type === 'rise' ? 1 + progress * 0.08 : 1)
            const weight = n === 0 ? 1 : 0.42 / n
            sample += Math.sin(2 * Math.PI * frequency * t) * weight
            if (clip.type === 'bright') sample += 0.16 * Math.sin(2 * Math.PI * frequency * 2 * t) * weight
        }
        if (clip.type === 'rise') sample *= 0.7 + progress * 0.3
        pcm[i] = Math.max(-32768, Math.min(32767, Math.round(sample * envelope * 11500)))
    }

    const encoder = new Mp3Encoder(1, SAMPLE_RATE, 128)
    const chunks = []
    for (let offset = 0; offset < pcm.length; offset += 1152) {
        const part = pcm.subarray(offset, Math.min(offset + 1152, pcm.length))
        const encoded = encoder.encodeBuffer(part)
        if (encoded.length) chunks.push(Buffer.from(encoded))
    }
    const tail = encoder.flush()
    if (tail.length) chunks.push(Buffer.from(tail))
    const mp3 = Buffer.concat(chunks)
    if (mp3.length < 100 || !(mp3[0] === 0xff && (mp3[1] & 0xe0) === 0xe0)) {
        throw new Error('MP3 encoder did not produce a valid MPEG audio frame for ' + clip.file)
    }
    return mp3
}

function zipStore(files) {
    const local = []
    const central = []
    let offset = 0
    for (const [name, bytes] of files) {
        const filename = Buffer.from(name, 'utf8')
        const crc = crc32(bytes)
        const header = Buffer.alloc(30)
        header.writeUInt32LE(0x04034b50, 0)
        header.writeUInt16LE(20, 4)
        header.writeUInt16LE(0x0800, 6)
        header.writeUInt16LE(0, 8)
        header.writeUInt32LE(crc, 14)
        header.writeUInt32LE(bytes.length, 18)
        header.writeUInt32LE(bytes.length, 22)
        header.writeUInt16LE(filename.length, 26)
        local.push(header, filename, bytes)

        const entry = Buffer.alloc(46)
        entry.writeUInt32LE(0x02014b50, 0)
        entry.writeUInt16LE(20, 4)
        entry.writeUInt16LE(20, 6)
        entry.writeUInt16LE(0x0800, 8)
        entry.writeUInt16LE(0, 10)
        entry.writeUInt32LE(crc, 16)
        entry.writeUInt32LE(bytes.length, 20)
        entry.writeUInt32LE(bytes.length, 24)
        entry.writeUInt16LE(filename.length, 28)
        entry.writeUInt32LE(offset, 42)
        central.push(entry, filename)
        offset += header.length + filename.length + bytes.length
    }
    const centralBytes = Buffer.concat(central)
    const end = Buffer.alloc(22)
    end.writeUInt32LE(0x06054b50, 0)
    end.writeUInt16LE(files.length, 8)
    end.writeUInt16LE(files.length, 10)
    end.writeUInt32LE(centralBytes.length, 12)
    end.writeUInt32LE(offset, 16)
    return Buffer.concat([...local, centralBytes, end])
}

export async function generateEffect(output = join('source', 'effects', 'yemer-neon')) {
    const clips = CLIPS.map(clip => ({ ...clip, audio: encodeMp3(clip) }))
    const audioZip = zipStore(clips.map(clip => [clip.file, clip.audio]))
    const data = { clips: CLIPS.map(({ name, file }) => ({ name, filename: file })) }
    await mkdir(output, { recursive: true })
    const thumbnail = Buffer.from(
        'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/nWQAAAAASUVORK5CYII=',
        'base64',
    )
    await Promise.all([
        writeFile(join(output, 'item.json'), JSON.stringify({
            version: 5,
            title: { en: 'YEMER RHYTHM — Neon Sounds' },
            subtitle: { en: 'Original Mania sound effects' },
            author: { en: 'YEMER' },
            tags: [],
        }, null, 2) + '\n'),
        writeFile(join(output, 'data.json'), JSON.stringify(data, null, 2) + '\n'),
        writeFile(join(output, 'audio.zip'), audioZip),
        writeFile(join(output, 'thumbnail.png'), thumbnail),
    ])
    return {
        output,
        clips: clips.map(({ name, file, audio }) => ({ name, file, bytes: audio.length })),
        archiveBytes: audioZip.length,
    }
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) {
    console.log(JSON.stringify(await generateEffect(process.argv[2]), null, 2))
}
