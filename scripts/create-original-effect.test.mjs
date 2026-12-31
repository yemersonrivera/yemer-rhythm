import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { generateEffect } from './create-original-effect.mjs'

const REQUIRED = ['#STAGE', '#PERFECT', '#GREAT', '#GOOD', '#HOLD']
function crc32(buffer) {
    let crc = 0xffffffff
    for (const byte of buffer) {
        crc ^= byte
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0)
    }
    return (crc ^ 0xffffffff) >>> 0
}
function readStoredZip(bytes) {
    const entries = new Map()
    let offset = 0
    while (bytes.readUInt32LE(offset) === 0x04034b50) {
        const crc = bytes.readUInt32LE(offset + 14)
        const size = bytes.readUInt32LE(offset + 18)
        const nameLength = bytes.readUInt16LE(offset + 26)
        const extraLength = bytes.readUInt16LE(offset + 28)
        const nameStart = offset + 30
        const name = bytes.toString('utf8', nameStart, nameStart + nameLength)
        const dataStart = nameStart + nameLength + extraLength
        const data = bytes.subarray(dataStart, dataStart + size)
        assert.equal(crc32(data), crc, 'ZIP entry CRC mismatch')
        entries.set(name, data)
        offset = dataStart + size
    }
    assert.equal(bytes.readUInt32LE(offset), 0x02014b50)
    return entries
}

test('generates original Sonolus Mania sound effects as real MP3 clips', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'yemer-effect-'))
    try {
        const result = await generateEffect(dir)
        assert.equal(result.clips.length, 5)
        const item = JSON.parse(await readFile(join(dir, 'item.json'), 'utf8'))
        const data = JSON.parse(await readFile(join(dir, 'data.json'), 'utf8'))
        const archive = await readFile(join(dir, 'audio.zip'))
        const thumbnail = await readFile(join(dir, 'thumbnail.png'))
        assert.equal(item.version, 5)
        for (const field of ['title', 'subtitle', 'author']) {
            assert.equal(typeof item[field]?.en, 'string')
            assert.ok(item[field].en.length > 0)
        }
        assert.ok(Array.isArray(item.tags))
        assert.deepEqual(data.clips.map(clip => clip.name), REQUIRED)
        const entries = readStoredZip(archive)
        assert.equal(entries.size, 5)
        for (const clip of data.clips) {
            const mp3 = entries.get(clip.filename)
            assert.ok(mp3 && mp3.length > 100, 'missing MP3 '+clip.filename)
            assert.equal(mp3[0], 0xff)
            assert.equal(mp3[1] & 0xe0, 0xe0)
        }
        assert.equal(archive.readUInt32LE(0), 0x04034b50)
        assert.equal(archive.readUInt32LE(archive.length - 22), 0x06054b50)
        assert.equal(thumbnail.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    } finally {
        await rm(dir, { recursive: true, force: true })
    }
})
