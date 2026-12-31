import { copyFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = 'pack-fixture'
const engineSource = 'source/engines/yemer-mania'
const ids = {
    skin: 'yemer-test-skin',
    background: 'yemer-test-background',
    effect: 'yemer-test-effect',
    particle: 'yemer-test-particle',
}

await mkdir(join(root, 'engines', 'yemer-mania'), { recursive: true })
await writeFile(join(root, 'info.json'), JSON.stringify({ title: { en: 'YEMER RHYTHM CI Fixture' } }, null, 2) + '\n')
for (const file of [
    'item.json',
    'thumbnail.png',
    'playData.json',
    'watchData.json',
    'previewData.json',
    'tutorialData.json',
    'configuration.json',
]) {
    await copyFile(join(engineSource, file), join(root, 'engines', 'yemer-mania', file))
}

const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/nWQAAAAASUVORK5CYII=',
    'base64',
)
const metadata = (version, title) => ({
    version,
    title: { en: title },
    subtitle: { en: 'CI fixture only' },
    author: { en: 'YEMER RHYTHM CI' },
    tags: [],
})
const writeJson = (path, value) =>
    writeFile(path, JSON.stringify(value, null, 2) + '\n')

const skinDir = join(root, 'skins', ids.skin)
const backgroundDir = join(root, 'backgrounds', ids.background)
const effectDir = join(root, 'effects', ids.effect)
const particleDir = join(root, 'particles', ids.particle)
for (const dir of [skinDir, backgroundDir, effectDir, particleDir]) {
    await mkdir(dir, { recursive: true })
    await writeFile(join(dir, 'thumbnail.png'), png)
}

const spriteNames = [
    '#STAGE_COVER',
    '#LANE',
    '#STAGE_LEFT_BORDER',
    '#STAGE_RIGHT_BORDER',
    '#JUDGMENT_LINE',
    '#NOTE_SLOT',
    '#NOTE_HEAD_CYAN',
    '#NOTE_HEAD_GREEN',
    '#NOTE_TAIL_GREEN',
    '#NOTE_CONNECTION_GREEN',
    '#GRID_NEUTRAL',
    '#GRID_PURPLE',
]
const transform = Object.fromEntries(
    ['x1', 'x2', 'x3', 'x4', 'y1', 'y2', 'y3', 'y4'].map((key) => [key, {}]),
)
await writeJson(join(skinDir, 'item.json'), metadata(4, 'CI Test Skin'))
await writeJson(join(skinDir, 'data.json'), {
    width: 1,
    height: 1,
    interpolation: false,
    sprites: spriteNames.map((name) => ({
        name,
        x: 0,
        y: 0,
        w: 1,
        h: 1,
        transform,
    })),
})
await writeFile(join(skinDir, 'texture.png'), png)

await writeJson(join(backgroundDir, 'item.json'), metadata(2, 'CI Test Background'))
await writeJson(join(backgroundDir, 'data.json'), {
    fit: 'contain',
    color: '#101020',
})
await writeJson(join(backgroundDir, 'configuration.json'), {
    blur: 0,
    mask: '#00000000',
})
await writeFile(join(backgroundDir, 'image.png'), png)

await writeJson(join(effectDir, 'item.json'), metadata(5, 'CI Test Effect'))
await writeJson(join(effectDir, 'data.json'), {
    clips: ['#STAGE', '#PERFECT', '#GREAT', '#GOOD', '#HOLD'].map((name) => ({
        name,
        filename: 'silent.mp3',
    })),
})
// Empty ZIP is sufficient to exercise packer resource handling; this fixture
// does not claim to contain playable sound effects.
await writeFile(join(effectDir, 'audio.zip'), Buffer.from('UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==', 'base64'))

await writeJson(join(particleDir, 'item.json'), metadata(3, 'CI Test Particle'))
await writeJson(join(particleDir, 'data.json'), {
    width: 1,
    height: 1,
    interpolation: false,
    sprites: [],
    effects: [
        '#LANE_LINEAR',
        '#NOTE_CIRCULAR_TAP_CYAN',
        '#NOTE_CIRCULAR_TAP_GREEN',
        '#NOTE_CIRCULAR_HOLD_GREEN',
    ].map((name) => ({
        name,
        transform,
        groups: [],
    })),
})
await writeFile(join(particleDir, 'texture.png'), png)


const levelDir = join(root, 'levels', 'ci-practice')
await mkdir(levelDir, { recursive: true })
await writeJson(join(levelDir, 'item.json'), {
    version: 1,
    rating: 1,
    engine: 'yemer-mania',
    useSkin: { useDefault: true },
    useBackground: { useDefault: true },
    useEffect: { useDefault: true },
    useParticle: { useDefault: true },
    title: 'CI Practice Level',
    artists: 'YEMER RHYTHM CI',
    author: 'YEMER RHYTHM CI',
    tags: [],
})
await writeJson(join(levelDir, 'data.json'), {
    bgmOffset: 0,
    entities: [
        { archetype: 'Initialization', data: [{ name: 'lanes', value: 4 }] },
        { archetype: 'Stage', data: [] },
        { archetype: 'TapNote', data: [{ name: 'beat', value: 1 }, { name: 'lane', value: -1.5 }] },
    ],
})
await writeFile(join(levelDir, 'cover.png'), png)
// Empty audio is a packer-only placeholder, not playable music.
await writeFile(join(levelDir, 'bgm.mp3'), Buffer.alloc(0))

const engineItemPath = join(root, 'engines', 'yemer-mania', 'item.json')
const engineItem = JSON.parse(await (await import('node:fs/promises')).readFile(engineItemPath, 'utf8'))
Object.assign(engineItem, ids)
await writeJson(engineItemPath, engineItem)

console.log(JSON.stringify({
    status: 'fixture-created',
    root,
    note: 'CI-only structural fixture with placeholder level media; not a playable resource pack.',
    references: ids,
}, null, 2))
