import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { generateParticle } from './create-original-particle.mjs'

const REQUIRED = [
    '#LANE_LINEAR',
    '#NOTE_CIRCULAR_TAP_CYAN',
    '#NOTE_CIRCULAR_TAP_GREEN',
    '#NOTE_CIRCULAR_HOLD_GREEN',
]

test('generates original Sonolus Mania particle resources', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'yemer-particle-'))
    try {
        const result = await generateParticle(dir)
        assert.equal(result.effects, 4)
        assert.equal(result.sprites, 4)
        assert.deepEqual(result.texture, [128, 32])
        const item = JSON.parse(await readFile(join(dir, 'item.json'), 'utf8'))
        const data = JSON.parse(await readFile(join(dir, 'data.json'), 'utf8'))
        const texture = await readFile(join(dir, 'texture.png'))
        const thumbnail = await readFile(join(dir, 'thumbnail.png'))
        assert.equal(item.version, 3)
        for (const field of ['title', 'subtitle', 'author']) {
            assert.equal(typeof item[field]?.en, 'string')
            assert.ok(item[field].en.length > 0)
        }
        assert.ok(Array.isArray(item.tags))
        assert.equal(data.width, 128)
        assert.equal(data.height, 32)
        assert.equal(data.interpolation, true)
        assert.equal(data.sprites.length, 4)
        assert.deepEqual(data.effects.map(effect => effect.name), REQUIRED)
        for (const effect of data.effects) {
            assert.deepEqual(Object.keys(effect.transform).sort(), ['x1','x2','x3','x4','y1','y2','y3','y4'].sort())
            assert.ok(effect.groups.length > 0)
            for (const group of effect.groups) {
                assert.ok(group.count > 0)
                assert.ok(group.particles.length > 0)
                for (const p of group.particles) {
                    assert.ok(p.sprite >= 0 && p.sprite < data.sprites.length)
                    assert.match(p.color, /^#[0-9a-fA-F]{6}$/)
                    assert.ok(p.start >= 0 && p.start <= 1)
                    assert.ok(p.duration > 0 && p.duration <= 1)
                    for (const key of ['x','y','w','h','r','a']) {
                        assert.ok(p[key].from && p[key].to, 'missing '+key+' animation')
                    }
                }
            }
        }
        assert.equal(texture.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
        assert.deepEqual(thumbnail, texture)
        assert.equal(texture.readUInt32BE(16), 128)
        assert.equal(texture.readUInt32BE(20), 32)
    } finally {
        await rm(dir, { recursive: true, force: true })
    }
})
