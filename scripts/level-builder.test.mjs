import assert from 'node:assert/strict'
import { gunzipSync } from 'node:zlib'
import testCase from 'node:test'
import { buildSonolusLevel } from '../src/level.js'

const levelData = {
    bgmOffset: 0,
    entities: [
        { archetype: 'Initialization', data: [{ name: 'lanes', value: 4 }] },
        { archetype: 'Stage', data: [] },
        { archetype: 'TapNote', data: [{ name: 'beat', value: 1 }, { name: 'lane', value: -1.5 }] },
    ],
}

testCase('builds valid Sonolus level metadata and compressed LevelData', () => {
    const result = buildSonolusLevel({
        name: 'practice-4k',
        title: 'Practice 4K',
        artists: 'YEMER',
        author: 'YEMER RHYTHM',
        rating: 1,
        levelData,
    })

    assert.equal(result.name, 'practice-4k')
    assert.deepEqual(result.item, {
        version: 1,
        rating: 1,
        engine: 'yemer-mania',
        useSkin: { useDefault: true },
        useBackground: { useDefault: true },
        useEffect: { useDefault: true },
        useParticle: { useDefault: true },
        title: 'Practice 4K',
        artists: 'YEMER',
        author: 'YEMER RHYTHM',
        tags: [],
    })
    assert.deepEqual(JSON.parse(gunzipSync(result.data).toString('utf8')), levelData)
})

testCase('rejects unsafe level names and missing metadata', () => {
    assert.throws(() => buildSonolusLevel({
        name: '../bad',
        title: 'Title',
        artists: 'Artist',
        author: 'Author',
        levelData,
    }), /nombre del nivel/)

    assert.throws(() => buildSonolusLevel({
        name: 'valid',
        title: '',
        artists: 'Artist',
        author: 'Author',
        levelData,
    }), /title/)
})

testCase('rejects invalid ratings and invalid Sonolus LevelData', () => {
    const base = {
        name: 'valid',
        title: 'Title',
        artists: 'Artist',
        author: 'Author',
        levelData,
    }

    assert.throws(() => buildSonolusLevel({ ...base, rating: -1 }), /dificultad/)
    assert.throws(() => buildSonolusLevel({ ...base, levelData: {} }), /LevelData/)
})
