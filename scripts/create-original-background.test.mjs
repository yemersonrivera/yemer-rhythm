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
        for (const field of ['title', 'subtitle', 'author']) {
            assert.equal(typeof item[field]?.en, 'string', `background item is missing ${field}.en`)
            assert.ok(item[field].en.length > 0)
        }
        assert.ok(Array.isArray(item.tags))
        assert.equal(data.fit, 'contain')
        assert.equal(typeof data.color, 'string')
        assert.match(data.color, /^#[0-9a-fA-F]{6}$/)
        if (data.aspectRatio !== undefined) assert.ok(Number.isFinite(data.aspectRatio) && data.aspectRatio > 0)
        for (const field of ['scaleX', 'scaleY']) {
            if (data[field] !== undefined) assert.ok(Number.isFinite(data[field]))
        }
        assert.equal(config.blur, 0)
        assert.ok(config.blur >= 0 && config.blur <= 1)
        assert.match(config.mask, /^#[0-9a-fA-F]{8}$/)
        assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
        assert.deepEqual(thumbnail, image)
        assert.equal(image.readUInt32BE(16), 640)
        assert.equal(image.readUInt32BE(20), 360)
    } finally {
        await rm(dir, { recursive: true, force: true })
    }
})
