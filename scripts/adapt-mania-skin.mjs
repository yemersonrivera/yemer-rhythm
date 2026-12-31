import { readFile, writeFile } from 'node:fs/promises'
import { gunzipSync, gzipSync } from 'node:zlib'

const [inputPath, outputPath] = process.argv.slice(2)
if (!inputPath || !outputPath) {
    throw new Error('Uso: node scripts/adapt-mania-skin.mjs <skin-data> <output-data>')
}

const sourceBytes = await readFile(inputPath)
const jsonBytes = sourceBytes[0] === 0x1f && sourceBytes[1] === 0x8b
    ? gunzipSync(sourceBytes)
    : sourceBytes
const data = JSON.parse(jsonBytes.toString('utf8'))

if (!Array.isArray(data.sprites)) {
    throw new Error('El recurso no contiene un arreglo sprites válido.')
}

const required = [
    '#STAGE_COVER', '#LANE', '#STAGE_LEFT_BORDER', '#STAGE_RIGHT_BORDER',
    '#JUDGMENT_LINE', '#NOTE_SLOT', '#NOTE_HEAD_CYAN', '#NOTE_HEAD_GREEN',
    '#NOTE_TAIL_GREEN', '#NOTE_CONNECTION_GREEN', '#GRID_NEUTRAL', '#GRID_PURPLE',
]
const names = new Set(data.sprites.map(sprite => sprite.name))
const missing = required.filter(name => !names.has(name))
if (missing.length !== 1 || missing[0] !== '#NOTE_SLOT') {
    throw new Error(`Adaptación cancelada: faltantes inesperados: ${missing.join(', ') || 'ninguno'}`)
}

const source = data.sprites.find(sprite => sprite.name === '#NOTE_HEAD_CYAN')
if (!source) throw new Error('No existe #NOTE_HEAD_CYAN para crear el slot visual.')

data.sprites.push({ ...source, name: '#NOTE_SLOT' })
const finalNames = new Set(data.sprites.map(sprite => sprite.name))
const stillMissing = required.filter(name => !finalNames.has(name))
if (stillMissing.length) throw new Error(`Siguen faltando sprites: ${stillMissing.join(', ')}`)

await writeFile(outputPath, gzipSync(Buffer.from(JSON.stringify(data))))
console.log(JSON.stringify({
    status: 'adapted',
    sourceSprite: '#NOTE_HEAD_CYAN',
    addedSprite: '#NOTE_SLOT',
    spriteCount: data.sprites.length,
    requiredSpritesVerified: required.length,
    outputPath,
}))
