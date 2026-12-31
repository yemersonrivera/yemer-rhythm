import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { databaseEngineItem } from 'sonolus-mania-engine'

const [skin, background, effect, particle] = process.argv.slice(2)
const refs = { skin, background, effect, particle }
const missing = Object.entries(refs).filter(([, value]) => !value?.trim())
if (missing.length) {
    throw new Error(
        'Faltan referencias de recursos Sonolus: ' +
        missing.map(([key]) => key).join(', ') +
        '. Uso: npm run prepare:engine -- <skin> <background> <effect> <particle>',
    )
}

const output = join('source', 'engines', 'yemer-mania')
await mkdir(output, { recursive: true })

async function readPackageAsset(specifier) {
    const url = new URL(import.meta.resolve(specifier))
    const bytes = await readFile(url)
    return bytes[0] === 0x1f && bytes[1] === 0x8b ? gunzipSync(bytes) : bytes
}

const item = {
    ...databaseEngineItem,
    name: 'yemer-mania',
    title: { en: 'YEMER RHYTHM Mania' },
    subtitle: { en: '2K / 3K / 4K rhythm engine' },
    author: { en: 'YEMER' },
    description: {
        en: 'Mania chart engine for YEMER RHYTHM. Based on sonolus-mania-engine.',
    },
    tags: [],
    ...refs,
}

await writeFile(join(output, 'item.json'), JSON.stringify(item, null, 2) + '\n')

const assets = [
    ['sonolus-mania-engine/EngineConfiguration', 'configuration.json'],
    ['sonolus-mania-engine/EnginePlayData', 'playData.json'],
    ['sonolus-mania-engine/EngineWatchData', 'watchData.json'],
    ['sonolus-mania-engine/EnginePreviewData', 'previewData.json'],
    ['sonolus-mania-engine/EngineTutorialData', 'tutorialData.json'],
]

for (const [specifier, filename] of assets) {
    const bytes = await readPackageAsset(specifier)
    const parsed = JSON.parse(bytes.toString('utf8'))
    await writeFile(join(output, filename), JSON.stringify(parsed) + '\n')
}

const thumbnail = await readFile(new URL(import.meta.resolve('sonolus-mania-engine/EngineThumbnail')))
await writeFile(join(output, 'thumbnail.png'), thumbnail)

console.log(JSON.stringify({
    status: 'prepared',
    output,
    engine: item.name,
    version: item.version,
    resourceReferences: refs,
    files: [...assets.map(([, filename]) => filename), 'item.json', 'thumbnail.png'],
}, null, 2))
