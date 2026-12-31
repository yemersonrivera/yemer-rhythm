import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { gzipSync, gunzipSync } from 'node:zlib'

const script = new URL('./adapt-mania-skin.mjs', import.meta.url)

function fixtureSprites() {
    return [
        '#STAGE_COVER', '#LANE', '#STAGE_LEFT_BORDER', '#STAGE_RIGHT_BORDER',
        '#JUDGMENT_LINE', '#NOTE_HEAD_CYAN', '#NOTE_HEAD_GREEN',
        '#NOTE_TAIL_GREEN', '#NOTE_CONNECTION_GREEN', '#GRID_NEUTRAL', '#GRID_PURPLE',
    ].map((name, index) => ({
        name, x: index * 8, y: 0, w: 8, h: 8,
        transform: { x1: { x1: 1 }, y1: { y1: 1 }, x2: { x2: 1 }, y2: { y2: 1 } },
    }))
}

test('adds NOTE_SLOT by reusing the cyan note sprite and keeps gzip JSON valid', () => {
    const dir = mkdtempSync(join(tmpdir(), 'yemer-rhythm-'))
    try {
        const input = join(dir, 'skin.data')
        const output = join(dir, 'adapted.data')
        writeFileSync(input, gzipSync(Buffer.from(JSON.stringify({ width: 128, height: 128, sprites: fixtureSprites() }))))
        const run = spawnSync(process.execPath, [script.pathname, input, output], { encoding: 'utf8' })
        assert.equal(run.status, 0, run.stderr)
        const data = JSON.parse(gunzipSync(readFileSync(output)).toString('utf8'))
        const slot = data.sprites.find(sprite => sprite.name === '#NOTE_SLOT')
        const cyan = data.sprites.find(sprite => sprite.name === '#NOTE_HEAD_CYAN')
        assert.deepEqual(slot, { ...cyan, name: '#NOTE_SLOT' })
        assert.equal(data.sprites.filter(sprite => sprite.name === '#NOTE_SLOT').length, 1)
    } finally {
        rmSync(dir, { recursive: true, force: true })
    }
})

test('refuses skins missing anything other than NOTE_SLOT', () => {
    const dir = mkdtempSync(join(tmpdir(), 'yemer-rhythm-'))
    try {
        const input = join(dir, 'skin.data')
        const output = join(dir, 'adapted.data')
        const sprites = fixtureSprites().filter(sprite => sprite.name !== '#GRID_PURPLE')
        writeFileSync(input, gzipSync(Buffer.from(JSON.stringify({ width: 128, height: 128, sprites }))))
        const run = spawnSync(process.execPath, [script.pathname, input, output], { encoding: 'utf8' })
        assert.notEqual(run.status, 0)
        assert.match(run.stderr, /Adaptación cancelada/)
    } finally {
        rmSync(dir, { recursive: true, force: true })
    }
})
