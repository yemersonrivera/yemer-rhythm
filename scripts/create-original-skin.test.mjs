import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { generateSkin } from './create-original-skin.mjs'

test('generates a complete original Mania skin resource set', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'yemer-original-skin-'))
    try {
        const result = await generateSkin(dir)
        assert.equal(result.sprites, 12)
        assert.deepEqual(result.texture, [256, 192])
        const item = JSON.parse(await readFile(join(dir, 'item.json'), 'utf8'))
        const data = JSON.parse(gunzipSync(await readFile(join(dir, 'data.json'))).toString('utf8'))
        const texture = await readFile(join(dir, 'texture.png'))
        const thumbnail = await readFile(join(dir, 'thumbnail.png'))
        assert.equal(item.version, 4)
        assert.equal(data.width, 256)
        assert.equal(data.height, 192)
        assert.equal(data.interpolation, false)
        assert.equal(data.sprites.length, 12)
        assert.deepEqual(data.sprites.map(sprite => sprite.name), [
            '#STAGE_COVER', '#LANE', '#STAGE_LEFT_BORDER', '#STAGE_RIGHT_BORDER',
            '#JUDGMENT_LINE', '#NOTE_SLOT', '#NOTE_HEAD_CYAN', '#NOTE_HEAD_GREEN',
            '#NOTE_TAIL_GREEN', '#NOTE_CONNECTION_GREEN', '#GRID_NEUTRAL', '#GRID_PURPLE',
        ])
        assert.equal(texture.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
        assert.equal(thumbnail.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    } finally {
        await rm(dir, { recursive: true, force: true })
    }
})
