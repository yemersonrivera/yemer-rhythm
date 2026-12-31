import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { generateBackground } from './create-original-background.mjs'

test('generates an original Sonolus background resource set', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'yemer-background-'))
    try {
        const result = await generateBackground(dir)
        assert.deepEqual(result.image, [640, 360])
        const item = JSON.parse(await readFile(join(dir, 'item.json'), 'utf8'))
        const data = JSON.parse(await readFile(join(dir, 'data.json'), 'utf8'))
        const config = JSON.parse(await readFile(join(dir, 'configuration.json'), 'utf8'))
        const image = await readFile(join(dir, 'image.png'))
        const thumbnail = await readFile(join(dir, 'thumbnail.png'))
        assert.equal(item.version, 2)
        assert.equal(data.fit, 'contain')
        assert.equal(config.blur, 0)
        assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
        assert.deepEqual(thumbnail, image)
        assert.equal(image.readUInt32BE(16), 640)
        assert.equal(image.readUInt32BE(20), 360)
    } finally {
        await rm(dir, { recursive: true, force: true })
    }
})
