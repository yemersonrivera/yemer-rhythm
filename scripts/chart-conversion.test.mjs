import test from 'node:test'
import assert from 'node:assert/strict'
import { convertOsuManiaChart } from '../src/charts.js'

function osuChart(lanes, objects = '') {
    return `osu file format v14

[General]
AudioFilename: demo.wav
Mode: 3

[Difficulty]
CircleSize: ${lanes}

[TimingPoints]
0,500,4,2,1,100,1,0

[HitObjects]
${objects}
`
}

test('converts 2K, 3K and 4K charts into Sonolus level data', () => {
    for (const lanes of [2, 3, 4]) {
        const result = convertOsuManiaChart(osuChart(lanes, '64,192,500,1,0'))
        assert.equal(result.lanes, lanes)
        assert.equal(result.noteCount, 1)
        assert.ok(Array.isArray(result.levelData.entities))
        assert.equal(result.levelData.entities[0].archetype, 'Initialization')
        assert.ok(result.levelData.entities[0].data.some(value => value.name === 'lanes' && value.value === lanes))
    }
})

test('converts tap and hold notes', () => {
    const result = convertOsuManiaChart(osuChart(4, [
        '64,192,500,1,0',
        '448,192,1000,128,0,1750:0:0:0:0',
    ].join('\n')))
    assert.equal(result.noteCount, 2)
    assert.ok(result.levelData.entities.some(entity => entity.archetype === 'TapNote'))
    assert.ok(result.levelData.entities.some(entity => entity.archetype === 'HoldStartNote'))
    assert.ok(result.levelData.entities.some(entity => entity.archetype === 'HoldEndNote'))
})

test('rejects charts outside the supported 2K–4K range', () => {
    assert.throws(() => convertOsuManiaChart(osuChart(1, '64,192,500,1,0')), /2K, 3K y 4K/)
    assert.throws(() => convertOsuManiaChart(osuChart(5, '64,192,500,1,0')), /2K, 3K y 4K/)
})

test('rejects empty charts and invalid offsets', () => {
    assert.throws(() => convertOsuManiaChart(osuChart(4)), /no contiene notas/)
    assert.throws(() => convertOsuManiaChart(osuChart(4, '64,192,500,1,0'), Infinity), /offset/)
})
