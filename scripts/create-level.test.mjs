import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptPath = fileURLToPath(new URL('./create-level.mjs', import.meta.url))

function osuChart() {
    return `osu file format v14

[General]
AudioFilename: demo.wav
Mode: 3

[Difficulty]
CircleSize: 4

[TimingPoints]
0,500,4,2,1,100,1,0

[HitObjects]
64,192,500,1,0
`
}

test('creates a level and copies both supplied media files', async () => {
    const cwd = await mkdtemp(resolve(tmpdir(), 'yemer-rhythm-level-'))
    try {
        const cover = Buffer.from('test-cover-png')
        const bgm = Buffer.from('test-audio-mp3')
        await writeFile(resolve(cwd, 'chart.osu'), osuChart())
        await writeFile(resolve(cwd, 'cover.png'), cover)
        await writeFile(resolve(cwd, 'bgm.mp3'), bgm)

        const result = spawnSync(process.execPath, [
            scriptPath,
            'chart.osu',
            'integration-4k',
            'Integration 4K',
            'Test Artist',
            'YEMER',
            '1',
            '0',
            'cover.png',
            'bgm.mp3',
        ], { cwd, encoding: 'utf8' })

        assert.equal(result.status, 0, result.stderr)
        const output = resolve(cwd, 'source', 'levels', 'integration-4k')
        const item = JSON.parse(await readFile(resolve(output, 'item.json'), 'utf8'))
        const data = JSON.parse(await readFile(resolve(output, 'data.json'), 'utf8'))
        assert.equal(item.title, 'Integration 4K')
        assert.ok(Array.isArray(data.entities))
        assert.deepEqual(await readFile(resolve(output, 'cover.png')), cover)
        assert.deepEqual(await readFile(resolve(output, 'bgm.mp3')), bgm)
    } finally {
        await rm(cwd, { recursive: true, force: true })
    }
})

test('rejects a cover without its matching audio file', async () => {
    const cwd = await mkdtemp(resolve(tmpdir(), 'yemer-rhythm-level-'))
    try {
        await writeFile(resolve(cwd, 'chart.osu'), osuChart())
        await writeFile(resolve(cwd, 'cover.png'), 'test-cover')
        const result = spawnSync(process.execPath, [
            scriptPath,
            'chart.osu',
            'incomplete-4k',
            'Incomplete 4K',
            'Test Artist',
            'YEMER',
            '1',
            '0',
            'cover.png',
        ], { cwd, encoding: 'utf8' })

        assert.notEqual(result.status, 0)
        assert.match(result.stderr, /cover\.png y bgm\.mp3/)
    } finally {
        await rm(cwd, { recursive: true, force: true })
    }
})
